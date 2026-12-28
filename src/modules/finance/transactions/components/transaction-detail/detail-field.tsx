"use client"

import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Card } from "@/src/shared/components/ui/card"
import { cn } from "@/src/shared/lib/utils"

type DetailFieldProps = {
  label: string
  children: ReactNode
  className?: string
  /** `boxed` envuelve el campo en una card diferenciada para texto plano. */
  variant?: "plain" | "boxed"
  /** Icono líder del tipo de dato, igual que en el formulario. */
  icon?: LucideIcon
}

/** Campo del detalle: etiqueta pequeña arriba y el valor debajo. */
export function DetailField({
  label,
  children,
  className,
  variant = "plain",
  icon: Icon,
}: DetailFieldProps) {
  const labelNode = (
    <span className="text-xs font-medium text-muted-foreground">{label}</span>
  )
  const valueNode = (
    <div className="min-w-0 text-sm text-foreground">{children}</div>
  )
  const boxedValue = Icon ? (
    <div className="flex min-w-0 items-start gap-3">
      <Icon
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
      {valueNode}
    </div>
  ) : (
    valueNode
  )

  if (variant === "boxed") {
    return (
      <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
        {labelNode}
        <Card className="gap-1.5 rounded-xl border border-border bg-muted/50 p-3">
          {boxedValue}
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
