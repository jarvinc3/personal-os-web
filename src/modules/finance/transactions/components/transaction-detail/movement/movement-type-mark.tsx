"use client"

import {
  ArrowDownLeftIcon,
  ArrowLeftRightIcon,
  ArrowUpRightIcon,
  ScaleIcon,
  type LucideIcon,
} from "lucide-react"
import type { ReactNode } from "react"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { IconBadge } from "@/src/shared/components/data-display/icon-badge"
import { cn } from "@/src/shared/lib/utils"

type MovementTypeMarkProps = {
  type: FinanceTransaction["type"]
  isTransfer: boolean
  sign: "+" | "−" | null
  size?: number
  /** `surface` encierra la marca en un círculo con borde del color del tipo. */
  variant?: "plain" | "surface"
  /** Reemplaza el icono dentro del círculo, como el emoji de la categoría. */
  children?: ReactNode
}

type TypeMark = { icon: LucideIcon; className: string; color: string }

const TRANSFER_TONE = { className: "text-info", color: "var(--info)" }
const EXPENSE_TONE = {
  className: "text-destructive",
  color: "var(--destructive)",
}
const INCOME_TONE = { className: "text-success", color: "var(--success)" }

function typeMark({
  type,
  isTransfer,
  sign,
}: Pick<
  MovementTypeMarkProps,
  "type" | "isTransfer" | "sign"
>): TypeMark | null {
  if (isTransfer) {
    return { icon: ArrowLeftRightIcon, ...TRANSFER_TONE }
  }
  if (type === "DEBIT") {
    return { icon: ArrowDownLeftIcon, ...EXPENSE_TONE }
  }
  if (type === "CREDIT") {
    return { icon: ArrowUpRightIcon, ...INCOME_TONE }
  }
  if (type === "ADJUSTMENT") {
    return { icon: ScaleIcon, ...(sign === "−" ? EXPENSE_TONE : INCOME_TONE) }
  }
  return null
}

/** Marca del tipo de movimiento: su icono o, en una fila, su círculo de color. */
export function MovementTypeMark({
  type,
  isTransfer,
  sign,
  size = 24,
  variant = "plain",
  children,
}: MovementTypeMarkProps) {
  const mark = typeMark({ type, isTransfer, sign })
  if (!mark) {
    return children ?? null
  }
  const Icon = mark.icon
  const icon = (
    <Icon
      className={cn(size > 22 ? "size-5" : "size-4", mark.className)}
      aria-hidden
    />
  )
  if (variant === "plain") {
    return icon
  }
  return (
    <IconBadge size={40} color={mark.color} variant="strong">
      {children ?? icon}
    </IconBadge>
  )
}
