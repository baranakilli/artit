"use client"

import { useEffect, useState, useMemo, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { POST_LIST_EMBED } from "@/lib/supabase/embeds"
import { useAuth } from "@/components/providers/auth-provider"
import { PostCard } from "@/components/post-card"
import { PostCardSkeleton } from "@/components/post-card-skeleton"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { TrendingUp, Clock, Flame, PenSquare, Hash, AlertCircle } from "lucide-react"

type Category = { id: string; name: string; slug: string }

type PostRow = {
  id: string
  title: string
  slug: string
  excerpt: string | null
  cover_image_url: string | null
  published_at: string | null
  vote_score: number
  category_id: string | null
  profiles: {
    username: string
    full_name: string | null
    avatar_url: string | null
  } | null
  categories: { name: string; slug: string } | null
}

function HomePageInner() {
  const searchParams = useSearchParams()
  const sort = searchParams.get("sort") ?? "new"
  const activeCategory = searchParams.get("category") ?? "all"
  const { user } = useAuth()

  const [categories, setCategories] = useState<Category[]>([])
  const [posts, setPosts] = useState<PostRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userVotes, setUserVotes] = useState<Record<string, number>>({})
  const [bookmarkedPostIds, setBookmarkedPostIds] = useState<Set<string>>(new Set())

  const sortOptions = useMemo(
    () => [
      { key: "new", label: "New", icon: Clock },
      { key: "top", label: "Top", icon: TrendingUp },
      { key: "hot", label: "Hot", icon: Flame },
    ],
    []
  )

  useEffect(() => {
    let cancelled = false
    const supabase = createClient()

    async function loadFeed() {
      setLoading(true)
      setError(null)

      const { data: cats, error: catErr } = await supabase.from("categories").select("*").order("name")
      if (cancelled) return
      if (catErr) {
        setError(catErr.message)
        setLoading(false)
        return
      }
      setCategories(cats ?? [])

      let q = supabase
        .from("posts")
        .select(POST_LIST_EMBED)
        .eq("published", true)

      if (activeCategory !== "all") {
        const cat = cats?.find((c) => c.slug === activeCategory)
        if (cat) q = q.eq("category_id", cat.id)
      }

      if (sort === "top") {
        q = q.order("vote_score", { ascending: false })
      } else {
        q = q.order("published_at", { ascending: false })
      }

      const { data: postData, error: postErr } = await q.limit(30)
      if (cancelled) return
      if (postErr) {
        setError(postErr.message)
        setPosts([])
        setLoading(false)
        return
      }

      const rows = (postData ?? []) as unknown as PostRow[]
      setPosts(rows)

      const uid = user?.id
      if (uid && rows.length > 0) {
        const ids = rows.map((p) => p.id)
        const [votesRes, bmRes] = await Promise.all([
          supabase.from("post_votes").select("post_id, value").eq("user_id", uid).in("post_id", ids),
          supabase.from("bookmarks").select("post_id").eq("user_id", uid).in("post_id", ids),
        ])
        if (cancelled) return
        const votes: Record<string, number> = {}
        votesRes.data?.forEach((v) => {
          votes[v.post_id] = v.value
        })
        setUserVotes(votes)
        setBookmarkedPostIds(new Set(bmRes.data?.map((b) => b.post_id) ?? []))
      } else {
        setUserVotes({})
        setBookmarkedPostIds(new Set())
      }

      setLoading(false)
    }

    loadFeed()
    return () => {
      cancelled = true
    }
  }, [sort, activeCategory, user?.id])

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
        <div className="min-w-0 w-full">
          <div className="flex flex-col gap-3 mb-6">
            <div className="flex items-center gap-1 glass rounded-xl p-1 w-fit">
              {sortOptions.map(({ key, label, icon: Icon }) => {
                const active = sort === key
                return (
                  <Link
                    key={key}
                    href={`/?sort=${key}${activeCategory !== "all" ? `&category=${activeCategory}` : ""}`}
                    scroll={false}
                    className={[
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                      active
                        ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-sm shadow-orange-500/20"
                        : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))]",
                    ].join(" ")}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </Link>
                )
              })}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <Link
                href={`/?sort=${sort}`}
                scroll={false}
                className={[
                  "px-3 py-1 rounded-full text-xs font-medium border transition-all",
                  activeCategory === "all"
                    ? "bg-[hsl(var(--foreground))] text-[hsl(var(--background))] border-[hsl(var(--foreground))]"
                    : "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--foreground)/0.4)] hover:text-[hsl(var(--foreground))]",
                ].join(" ")}
              >
                All Topics
              </Link>
              {categories.map((cat) => {
                const active = activeCategory === cat.slug
                return (
                  <Link
                    key={cat.id}
                    href={`/?sort=${sort}&category=${cat.slug}`}
                    scroll={false}
                    className={[
                      "px-3 py-1 rounded-full text-xs font-medium border transition-all",
                      active
                        ? "bg-[hsl(var(--primary))] text-white border-[hsl(var(--primary))]"
                        : "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--primary)/0.5)] hover:text-[hsl(var(--primary))]",
                    ].join(" ")}
                  >
                    {cat.name}
                  </Link>
                )
              })}
            </div>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Could not load posts</p>
                <p className="text-red-200/80 mt-1">{error}</p>
                <p className="text-xs text-red-200/60 mt-2">
                  Check that <code className="rounded bg-black/30 px-1">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                  <code className="rounded bg-black/30 px-1">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY</code> (publishable key) match your Supabase project.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            {loading ? (
              <>
                <PostCardSkeleton />
                <PostCardSkeleton />
                <PostCardSkeleton />
              </>
            ) : posts.length > 0 ? (
              posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  userVote={userVotes[post.id]}
                  isBookmarkedInitial={bookmarkedPostIds.has(post.id)}
                />
              ))
            ) : !error ? (
              <div className="flex flex-col items-center justify-center py-20 border border-dashed border-[hsl(var(--border))] rounded-2xl bg-[hsl(var(--card)/0.5)]">
                <div className="h-14 w-14 rounded-2xl bg-[hsl(var(--primary)/0.12)] flex items-center justify-center mb-5">
                  <PenSquare className="h-7 w-7 text-[hsl(var(--primary))]" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No stories yet</h3>
                <p className="text-[hsl(var(--muted-foreground))] text-sm text-center max-w-xs">
                  Be the first to share something with the Artit community.
                </p>
                <Link href="/write" className="mt-6">
                  <Button className="bg-[hsl(var(--primary))] text-white hover:bg-[hsl(24_95%_46%)] font-semibold">
                    Write a Story
                  </Button>
                </Link>
              </div>
            ) : null}
          </div>
        </div>

        <aside className="hidden min-w-0 flex-col gap-4 lg:flex lg:w-full">
          {!user && (
            <div className="glass rounded-xl p-5">
              <h3 className="font-semibold text-sm mb-2">Join Artit</h3>
              <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4 leading-relaxed">
                Create your account to vote, comment, bookmark stories, and publish your own articles.
              </p>
              <div className="flex flex-col gap-2">
                <Link href="/signup">
                  <Button className="w-full bg-[hsl(var(--primary))] text-white hover:bg-[hsl(24_95%_46%)] text-sm font-semibold">
                    Get Started
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="outline" className="w-full text-sm border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))]">
                    Log in
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {user && (
            <div className="bg-gradient-to-br from-[hsl(24_95%_53%/0.12)] to-[hsl(24_95%_53%/0.04)] border border-[hsl(24_95%_53%/0.25)] rounded-xl p-5">
              <h3 className="font-semibold text-sm mb-1.5">Ready to write?</h3>
              <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4 leading-relaxed">
                Share your knowledge and ideas with the community.
              </p>
              <Link href="/write">
                <Button className="w-full bg-[hsl(var(--primary))] text-white hover:bg-[hsl(24_95%_46%)] text-sm font-semibold gap-2">
                  <PenSquare className="h-4 w-4" />
                  Create Article
                </Button>
              </Link>
            </div>
          )}

          <div className="glass rounded-xl p-5">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Hash className="h-4 w-4 text-[hsl(var(--primary))]" />
              Topics
            </h3>
            <div className="flex flex-col gap-0.5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/?sort=${sort}&category=${cat.slug}`}
                  scroll={false}
                  className={[
                    "flex items-center justify-between px-2 py-1.5 rounded-lg text-sm transition-colors",
                    activeCategory === cat.slug
                      ? "bg-[hsl(var(--primary)/0.12)] text-[hsl(var(--primary))] font-medium"
                      : "text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--foreground))]",
                  ].join(" ")}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

function FeedToolbarSkeleton() {
  return (
    <div className="mb-6 flex flex-col gap-3">
      <div className="flex items-center gap-1 rounded-xl border border-[hsl(var(--border)/0.5)] bg-[hsl(var(--card)/0.4)] p-1 w-fit">
        <Skeleton className="h-8 w-[4.5rem] rounded-lg sm:w-16" />
        <Skeleton className="h-8 w-[4.5rem] rounded-lg sm:w-16" />
        <Skeleton className="h-8 w-[4.5rem] rounded-lg sm:w-16" />
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Skeleton className="h-7 w-[5.5rem] rounded-full" />
        <Skeleton className="h-7 w-20 rounded-full" />
        <Skeleton className="h-7 w-24 rounded-full" />
        <Skeleton className="h-7 w-[4.5rem] rounded-full" />
      </div>
    </div>
  )
}

function SidebarSkeleton() {
  return (
    <>
      <div className="glass rounded-xl p-5">
        <Skeleton className="mb-2 h-4 w-28" />
        <Skeleton className="mb-4 h-3 w-full max-w-[12rem]" />
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
      <div className="glass rounded-xl p-5">
        <Skeleton className="mb-3 h-4 w-24" />
        <div className="flex flex-col gap-1.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </>
  )
}

function HomePageFallback() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
        <div className="min-w-0 w-full">
          <FeedToolbarSkeleton />
          <div className="flex flex-col gap-3">
            <PostCardSkeleton />
            <PostCardSkeleton />
            <PostCardSkeleton />
          </div>
        </div>
        <aside className="hidden min-w-0 flex-col gap-4 lg:flex lg:w-full">
          <SidebarSkeleton />
        </aside>
      </div>
    </div>
  )
}

export function HomePageContent() {
  return (
    <Suspense fallback={<HomePageFallback />}>
      <HomePageInner />
    </Suspense>
  )
}
