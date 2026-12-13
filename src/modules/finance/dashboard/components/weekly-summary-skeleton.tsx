import { Skeleton } from "@/src/shared/components/ui/skeleton"

/** La forma del resumen semanal mientras llega la primera tanda. */
export function WeeklySummarySkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        <Skeleton className="h-13 rounded-xl" aria-hidden />
        <Skeleton className="h-13 rounded-xl" aria-hidden />
      </div>
      <Skeleton className="h-16" aria-hidden />
      <Skeleton className="h-16" aria-hidden />
    </div>
  )
}
