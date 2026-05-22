"use client"

import { useState } from "react"
import { ArrowBigUp, ArrowBigDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface VoteButtonsProps {
  postId: string
  initialScore: number
  initialUserVote?: number
  size?: "sm" | "md"
}

export function VoteButtons({ postId, initialScore, initialUserVote, size = "md" }: VoteButtonsProps) {
  const [score, setScore] = useState(initialScore)
  const [userVote, setUserVote] = useState<number | undefined>(initialUserVote)
  const supabase = createClient()

  const handleVote = async (value: number) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast.error("Sign in to vote")
      return
    }

    const previousVote = userVote
    const previousScore = score
    let newVote: number | undefined
    let scoreChange = 0

    if (userVote === value) {
      newVote = undefined
      scoreChange = -value
    } else {
      newVote = value
      scoreChange = value - (userVote ?? 0)
    }

    setUserVote(newVote)
    setScore(score + scoreChange)

    if (newVote === undefined) {
      const { error } = await supabase.from("post_votes").delete().match({ post_id: postId, user_id: user.id })
      if (error) { setUserVote(previousVote); setScore(previousScore) }
    } else {
      const { error } = await supabase.from("post_votes").upsert({ post_id: postId, user_id: user.id, value: newVote })
      if (error) { setUserVote(previousVote); setScore(previousScore) }
    }
  }

  const isSmall = size === "sm"

  return (
    <div className={cn(
      "flex flex-col items-center gap-0.5",
      isSmall ? "min-w-[32px]" : "min-w-[40px]"
    )}>
      <button
        onClick={() => handleVote(1)}
        className={cn(
          "flex items-center justify-center rounded-md transition-all duration-150",
          isSmall ? "h-7 w-7" : "h-9 w-9",
          userVote === 1
            ? "text-orange-400 bg-orange-500/15 hover:bg-orange-500/20 shadow-sm shadow-orange-500/20"
            : "text-[hsl(var(--muted-foreground))] hover:text-orange-400 hover:bg-orange-500/10"
        )}
      >
        <ArrowBigUp className={cn(
          isSmall ? "h-4.5 w-4.5" : "h-6 w-6",
          userVote === 1 && "fill-current"
        )} />
      </button>

      <span className={cn(
        "font-bold tabular-nums leading-none select-none",
        isSmall ? "text-[11px]" : "text-sm",
        userVote === 1 && "text-[hsl(24_95%_53%)]",
        userVote === -1 && "text-blue-400",
        !userVote && "text-[hsl(var(--foreground))]"
      )}>
        {score}
      </span>

      <button
        onClick={() => handleVote(-1)}
        className={cn(
          "flex items-center justify-center rounded-md transition-all duration-150",
          isSmall ? "h-7 w-7" : "h-9 w-9",
          userVote === -1
            ? "text-blue-400 bg-blue-400/15 hover:bg-blue-400/20"
            : "text-[hsl(var(--muted-foreground))] hover:text-blue-400 hover:bg-blue-400/10"
        )}
      >
        <ArrowBigDown className={cn(
          isSmall ? "h-4.5 w-4.5" : "h-6 w-6",
          userVote === -1 && "fill-current"
        )} />
      </button>
    </div>
  )
}
