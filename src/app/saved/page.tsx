import { createClient } from "@/lib/supabase/server"
import { BOOKMARK_LIST_EMBED } from "@/lib/supabase/embeds"
import { redirect } from "next/navigation"
import { PostCard } from "@/components/post-card"
import { Bookmark } from "lucide-react"

export default async function SavedPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect("/login")
  }

  const { data: bookmarks } = await supabase
    .from("bookmarks")
    .select(BOOKMARK_LIST_EMBED)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  // Fetch user votes for these posts
  let userVotes: Record<string, number> = {}
  if (bookmarks && bookmarks.length > 0) {
    const postIds = bookmarks.map(b => b.post_id)
    const { data: votes } = await supabase
      .from("post_votes")
      .select("post_id, value")
      .eq("user_id", user.id)
      .in("post_id", postIds)
    
    votes?.forEach(v => {
      userVotes[v.post_id] = v.value
    })
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="flex items-center gap-4 mb-12">
        <div className="h-12 w-12 rounded-2xl bg-orange-500/10 flex items-center justify-center">
          <Bookmark className="h-6 w-6 text-orange-500" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Saved Posts</h1>
          <p className="text-muted-foreground text-sm">Articles you&apos;ve bookmarked for later.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {bookmarks && bookmarks.length > 0 ? (
          bookmarks.map((b: any) => (
            <PostCard 
              key={b.post_id} 
              post={b.posts} 
              userVote={userVotes[b.post_id]} 
              isBookmarkedInitial={true} 
            />
          ))
        ) : (
          <div className="py-20 text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <p className="text-muted-foreground">You haven&apos;t saved any posts yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
