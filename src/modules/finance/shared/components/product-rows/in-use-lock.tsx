"use client"

import { LockIcon } from "lucide-react"

import { cn } from "@/src/shared/lib/utils"

export function InUseLock({ onLightSurface }: { onLightSurface: boolean }) {
  return (
    <span className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      <LockIcon
        className={cn(
          "size-7",
          onLightSurface ? "text-foreground" : "text-white"
        )}
        aria-hidden
      />
      <span className="sr-only">En uso</span>
    </span>
  )
}
