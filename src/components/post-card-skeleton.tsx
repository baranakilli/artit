import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** Layout matches `PostCard`: vote rail (32px) · flex content · thumbnail h-20 w-28 on sm+ */
export function PostCardSkeleton({ className }: { className?: string }) {
  return (
    <article
      className={cn(
        "flex gap-3 glass rounded-xl px-4 py-4 pointer-events-none select-none",
        className
      )}
      aria-hidden
    >
      {/* Vote column — VoteButtons sm */}
      <div className="flex flex-col items-center gap-0.5 shrink-0 pt-0.5 min-w-[32px]">
        <Skeleton className="h-7 w-7 rounded-md" />
        <Skeleton className="h-3.5 w-5 rounded" />
        <Skeleton className="h-7 w-7 rounded-md" />
      </div>

      <div className="flex-1 min-w-0 min-h-[5.5rem]">
        {/* Meta */}
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <Skeleton className="h-3.5 w-14 rounded-full" />
          <div className="flex items-center gap-1.5">
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-3 w-28 rounded" />
          </div>
          <Skeleton className="h-3 w-16 rounded opacity-80" />
        </div>

        {/* Title — full width of column (matches PostCard), capped like real title lines */}
        <div className="mb-2 w-full max-w-full space-y-2">
          <Skeleton className="h-[18px] w-full max-w-[42rem] rounded" />
          <Skeleton className="h-[18px] w-full max-w-[28rem] rounded" />
        </div>

        {/* Excerpt */}
        <div className="space-y-1.5 mb-3">
          <Skeleton className="h-3.5 w-full rounded opacity-90" />
          <Skeleton className="h-3.5 w-[90%] rounded opacity-90" />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-3.5 w-12 rounded" />
          <Skeleton className="h-7 w-7 rounded-md" />
        </div>
      </div>

      {/* Cover — PostCard: h-20 (80px) w-28 (112px) */}
      <div className="hidden sm:block shrink-0 self-center">
        <Skeleton className="h-20 w-[7rem] rounded-lg" />
      </div>
    </article>
  )
}
