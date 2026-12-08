"use client"

import { CheckIcon } from "lucide-react"

import { cn } from "@/src/shared/lib/utils"

type PlanningProgressSelectionMarkProps = {
  selected: boolean
}

export function PlanningProgressSelectionMark({
  selected,
}: PlanningProgressSelectionMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
        selected
          ? "border-info bg-info text-white"
          : "border-border bg-background"
      )}
    >
      {selected ? <CheckIcon className="size-3" /> : null}
    </span>
  )
}
