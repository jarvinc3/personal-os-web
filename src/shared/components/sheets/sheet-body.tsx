"use client"

import { Spinner } from "@/src/shared/components/ui/spinner"
import { cn } from "@/src/shared/lib/utils"
import type { ReactNode } from "react"

type SheetBodyProps = {
  pending?: boolean
  className?: string
  children: ReactNode
}

export function SheetBody({
  pending = false,
  className,
  children,
}: SheetBodyProps) {
  return (
    <div
      data-base-ui-swipe-ignore=""
      className={cn(
        "scrollbar-hide flex flex-1 flex-col gap-4 overflow-y-auto p-4",
        className
      )}
    >
      {pending ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : (
        children
      )}
    </div>
  )
}
