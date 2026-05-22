"use client"

import { useState, useEffect, useMemo, useCallback, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/components/providers/auth-provider"
import { Editor } from "@/components/editor"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { toast } from "sonner"
import {
  ArrowLeft,
  Save,
  Rocket,
  ImageIcon,
  FileEdit,
  ChevronDown,
  Loader2,
} from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

type DraftListItem = { id: string; title: string; updated_at: string | null }

function generateSlug(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/[^\w ]+/g, "")
      .replace(/ +/g, "-") +
    "-" +
    Math.random().toString(36).substring(2, 7)
  )
}

function generateExcerpt(jsonContent: unknown): string {
  if (!jsonContent || typeof jsonContent !== "object") return ""
  const doc = jsonContent as { content?: unknown[] }
  const findText = (nodes: unknown[]): string => {
    for (const node of nodes) {
      if (!node || typeof node !== "object") continue
      const n = node as { type?: string; text?: string; content?: unknown[] }
      if (n.type === "text" && n.text) return n.text
      if (n.content) {
        const t = findText(n.content)
        if (t) return t
      }
    }
    return ""
  }
  const t = findText(doc.content ?? [])
  return t.substring(0, 160) + (t.length > 160 ? "..." : "")
}

export function WritePageInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const idFromUrl = searchParams.get("id")
  const { user, isLoading: authLoading } = useAuth()
  const supabase = createClient()

  const [postId, setPostId] = useState<string | null>(null)
  const [dbPublished, setDbPublished] = useState(false)
  const [existingSlug, setExistingSlug] = useState<string | null>(null)

  const [title, setTitle] = useState("")
  const [content, setContent] = useState<unknown>(null)
  const [categoryId, setCategoryId] = useState<string>("")
  const [coverImageUrl, setCoverImageUrl] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loadingPost, setLoadingPost] = useState(false)
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  const [drafts, setDrafts] = useState<DraftListItem[]>([])
  const [draftsOpen, setDraftsOpen] = useState(false)
  const [editorKey, setEditorKey] = useState(0)

  const fetchDrafts = useCallback(async () => {
    if (!user) return
    const { data } = await supabase
      .from("posts")
      .select("id, title, updated_at")
      .eq("author_id", user.id)
      .eq("published", false)
      .order("updated_at", { ascending: false })
      .limit(20)
    setDrafts((data ?? []) as DraftListItem[])
  }, [supabase, user])

  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase.from("categories").select("*").order("name")
      if (data) setCategories(data)
    }
    fetchCategories()
  }, [supabase])

  useEffect(() => {
    if (user) fetchDrafts()
  }, [user, fetchDrafts])

  // Load post from URL id
  useEffect(() => {
    if (!user || authLoading) return
    const uid = user.id

    if (!idFromUrl) {
      setPostId(null)
      setDbPublished(false)
      setExistingSlug(null)
      setTitle("")
      setContent(null)
      setCategoryId("")
      setCoverImageUrl("")
      setEditorKey((k) => k + 1)
      return
    }

    let cancelled = false
    async function load() {
      setLoadingPost(true)
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("id", idFromUrl)
        .eq("author_id", uid)
        .single()

      if (cancelled) return
      if (error || !data) {
        toast.error(error?.message ?? "Could not load article")
        router.replace("/write")
        setLoadingPost(false)
        return
      }

      setPostId(data.id)
      setDbPublished(!!data.published)
      setExistingSlug(data.slug)
      setTitle(data.title ?? "")
      setContent(data.content)
      setCategoryId(data.category_id ?? "")
      setCoverImageUrl(data.cover_image_url ?? "")
      setEditorKey((k) => k + 1)
      setLoadingPost(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [idFromUrl, user, authLoading, supabase, router])

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === categoryId),
    [categories, categoryId]
  )

  const basePayload = () => ({
    title: title.trim(),
    content,
    excerpt: generateExcerpt(content),
    category_id: categoryId || null,
    cover_image_url: coverImageUrl || null,
    updated_at: new Date().toISOString(),
  })

  const saveDraft = async () => {
    if (!title.trim()) {
      toast.error("Please add a title")
      return
    }
    if (!content) {
      toast.error("Please write some content")
      return
    }
    if (dbPublished) {
      toast.error("Use “Save changes” for published articles")
      return
    }

    setIsSubmitting(true)
    const payload = basePayload()

    if (!postId) {
      const slug = generateSlug(title)
      const { data, error } = await supabase
        .from("posts")
        .insert({
          author_id: user!.id,
          slug,
          ...payload,
          published: false,
          published_at: null,
        })
        .select("id, slug")
        .single()

      if (error) {
        toast.error(error.message)
        setIsSubmitting(false)
        return
      }
      toast.success("Draft saved")
      setPostId(data.id)
      setExistingSlug(data.slug)
      router.replace(`/write?id=${data.id}`)
      fetchDrafts()
    } else {
      const { error } = await supabase
        .from("posts")
        .update({
          ...payload,
          published: false,
          published_at: null,
        })
        .eq("id", postId)
        .eq("author_id", user!.id)

      if (error) {
        toast.error(error.message)
        setIsSubmitting(false)
        return
      }
      toast.success("Draft saved")
      fetchDrafts()
    }
    setIsSubmitting(false)
  }

  const publish = async () => {
    if (!title.trim()) {
      toast.error("Please add a title")
      return
    }
    if (!content) {
      toast.error("Please write some content")
      return
    }

    setIsSubmitting(true)
    const payload = basePayload()
    const now = new Date().toISOString()

    if (!postId) {
      const slug = generateSlug(title)
      const { data, error } = await supabase
        .from("posts")
        .insert({
          author_id: user!.id,
          slug,
          ...payload,
          published: true,
          published_at: now,
        })
        .select("id, slug")
        .single()

      if (error) {
        toast.error(error.message)
        setIsSubmitting(false)
        return
      }
      toast.success("Published!")
      setPostId(data.id)
      setExistingSlug(data.slug)
      setDbPublished(true)
      router.replace(`/write?id=${data.id}`)
      fetchDrafts()
      setIsSubmitting(false)
      return
    }

    const { error } = await supabase
      .from("posts")
      .update({
        ...payload,
        published: true,
        published_at: now,
      })
      .eq("id", postId)
      .eq("author_id", user!.id)

    if (error) {
      toast.error(error.message)
      setIsSubmitting(false)
      return
    }
    toast.success("Published!")
    setDbPublished(true)
    fetchDrafts()
    setIsSubmitting(false)
  }

  const savePublishedChanges = async () => {
    if (!postId || !dbPublished) return
    if (!title.trim()) {
      toast.error("Please add a title")
      return
    }
    if (!content) {
      toast.error("Please write some content")
      return
    }

    setIsSubmitting(true)
    const { error } = await supabase
      .from("posts")
      .update({
        ...basePayload(),
        published: true,
      })
      .eq("id", postId)
      .eq("author_id", user!.id)

    if (error) toast.error(error.message)
    else toast.success("Changes saved")
    setIsSubmitting(false)
  }

  if (authLoading) return null
  if (!user) {
    router.push("/login")
    return null
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-3.5rem)] max-h-[calc(100dvh-3.5rem)] w-full max-w-6xl min-h-0 flex-col overflow-hidden px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mb-6 flex shrink-0 items-center justify-between gap-4 lg:mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors group"
        >
          <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
          Back
        </Link>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Link href="/my-articles">
            <Button variant="ghost" size="sm" className="text-xs h-9 text-[hsl(var(--muted-foreground))] px-2 sm:px-3">
              My articles
            </Button>
          </Link>

          {loadingPost ? (
            <Loader2 className="h-5 w-5 animate-spin text-[hsl(var(--muted-foreground))]" />
          ) : dbPublished ? (
            <>
              {existingSlug && (
                <Link href={`/post/${existingSlug}`} target="_blank" rel="noreferrer">
                  <Button variant="outline" size="sm" className="h-9 text-xs border-[hsl(var(--border))]">
                    View live
                  </Button>
                </Link>
              )}
              <Button
                onClick={savePublishedChanges}
                disabled={isSubmitting}
                className="h-9 bg-[hsl(var(--primary))] px-4 text-white hover:bg-[hsl(24_95%_46%)] font-semibold"
              >
                {isSubmitting ? (
                  <span className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />
                ) : (
                  <>
                    <Save className="mr-1.5 h-3.5 w-3.5" />
                    Save changes
                  </>
                )}
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={saveDraft}
                disabled={isSubmitting}
                variant="outline"
                className="h-9 border-[hsl(var(--border))] font-semibold"
              >
                {isSubmitting ? (
                  <span className="h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full animate-spin inline-block" />
                ) : (
                  <>
                    <Save className="mr-1.5 h-3.5 w-3.5" />
                    Save draft
                  </>
                )}
              </Button>
              <Button
                onClick={publish}
                disabled={isSubmitting}
                className="h-9 bg-[hsl(var(--primary))] px-4 text-white hover:bg-[hsl(24_95%_46%)] font-semibold"
              >
                {isSubmitting ? (
                  <span className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />
                ) : (
                  <>
                    <Rocket className="mr-1.5 h-3.5 w-3.5" />
                    Publish
                  </>
                )}
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-hidden lg:grid lg:grid-cols-3 lg:items-stretch">
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden lg:col-span-2">
          <Input
            placeholder="Your story title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="shrink-0 text-3xl font-extrabold h-auto py-3 px-0 bg-transparent border-none border-b border-[hsl(var(--border))] rounded-none focus-visible:ring-0 placeholder:text-[hsl(var(--muted-foreground)/0.35)] tracking-tight"
            style={{ fontSize: "1.75rem", lineHeight: "1.2" }}
          />
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <Editor
              key={editorKey}
              fillHeight
              content={content}
              onChange={setContent}
              className="min-h-0"
            />
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-4 overflow-y-auto overscroll-contain lg:min-h-0 lg:max-h-full">
          <div className="glass rounded-xl p-5 space-y-3">
            <button
              type="button"
              onClick={() => setDraftsOpen((o) => !o)}
              className="flex w-full items-center justify-between text-left"
            >
              <span className="text-sm font-semibold text-[hsl(var(--foreground))] flex items-center gap-2">
                <FileEdit className="h-4 w-4 text-[hsl(var(--primary))]" />
                Your drafts
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-[hsl(var(--muted-foreground))] transition-transform shrink-0",
                  draftsOpen && "rotate-180"
                )}
              />
            </button>
            {draftsOpen && (
              <div className="space-y-1 border-t border-[hsl(var(--border))] pt-3">
                <div className="flex flex-col gap-1 px-2">
                  <Link
                    href="/write"
                    className="rounded-lg py-1.5 text-xs font-medium text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.08)]"
                  >
                    + New article
                  </Link>
                  <Link
                    href="/my-articles"
                    className="text-[11px] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                  >
                    Manage all articles →
                  </Link>
                </div>
                {drafts.length === 0 ? (
                  <p className="text-[11px] text-[hsl(var(--muted-foreground))] px-2 py-1">
                    No drafts yet.
                  </p>
                ) : (
                  drafts.map((d) => (
                    <Link
                      key={d.id}
                      href={`/write?id=${d.id}`}
                      className={cn(
                        "block rounded-lg px-2 py-1.5 text-xs transition-colors",
                        d.id === postId
                          ? "bg-[hsl(var(--primary)/0.12)] text-[hsl(var(--primary))] font-medium"
                          : "text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))]"
                      )}
                    >
                      <span className="line-clamp-2">{d.title || "Untitled"}</span>
                      {d.updated_at && (
                        <span className="mt-0.5 block text-[10px] text-[hsl(var(--muted-foreground))]">
                          {format(new Date(d.updated_at), "MMM d, HH:mm")}
                        </span>
                      )}
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="glass rounded-xl p-5 space-y-5">
            <h3 className="font-semibold text-sm text-[hsl(var(--foreground))]">Post Settings</h3>

            <div className="space-y-2">
              <Label className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
                Category
              </Label>
              <Select value={categoryId || undefined} onValueChange={(val) => setCategoryId(val || "")}>
                <SelectTrigger
                  className="h-9 w-full min-w-0 bg-[hsl(var(--background))] border-[hsl(var(--border))] text-sm"
                  aria-label="Category"
                >
                  <span className="line-clamp-1 flex-1 text-left">
                    {selectedCategory ? (
                      <span className="text-[hsl(var(--foreground))]">{selectedCategory.name}</span>
                    ) : (
                      <span className="text-[hsl(var(--muted-foreground))]">Select a category</span>
                    )}
                  </span>
                </SelectTrigger>
                <SelectContent className="bg-[hsl(var(--popover))] border-[hsl(var(--border))]">
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id} className="text-sm">
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase tracking-wide">
                Cover Image URL
              </Label>
              <div className="flex gap-2">
                <Input
                  placeholder="https://..."
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  className="h-9 bg-[hsl(var(--background))] border-[hsl(var(--border))] text-sm"
                />
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 h-9 w-9 border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))]"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                </Button>
              </div>
              {coverImageUrl && (
                <div className="relative mt-2 aspect-video w-full overflow-hidden rounded-lg border border-[hsl(var(--border))]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={coverImageUrl} alt="Cover preview" className="h-full w-full object-cover" />
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
            <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-[hsl(var(--foreground))]">
              Markdown
            </h4>
            <dl className="space-y-2 font-mono text-[11px] leading-snug text-[hsl(var(--muted-foreground))]">
              <div className="flex gap-2">
                <dt className="w-[5.5rem] shrink-0 text-[hsl(var(--foreground)/0.85)]"># · ## · ###</dt>
                <dd>Headings</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-[5.5rem] shrink-0 text-[hsl(var(--foreground)/0.85)]">**bold**</dt>
                <dd>Bold</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-[5.5rem] shrink-0 text-[hsl(var(--foreground)/0.85)]">*italic*</dt>
                <dd>Italic</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-[5.5rem] shrink-0 text-[hsl(var(--foreground)/0.85)]">- item</dt>
                <dd>Bullet list</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-[5.5rem] shrink-0 text-[hsl(var(--foreground)/0.85)]">1. item</dt>
                <dd>Numbered list</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-[5.5rem] shrink-0 text-[hsl(var(--foreground)/0.85)]">&gt; quote</dt>
                <dd>Blockquote</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-[5.5rem] shrink-0 text-[hsl(var(--foreground)/0.85)]">`code`</dt>
                <dd>Inline code</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-[5.5rem] shrink-0 text-[hsl(var(--foreground)/0.85)]">```</dt>
                <dd>Code block</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-[5.5rem] shrink-0 text-[hsl(var(--foreground)/0.85)]">[text](url)</dt>
                <dd>Link</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-[5.5rem] shrink-0 text-[hsl(var(--foreground)/0.85)]">![alt](url)</dt>
                <dd>Image</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-[5.5rem] shrink-0 text-[hsl(var(--foreground)/0.85)]">---</dt>
                <dd>Horizontal rule</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}

function WriteFallback() {
  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-6xl items-center justify-center px-4 py-16">
      <Loader2 className="h-8 w-8 animate-spin text-[hsl(var(--muted-foreground))]" />
    </div>
  )
}

export function WritePageWithSuspense() {
  return (
    <Suspense fallback={<WriteFallback />}>
      <WritePageInner />
    </Suspense>
  )
}
