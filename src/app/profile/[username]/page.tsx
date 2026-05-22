import { createClient } from "@/lib/supabase/server"
import { POST_LIST_EMBED } from "@/lib/supabase/embeds"
import { notFound } from "next/navigation"
import { PostCard } from "@/components/post-card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Calendar, PenSquare } from "lucide-react"
import { format } from "date-fns"
import Link from "next/link"
import type { ComponentProps } from "react"

type PostForCard = ComponentProps<typeof PostCard>["post"]

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const supabase = await createClient()

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single()

  if (error || !profile) notFound()

  const { data: postsRaw } = await supabase
    .from("posts")
    .select(POST_LIST_EMBED)
    .eq("author_id", profile.id)
    .eq("published", true)
    .order("published_at", { ascending: false })

  const posts = (postsRaw ?? []) as unknown as PostForCard[]

  const { data: { user } } = await supabase.auth.getUser()
  const isOwnProfile = user?.id === profile.id

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Profile header */}
      <div className="glass rounded-2xl p-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 ring-2 ring-[hsl(var(--primary)/0.25)]">
              <AvatarImage src={profile.avatar_url} />
              <AvatarFallback className="text-2xl font-bold bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]">
                {profile.username?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-xl font-bold text-[hsl(var(--foreground))]">
                {profile.full_name ?? profile.username}
              </h1>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">@{profile.username}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isOwnProfile ? (
              <Link href="/settings">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] text-sm"
                >
                  Edit Profile
                </Button>
              </Link>
            ) : (
              <Button
                size="sm"
                className="bg-[hsl(var(--primary))] text-white hover:bg-[hsl(24_95%_46%)] text-sm font-semibold"
              >
                Follow
              </Button>
            )}
          </div>
        </div>

        {profile.bio && (
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-4 leading-relaxed max-w-xl">
            {profile.bio}
          </p>
        )}

        <div className="flex items-center gap-5 mt-4 pt-4 border-t border-[hsl(var(--border))]">
          <div className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))]">
            <Calendar className="h-3.5 w-3.5" />
            Joined {format(new Date(profile.created_at), "MMMM yyyy")}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))]">
            <PenSquare className="h-3.5 w-3.5" />
            {posts?.length ?? 0} {posts?.length === 1 ? "article" : "articles"}
          </div>
        </div>
      </div>

      {/* Posts */}
      <div>
        <h2 className="text-sm font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-4">
          Published Articles
        </h2>

        {posts && posts.length > 0 ? (
          <div className="flex flex-col gap-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 border border-dashed border-[hsl(var(--border))] rounded-2xl bg-[hsl(var(--card)/0.5)]">
            <PenSquare className="h-8 w-8 text-[hsl(var(--muted-foreground))] mb-3 opacity-50" />
            <p className="text-sm text-[hsl(var(--muted-foreground))]">No articles published yet.</p>
            {isOwnProfile && (
              <Link href="/write" className="mt-4">
                <Button
                  size="sm"
                  className="bg-[hsl(var(--primary))] text-white hover:bg-[hsl(24_95%_46%)] text-xs"
                >
                  Write your first article
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
