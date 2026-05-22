"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import {
  ArrowLeft,
  ChevronDown,
  FileText,
  Pencil,
  Trash2,
  ExternalLink,
} from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

type PostRow = {
  id: string
  title: string
  slug: string
  published: boolean
  published_at: string | null
  updated_at: string | null
  created_at: string
}

export default function MyArticlesPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const supabase = createClient()

  const [posts, setPosts] = useState<PostRow[]>([])
  const [loading, setLoading] = useState(true)
  const [draftsOpen, setDraftsOpen] = useState(false)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from("posts")
      .select("id, title, slug, published, published_at, updated_at, created_at")
      .eq("author_id", user.id)
      .order("updated_at", { ascending: false })

    if (error) {
      toast.error(error.message)
      setPosts([])
    } else {
      setPosts((data ?? []) as PostRow[])
    }
    setLoading(false)
  }, [supabase, user])

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [authLoading, user, router])

  useEffect(() => {
    if (user) load()
  }, [user, load])

  const published = posts.filter((p) => p.published)
  const drafts = posts.filter((p) => !p.published)

  const handleDelete = async (post: PostRow) => {
    const ok = window.confirm(
      `Delete “${post.title}”? This cannot be undone.`
    )
    if (!ok) return

    const { error } = await supabase.from("posts").delete().eq("id", post.id)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success("Article deleted")
    load()
    router.refresh()
  }

  if (authLoading || !user) return null

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to feed
      </Link>

      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[hsl(var(--foreground))] flex items-center gap-2">
            <FileText className="h-7 w-7 text-[hsl(var(--primary))]" />
            My articles
          </h1>
          <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
            Edit, publish, or delete your stories.
          </p>
        </div>
        <Link href="/write">
          <Button className="bg-[hsl(var(--primary))] text-white hover:bg-[hsl(24_95%_46%)] font-semibold shrink-0">
            New article
          </Button>
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-[hsl(var(--muted-foreground))]">Loading…</p>
      ) : (
        <>
          <section className="mb-6">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[hsl(var(--muted-foreground))] mb-3">
              Published ({published.length})
            </h2>
            {published.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[hsl(var(--border))] bg-[hsl(var(--card)/0.5)] px-4 py-10 text-center text-sm text-[hsl(var(--muted-foreground))]">
                No published articles yet.
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {published.map((post) => (
                  <li
                    key={post.id}
                    className="glass flex flex-col gap-3 rounded-xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[hsl(var(--foreground))] truncate">
                        {post.title}
                      </p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
                        Published{" "}
                        {post.published_at
                          ? format(new Date(post.published_at), "MMM d, yyyy")
                          : "—"}
                        {post.updated_at &&
                          post.published_at &&
                          new Date(post.updated_at).getTime() >
                            new Date(post.published_at).getTime() + 1000 && (
                            <>
                              {" "}
                              · Updated{" "}
                              {format(new Date(post.updated_at), "MMM d, yyyy")}
                            </>
                          )}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Link href={`/post/${post.slug}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 border-[hsl(var(--border))]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View
                        </Button>
                      </Link>
                      <Link href={`/write?id=${post.id}`}>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="h-8 bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/80"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        onClick={() => handleDelete(post)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <button
              type="button"
              onClick={() => setDraftsOpen((o) => !o)}
              className="flex w-full items-center justify-between rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card)/0.6)] px-4 py-3 text-left transition-colors hover:bg-[hsl(var(--card))]"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-[hsl(var(--muted-foreground))]">
                Drafts ({drafts.length})
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-[hsl(var(--muted-foreground))] transition-transform",
                  draftsOpen && "rotate-180"
                )}
              />
            </button>

            {draftsOpen && (
              <div className="mt-2 space-y-2 pl-0">
                {drafts.length === 0 ? (
                  <p className="text-sm text-[hsl(var(--muted-foreground))] py-4 px-1">
                    No drafts. Save a story from the editor to see it here.
                  </p>
                ) : (
                  drafts.map((post) => (
                    <div
                      key={post.id}
                      className="glass flex flex-col gap-3 rounded-xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[hsl(var(--foreground))] truncate">
                          {post.title || "Untitled draft"}
                        </p>
                        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
                          Last edited{" "}
                          {post.updated_at
                            ? format(new Date(post.updated_at), "MMM d, yyyy · HH:mm")
                            : format(new Date(post.created_at), "MMM d, yyyy")}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link href={`/write?id=${post.id}`}>
                          <Button
                            size="sm"
                            className="h-8 bg-[hsl(var(--primary))] text-white hover:bg-[hsl(24_95%_46%)]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Continue
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          onClick={() => handleDelete(post)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
