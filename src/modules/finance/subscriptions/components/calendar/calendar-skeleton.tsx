import { Skeleton } from "@/src/shared/components/ui/skeleton"

const SKELETON_WEEKS = 5

export function CalendarSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-1.5" aria-hidden>
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: 7 }, (_, index) => (
          <Skeleton key={index} className="h-7 rounded-full" />
        ))}
      </div>
      <div className="flex flex-col gap-1.5">
        {Array.from({ length: SKELETON_WEEKS }, (_, week) => (
          <div key={week} className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 7 }, (_, day) => (
              <Skeleton key={day} className="aspect-square rounded-2xl" />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
