"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { COMMENT_WITH_AUTHOR } from "@/lib/supabase/embeds"
import { useAuth } from "@/components/providers/auth-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { formatDistanceToNow } from "date-fns"
import { MessageSquare, Send, Trash2, Reply } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import Link from "next/link"

interface Comment {
  id: string
  content: string
  created_at: string
  author_id: string
  parent_id: string | null
  profiles: {
    username: string
    avatar_url: string
  }
  replies?: Comment[]
}

interface CommentsSectionProps {
  postId: string
}

export function CommentsSection({ postId }: CommentsSectionProps) {
  const { user } = useAuth()
  const supabase = createClient()
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState("")
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchComments = async () => {
    const { data, error } = await supabase
      .from("comments")
      .select(COMMENT_WITH_AUTHOR)
      .eq("post_id", postId)
      .order("created_at", { ascending: true })

    if (error) {
      toast.error("Failed to load comments")
      return
    }

    // Organize into threads
    const commentMap = new Map<string, Comment>()
    const rootComments: Comment[] = []

    data?.forEach((comment: any) => {
      comment.replies = []
      commentMap.set(comment.id, comment)
    })

    data?.forEach((comment: any) => {
      if (comment.parent_id && commentMap.has(comment.parent_id)) {
        commentMap.get(comment.parent_id)!.replies!.push(comment)
      } else {
        rootComments.push(comment)
      }
    })

    setComments(rootComments)
  }

  useEffect(() => {
    fetchComments()
  }, [postId, supabase])

  const handleSubmit = async (parentId: string | null = null) => {
    if (!user) {
      toast.error("You must be logged in to comment")
      return
    }

    const content = parentId ? (document.getElementById(`reply-${parentId}`) as HTMLTextAreaElement).value : newComment
    
    if (!content.trim()) return

    setIsSubmitting(true)
    const { error } = await supabase.from("comments").insert({
      post_id: postId,
      author_id: user.id,
      content,
      parent_id: parentId
    })

    if (error) {
      toast.error(error.message)
    } else {
      toast.success("Comment posted")
      if (parentId) {
        setReplyTo(null)
      } else {
        setNewComment("")
      }
      fetchComments()
    }
    setIsSubmitting(false)
  }

  const handleDelete = async (commentId: string) => {
    const { error } = await supabase.from("comments").delete().eq("id", commentId)
    if (error) {
      toast.error(error.message)
    } else {
      toast.success("Comment deleted")
      fetchComments()
    }
  }

  const CommentItem = ({ comment, depth = 0 }: { comment: Comment, depth?: number }) => (
    <div className={cn("space-y-3", depth > 0 && "ml-6 border-l-2 border-[hsl(var(--border))] pl-4")}>
      <div className="group relative bg-[hsl(var(--card))] p-4 rounded-xl border border-[hsl(var(--border))] hover:border-[hsl(var(--primary)/0.3)] transition-all">
        <div className="flex items-start gap-3">
          <Avatar className="h-8 w-8 shrink-0 ring-1 ring-[hsl(var(--border))]">
            <AvatarImage src={comment.profiles.avatar_url} />
            <AvatarFallback className="text-xs bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]">
              {comment.profiles.username[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-[hsl(var(--foreground))]">{comment.profiles.username}</span>
                <span className="text-[11px] text-[hsl(var(--muted-foreground))]">
                  {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                </span>
              </div>
              {user?.id === comment.author_id && (
                <button
                  className="h-6 w-6 flex items-center justify-center rounded text-[hsl(var(--muted-foreground))] hover:text-red-400 hover:bg-red-400/10 opacity-0 group-hover:opacity-100 transition-all"
                  onClick={() => handleDelete(comment.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">{comment.content}</p>
            <button
              onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
              className="mt-2 flex items-center gap-1 text-[11px] font-medium text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors"
            >
              <Reply className="h-3 w-3" />
              Reply
            </button>
          </div>
        </div>

        {replyTo === comment.id && (
          <div className="mt-4 space-y-3 pl-11">
            <Textarea
              id={`reply-${comment.id}`}
              placeholder="Write a reply..."
              className="min-h-[80px] bg-[hsl(var(--background))] border-[hsl(var(--border))] text-sm resize-none"
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setReplyTo(null)} className="text-xs">Cancel</Button>
              <Button
                size="sm"
                className="bg-[hsl(var(--primary))] text-white hover:bg-[hsl(24_95%_46%)] text-xs"
                onClick={() => handleSubmit(comment.id)}
                disabled={isSubmitting}
              >
                Post Reply
              </Button>
            </div>
          </div>
        )}
      </div>

      {comment.replies && comment.replies.length > 0 && (
        <div className="space-y-3">
          {comment.replies.map(reply => (
            <CommentItem key={reply.id} comment={reply} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )

  return (
    <section className="space-y-6">
      <h2 className="text-lg font-bold flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-[hsl(var(--primary))]" />
        Comments
        {comments.length > 0 && (
          <span className="text-sm font-normal text-[hsl(var(--muted-foreground))]">({comments.length})</span>
        )}
      </h2>

      {user ? (
        <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Avatar className="h-7 w-7 shrink-0">
              <AvatarImage src={user.user_metadata.avatar_url} />
              <AvatarFallback className="text-xs bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]">
                {user.user_metadata.username?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
              Commenting as <strong className="text-[hsl(var(--foreground))]">{user.user_metadata.username}</strong>
            </span>
          </div>
          <Textarea
            placeholder="What are your thoughts on this article?"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="min-h-[96px] bg-[hsl(var(--background))] border-[hsl(var(--border))] text-sm resize-none"
          />
          <div className="flex justify-end">
            <Button
              className="bg-[hsl(var(--primary))] text-white hover:bg-[hsl(24_95%_46%)] gap-2 font-semibold text-sm"
              onClick={() => handleSubmit()}
              disabled={isSubmitting || !newComment.trim()}
            >
              <Send className="h-3.5 w-3.5" />
              Post Comment
            </Button>
          </div>
        </div>
      ) : (
        <div className="py-10 border border-dashed border-[hsl(var(--border))] rounded-xl text-center">
          <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">Sign in to join the conversation</p>
          <Link href="/login">
            <Button className="bg-[hsl(var(--primary))] text-white hover:bg-[hsl(24_95%_46%)] text-sm font-semibold">
              Sign in to comment
            </Button>
          </Link>
        </div>
      )}

      <div className="space-y-3">
        {comments.length > 0 ? (
          comments.map(comment => (
            <CommentItem key={comment.id} comment={comment} />
          ))
        ) : (
          <p className="text-center text-sm text-[hsl(var(--muted-foreground))] py-8">
            No comments yet. Be the first!
          </p>
        )}
      </div>
    </section>
  )
}
