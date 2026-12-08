"use client"

import {
  ArrowDownLeftIcon,
  ArrowLeftRightIcon,
  ArrowUpRightIcon,
  ScaleIcon,
} from "lucide-react"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { cn } from "@/src/shared/lib/utils"

/** Marca del movimiento cuando no tiene logo de comercio ni emoji de categoría. */
export function MovementTypeMark({
  type,
  isTransfer,
  sign,
  size = 24,
}: {
  type: FinanceTransaction["type"]
  isTransfer: boolean
  sign: "+" | "−" | null
  size?: number
}) {
  const iconClassName = size > 22 ? "size-5" : "size-4"
  if (isTransfer) {
    return (
      <ArrowLeftRightIcon
        className={cn(iconClassName, "text-info")}
        aria-hidden
      />
    )
  }
  if (type === "DEBIT") {
    return (
      <ArrowDownLeftIcon
        className={cn(iconClassName, "text-destructive")}
        aria-hidden
      />
    )
  }
  if (type === "CREDIT") {
    return (
      <ArrowUpRightIcon
        className={cn(iconClassName, "text-success")}
        aria-hidden
      />
    )
  }
  if (type === "ADJUSTMENT") {
    return (
      <ScaleIcon
        className={cn(
          iconClassName,
          sign === "−" ? "text-destructive" : "text-success"
        )}
        aria-hidden
      />
    )
  }
  return null
}
