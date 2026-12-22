"use client"

import type { ReactNode } from "react"

import { cn } from "@/src/shared/lib/utils"

type DetailFieldProps = {
  label: string
  children: ReactNode
  className?: string
}

/** Campo del detalle: etiqueta pequeña arriba y el valor debajo. */
export function DetailField({ label, children, className }: DetailFieldProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="min-w-0 text-sm text-foreground">{children}</div>
    </div>
  )
}
