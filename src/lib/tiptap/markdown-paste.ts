import { Extension } from "@tiptap/core"
import { Plugin } from "@tiptap/pm/state"
import { generateJSON } from "@tiptap/html"
import { marked } from "marked"

/** True when plain text is likely markdown (paste), not arbitrary prose. */
export function looksLikeMarkdown(text: string): boolean {
  const t = text.trim()
  if (t.length < 2) return false

  if (t.includes("```")) return true
  if (/^#{1,6}\s/m.test(text)) return true
  if (/^\s*[-*+]\s/m.test(text)) return true
  if (/^\s*\d+\.\s/m.test(text)) return true
  if (/^>\s/m.test(text)) return true
  if (/\[([^\]]+)\]\([^)]+\)/.test(text)) return true
  if (/!\[[^\]]*\]\([^)]+\)/.test(text)) return true
  if (/\*\*[^*]+\*\*/.test(text)) return true
  if (/__[^_]+__/.test(text)) return true
  if (/^(\*{3,}|-{3,}|_{3,})\s*$/m.test(text)) return true
  if (/`[^`]+`/.test(text)) return true

  return false
}

/** Rich HTML from Medium, Google Docs, etc. — keep default paste. */
function isRichFormattedHtml(html: string): boolean {
  if (!html || html.trim().length < 16) return false
  const body = html
    .replace(/<head[^>]*>[\s\S]*?<\/head>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
  return /<(figure|img|picture|video|table|tbody|thead|ul|ol|h[1-6]|blockquote)/i.test(
    body
  )
}

/** Same plain text wrapped in simple <p> / meta — prefer markdown parse over literal # in a paragraph. */
function isTrivialHtmlWrapper(html: string, plain: string): boolean {
  if (!html.trim()) return true
  const stripped = html
    .replace(/<meta[^>]*>/gi, "")
    .replace(/<\/?(html|head|body)[^>]*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
  const textOnly = stripped
    .replace(/<[^>]+>/g, "")
    .replace(/\u00a0/g, " ")
    .trim()
  const p = plain.replace(/\u00a0/g, " ").trim()
  if (textOnly === p) return true
  if (html.length < 400 && !isRichFormattedHtml(html)) return looksLikeMarkdown(plain)
  return false
}

/**
 * Paste markdown as structured content when clipboard is plain (or trivial HTML),
 * but leave rich HTML paste (e.g. Medium) to the default handler.
 */
export const MarkdownPaste = Extension.create({
  name: "markdownPaste",

  addProseMirrorPlugins() {
    const editor = this.editor

    return [
      new Plugin({
        props: {
          handlePaste(_view, event) {
            const cb = event.clipboardData
            if (!cb) return false

            const html = cb.getData("text/html") || ""
            const text = cb.getData("text/plain") || ""

            if (!text.trim()) return false

            if (looksLikeMarkdown(text)) {
              if (isRichFormattedHtml(html) && !isTrivialHtmlWrapper(html, text)) {
                return false
              }
              event.preventDefault()
              try {
                const htmlOut = marked.parse(text, {
                  async: false,
                  gfm: true,
                  breaks: true,
                }) as string
                const json = generateJSON(htmlOut, editor.extensionManager.extensions)
                editor.chain().focus().insertContent(json).run()
              } catch {
                return false
              }
              return true
            }

            return false
          },
        },
      }),
    ]
  },
})
