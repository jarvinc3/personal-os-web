import { Skeleton } from "@/src/shared/components/ui/skeleton"

/** Skeleton of the intelligence screen while the dashboard loads. */
export function IntelligenceScreenLoading() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 pb-10 md:px-6">
      <Skeleton className="h-28 w-full rounded-2xl" />
      <Skeleton className="h-16 w-full rounded-2xl" />
      <Skeleton className="h-80 w-full rounded-2xl" />
    </main>
  )
}
