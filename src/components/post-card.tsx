"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { formatDistanceToNow } from "date-fns"
import { MessageCircle, Bookmark, BookmarkCheck } from "lucide-react"
import { VoteButtons } from "@/components/vote-buttons"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

interface PostCardProps {
  post: {
    id: string
    title: string
    slug: string
    excerpt: string | null
    cover_image_url: string | null
    published_at: string | null
    vote_score: number
    comment_count?: number
    profiles: {
      username: string
      full_name: string | null
      avatar_url: string | null
    } | null
    categories: {
      name: string
      slug: string
    } | null
  }
  userVote?: number
  isBookmarkedInitial?: boolean
}

export function PostCard({ post, userVote, isBookmarkedInitial }: PostCardProps) {
  const [isBookmarked, setIsBookmarked] = useState(isBookmarkedInitial ?? false)
  const supabase = createClient()

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { toast.error("Sign in to bookmark"); return }

    const prev = isBookmarked
    setIsBookmarked(!prev)

    if (prev) {
      const { error } = await supabase.from("bookmarks").delete().match({ post_id: post.id, user_id: user.id })
      if (error) setIsBookmarked(true)
    } else {
      const { error } = await supabase.from("bookmarks").insert({ post_id: post.id, user_id: user.id })
      if (error) setIsBookmarked(false)
    }
  }

  const author = post.profiles
  const timeAgo = post.published_at
    ? formatDistanceToNow(new Date(post.published_at), { addSuffix: true })
    : "recently"

  return (
    <article className="group flex gap-3 glass rounded-xl px-4 py-4 hover:border-[hsl(var(--primary)/0.4)] hover:bg-[hsl(var(--card)/0.9)] hover:shadow-lg hover:shadow-orange-500/5 transition-all duration-200">
      {/* Vote column */}
      <div className="shrink-0 pt-0.5">
        <VoteButtons
          postId={post.id}
          initialScore={post.vote_score ?? 0}
          initialUserVote={userVote}
          size="sm"
        />
      </div>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Meta row */}
        <div className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))] mb-2 flex-wrap">
          {post.categories && (
            <Link
              href={`/category/${post.categories.slug}`}
              className="font-medium text-[hsl(var(--primary))] hover:underline"
              onClick={e => e.stopPropagation()}
            >
              {post.categories.name}
            </Link>
          )}
          {post.categories && <span className="text-[hsl(var(--border))]">·</span>}
          <Link
            href={`/profile/${author?.username}`}
            className="hover:text-[hsl(var(--foreground))] transition-colors"
            onClick={e => e.stopPropagation()}
          >
            <span className="flex items-center gap-1">
              <Avatar className="h-4 w-4 inline-block">
                <AvatarImage src={author?.avatar_url ?? undefined} />
                <AvatarFallback className="text-[8px] bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]">
                  {(author?.username ?? "A")[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {author?.full_name ?? author?.username}
            </span>
          </Link>
          <span className="text-[hsl(var(--border))]">·</span>
          <span>{timeAgo}</span>
        </div>

        {/* Title + excerpt */}
        <Link href={`/post/${post.slug}`} className="block group/link">
          <h2 className="font-semibold text-[hsl(var(--foreground))] text-[15px] leading-snug mb-1.5 group-hover/link:text-[hsl(var(--primary))] transition-colors line-clamp-2">
            {post.title}
          </h2>
          {post.excerpt && (
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed line-clamp-2 mb-3">
              {post.excerpt}
            </p>
          )}
        </Link>

        {/* Footer row */}
        <div className="flex items-center justify-between gap-2 mt-1">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-xs text-[hsl(var(--muted-foreground))]">
              <MessageCircle className="h-3.5 w-3.5" />
              {post.comment_count ?? 0}
            </span>
          </div>

          <button
            onClick={handleBookmark}
            className={cn(
              "flex items-center justify-center h-7 w-7 rounded-md transition-all",
              isBookmarked
                ? "text-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.1)] hover:bg-[hsl(var(--primary)/0.15)]"
                : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))]"
            )}
          >
            {isBookmarked
              ? <BookmarkCheck className="h-3.5 w-3.5" />
              : <Bookmark className="h-3.5 w-3.5" />
            }
          </button>
        </div>
      </div>

      {/* Cover image */}
      {post.cover_image_url && (
        <Link href={`/post/${post.slug}`} className="hidden sm:block shrink-0 self-center">
          <div className="relative h-20 w-28 rounded-lg overflow-hidden bg-[hsl(var(--muted))]">
            <Image
              src={post.cover_image_url}
              alt={post.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="112px"
            />
          </div>
        </Link>
      )}
    </article>
  )
}
