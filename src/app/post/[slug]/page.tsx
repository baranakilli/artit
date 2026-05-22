import { createClient } from "@/lib/supabase/server"
import { POST_DETAIL_EMBED } from "@/lib/supabase/embeds"
import { notFound } from "next/navigation"
import Image from "next/image"
import { formatDistanceToNow, format } from "date-fns"
import { Clock, ArrowLeft } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { VoteButtons } from "@/components/vote-buttons"
import { CommentsSection } from "@/components/comments-section"
import { renderTiptapContent } from "@/lib/tiptap-renderer"
import Link from "next/link"

type PostDetailRow = {
  id: string
  title: string
  slug: string
  content: unknown
  created_at: string
  published_at: string | null
  updated_at: string | null
  vote_score: number
  cover_image_url: string | null
  profiles: {
    id: string
    username: string
    full_name: string | null
    avatar_url: string | null
    bio: string | null
  } | null
  categories: { name: string; slug: string } | null
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: postRaw, error } = await supabase
    .from("posts")
    .select(POST_DETAIL_EMBED)
    .eq("slug", slug)
    .eq("published", true)
    .single()

  if (error || !postRaw) notFound()
  const post = postRaw as unknown as PostDetailRow

  const { data: { user } } = await supabase.auth.getUser()

  let userVote: number | undefined
  if (user) {
    const { data: vote } = await supabase
      .from("post_votes")
      .select("value")
      .eq("post_id", post.id)
      .eq("user_id", user.id)
      .single()
    userVote = vote?.value
  }

  const htmlContent = renderTiptapContent(post.content)
  const readTime = Math.max(1, Math.ceil(JSON.stringify(post.content).length / 1200))

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors mb-8 group"
      >
        <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
        Back to feed
      </Link>

      <div className="flex gap-8">
        {/* Sticky vote sidebar (desktop) */}
        <div className="hidden lg:flex flex-col items-center pt-2 shrink-0">
          <div className="sticky top-24">
            <VoteButtons postId={post.id} initialScore={post.vote_score} initialUserVote={userVote} />
          </div>
        </div>

        <article className="flex-1 min-w-0">
          {/* Category + meta */}
          <div className="flex items-center gap-3 mb-5 flex-wrap">
            {post.categories && (
              <Link
                href={`/?category=${post.categories.slug}`}
                className="text-xs font-semibold text-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.1)] px-2.5 py-1 rounded-full hover:bg-[hsl(var(--primary)/0.18)] transition-colors"
              >
                {post.categories.name}
              </Link>
            )}
            <span className="flex items-center gap-1 text-xs text-[hsl(var(--muted-foreground))]">
              <Clock className="h-3 w-3" />
              {readTime} min read
            </span>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[hsl(var(--foreground))] leading-tight mb-6">
            {post.title}
          </h1>

          {/* Author bar */}
          <div className="flex items-center gap-3 pb-5 mb-6 border-b border-[hsl(var(--border))]">
            <Link href={`/profile/${post.profiles?.username}`}>
              <Avatar className="h-10 w-10 ring-2 ring-[hsl(var(--primary)/0.2)]">
                <AvatarImage src={post.profiles?.avatar_url ?? undefined} />
                <AvatarFallback className="text-sm font-semibold bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]">
                  {post.profiles?.username?.[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </Link>
            <div>
              <Link href={`/profile/${post.profiles?.username}`} className="text-sm font-semibold text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors">
                {post.profiles?.full_name ?? post.profiles?.username}
              </Link>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                {post.published_at ? (
                  <>
                    Published{" "}
                    <time dateTime={post.published_at}>
                      {format(new Date(post.published_at), "MMMM d, yyyy")}
                    </time>
                    {post.updated_at &&
                      new Date(post.updated_at).getTime() >
                        new Date(post.published_at).getTime() + 60_000 && (
                        <>
                          {" "}
                          · Updated{" "}
                          <time dateTime={post.updated_at}>
                            {format(new Date(post.updated_at), "MMMM d, yyyy")}
                          </time>
                        </>
                      )}
                  </>
                ) : (
                  <>
                    {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Cover image */}
          {post.cover_image_url && (
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[hsl(var(--border))] mb-8">
              <Image
                src={post.cover_image_url}
                alt={post.title}
                fill
                className="object-cover"
                priority
              />
            </div>
          )}

          {/* Mobile vote buttons */}
          <div className="lg:hidden flex justify-start mb-8">
            <div className="flex items-center gap-2 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl px-4 py-2">
              <VoteButtons postId={post.id} initialScore={post.vote_score} initialUserVote={userVote} />
            </div>
          </div>

          {/* Article body */}
          <div
            className="prose prose-invert prose-article max-w-none"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />

          {/* Divider */}
          <div className="my-12 h-px bg-[hsl(var(--border))]" />

          {/* Comments */}
          <CommentsSection postId={post.id} />
        </article>
      </div>
    </div>
  )
}
