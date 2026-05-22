"use client"

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Heading from '@tiptap/extension-heading'
import Bold from '@tiptap/extension-bold'
import Italic from '@tiptap/extension-italic'
import BulletList from '@tiptap/extension-bullet-list'
import OrderedList from '@tiptap/extension-ordered-list'
import Blockquote from '@tiptap/extension-blockquote'
import CodeBlock from '@tiptap/extension-code-block'
import HorizontalRule from '@tiptap/extension-horizontal-rule'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { Button } from '@/components/ui/button'
import { 
  Heading1, Heading2, Heading3, 
  Bold as BoldIcon, Italic as ItalicIcon, 
  List, ListOrdered, Quote, Code, Minus, 
  Link as LinkIcon, Image as ImageIcon,
  Undo, Redo
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { MarkdownPaste } from '@/lib/tiptap/markdown-paste'

interface EditorProps {
  content: any
  onChange: (content: any) => void
  /** Stretch to fill parent height (e.g. write page) */
  fillHeight?: boolean
  className?: string
}

export function Editor({ content, onChange, fillHeight, className }: EditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Heading.configure({ levels: [1, 2, 3] }),
      Bold,
      Italic,
      BulletList,
      OrderedList,
      Blockquote,
      CodeBlock,
      HorizontalRule,
      Link.configure({ openOnClick: false }),
      Image,
      Placeholder.configure({
        placeholder: 'Write your story...',
      }),
      MarkdownPaste,
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.getJSON())
    },
    editorProps: {
      attributes: {
        class: cn(
          "prose prose-invert prose-article max-w-none focus:outline-none pt-3 pb-8",
          fillHeight ? "min-h-full" : "min-h-[320px]"
        ),
      },
    },
  })

  if (!editor) {
    return null
  }

  const addImage = () => {
    const url = window.prompt('URL')
    if (url) {
      editor.chain().focus().setImage({ src: url }).run()
    }
  }

  const setLink = () => {
    const url = window.prompt('URL')
    if (url) {
      editor.chain().focus().setLink({ href: url }).run()
    }
  }

  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border border-[hsl(var(--border))] overflow-hidden bg-[hsl(var(--card))] focus-within:border-[hsl(var(--primary)/0.5)] transition-colors min-h-0",
        fillHeight && "h-full min-h-0 flex-1",
        className
      )}
    >
      {/* Toolbar: first row, flush to top of card (no sticky offset — avoids empty strip above) */}
      <div
        role="toolbar"
        aria-label="Formatting"
        className="flex w-full shrink-0 flex-wrap items-center gap-0.5 border-b border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2 py-1.5"
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={cn("h-8 w-8 rounded-md", editor.isActive('heading', { level: 1 }) && 'bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]')}
        >
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={cn("h-8 w-8 rounded-md", editor.isActive('heading', { level: 2 }) && 'bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]')}
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={cn("h-8 w-8 rounded-md", editor.isActive('heading', { level: 3 }) && 'bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]')}
        >
          <Heading3 className="h-4 w-4" />
        </Button>
        
        <div className="w-px h-4 bg-[hsl(var(--border))] mx-1" />

        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={cn("h-8 w-8 rounded-md", editor.isActive('bold') && 'bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]')}
        >
          <BoldIcon className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={cn("h-8 w-8 rounded-md", editor.isActive('italic') && 'bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]')}
        >
          <ItalicIcon className="h-4 w-4" />
        </Button>

        <div className="w-px h-4 bg-[hsl(var(--border))] mx-1" />

        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={cn("h-8 w-8 rounded-md", editor.isActive('bulletList') && 'bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]')}
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={cn("h-8 w-8 rounded-md", editor.isActive('orderedList') && 'bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]')}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>

        <div className="w-px h-4 bg-[hsl(var(--border))] mx-1" />

        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={cn("h-8 w-8 rounded-md", editor.isActive('blockquote') && 'bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]')}
        >
          <Quote className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={cn("h-8 w-8 rounded-md", editor.isActive('codeBlock') && 'bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]')}
        >
          <Code className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className="h-8 w-8 rounded-md"
        >
          <Minus className="h-4 w-4" />
        </Button>

        <div className="w-px h-4 bg-[hsl(var(--border))] mx-1" />

        <Button
          variant="ghost"
          size="icon"
          onClick={setLink}
          className={cn("h-8 w-8 rounded-md", editor.isActive('link') && 'bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]')}
        >
          <LinkIcon className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={addImage}
          className="h-8 w-8 rounded-md"
        >
          <ImageIcon className="h-4 w-4" />
        </Button>

        <div className="flex-1" />

        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className="h-8 w-8 rounded-md"
        >
          <Undo className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className="h-8 w-8 rounded-md"
        >
          <Redo className="h-4 w-4" />
        </Button>
      </div>
      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 pt-2 sm:px-6",
          fillHeight && "min-h-[12rem]"
        )}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
