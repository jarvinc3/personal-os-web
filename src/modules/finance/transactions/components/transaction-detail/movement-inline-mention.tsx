"use client"

import Link from "next/link"

import { MovementLeading } from "@/src/modules/finance/transactions/components/transaction-detail/movement-leading"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { cn } from "@/src/shared/lib/utils"

type MovementInlineMentionProps = {
  transaction: FinanceTransaction
  icon: string | undefined
  isTransfer: boolean
  sign: "+" | "−" | null
  title: string
  isInactive: boolean
  onPress?: () => void
  href?: string
}

/** Mención en línea del movimiento: icono y nombre, sin fila ni monto. */
export function MovementInlineMention({
  transaction,
  icon,
  isTransfer,
  sign,
  title,
  isInactive,
  onPress,
  href,
}: MovementInlineMentionProps) {
  const mention = (
    <>
      <MovementLeading
        transaction={transaction}
        icon={icon}
        isTransfer={isTransfer}
        sign={sign}
        title={title}
        size={16}
      />
      <span className="min-w-0 truncate text-sm font-medium">{title}</span>
    </>
  )
  const inlineClassName = cn(
    "inline-flex max-w-full min-w-0 items-center gap-1.5 align-middle",
    isInactive && "opacity-50"
  )

  if (onPress) {
    return (
      <button type="button" onClick={onPress} className={inlineClassName}>
        {mention}
      </button>
    )
  }

  if (href) {
    return (
      <Link href={href} className={inlineClassName}>
        {mention}
      </Link>
    )
  }

  return <span className={inlineClassName}>{mention}</span>
}
