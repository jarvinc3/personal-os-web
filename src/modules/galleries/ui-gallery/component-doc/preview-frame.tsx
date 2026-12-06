"use client"

import type { ReactNode } from "react"

export function PreviewFrame({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="flex min-w-0 flex-col gap-3">{children}</div>
    </div>
  )
}
