"use client"

import { GripVerticalIcon } from "lucide-react"
import type { PointerEvent } from "react"

type CategoryDragHandleProps = {
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void
}

export function CategoryDragHandle({ onPointerDown }: CategoryDragHandleProps) {
  return (
    <button
      type="button"
      aria-label="Reordenar"
      className="flex size-8 shrink-0 items-center justify-center text-muted-foreground"
      onPointerDown={(event) => {
        event.stopPropagation()
        onPointerDown(event)
      }}
    >
      <GripVerticalIcon className="size-4" />
    </button>
  )
}
