"use client"

import type { ReactNode } from "react"

import { Card } from "@/src/shared/components/ui/card"
import { cn } from "@/src/shared/lib/utils"

type DetailFieldProps = {
  label: string
  children: ReactNode
  className?: string
  /** `boxed` envuelve el campo en una card diferenciada para texto plano. */
  variant?: "plain" | "boxed"
}

/** Campo del detalle: etiqueta pequeña arriba y el valor debajo. */
export function DetailField({
  label,
  children,
  className,
  variant = "plain",
}: DetailFieldProps) {
  const labelNode = (
    <span className="text-xs font-medium text-muted-foreground">{label}</span>
  )
  const valueNode = (
    <div className="min-w-0 text-sm text-foreground">{children}</div>
  )

  if (variant === "boxed") {
    return (
      <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
        {labelNode}
        <Card className="gap-1.5 rounded-xl border border-border bg-muted/50 p-3">
          {valueNode}
        </Card>
      </div>
    )
  }

  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      {labelNode}
      {valueNode}
    </div>
  )
}
