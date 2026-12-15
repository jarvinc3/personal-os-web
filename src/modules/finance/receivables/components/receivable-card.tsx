"use client"

import type { ReactNode } from "react"

import {
  receivableCardModel,
  sharedReceivableCardModel,
} from "@/src/modules/finance/receivables/lib/receivable-card-model"
import type { PublicReceivableShareItem } from "@/src/modules/finance/receivables/lib/public-receivable-share"
import { Money } from "@/src/modules/finance/shared/components/money"
import { PlanningCaption } from "@/src/modules/finance/shared/components/planning-progress/planning-caption"
import { PlanningProgressCard } from "@/src/modules/finance/shared/components/planning-progress-card"
import type { PlanningProgressVariant } from "@/src/modules/finance/shared/components/planning-progress-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import { HandshakeIcon } from "lucide-react"

function receivableRemainingCaption(
  remaining: number | null,
  money: FinanceMoneyDisplay
): ReactNode {
  if (remaining === null) {
    return undefined
  }
  if (remaining <= 0) {
    return "Cobro completo"
  }
  return (
    <>
      Resta <Money value={remaining} display={money} />
    </>
  )
}

export type ReceivableCardSource =
  | { kind: "receivable"; receivable: FinanceReceivable }
  | { kind: "shared"; item: PublicReceivableShareItem }

type ReceivableCardProps = {
  source: ReceivableCardSource
  display: FinanceMoneyDisplay
  variant?: PlanningProgressVariant
  href?: string
  onPress?: () => void
  /** Present only while the list is picking cobros; adds the round check. */
  selection?: { selected: boolean; dimmed?: boolean }
  selected?: boolean
  disabled?: boolean
  onLongPress?: () => void
}

export function ReceivableCard({
  source,
  display,
  variant,
  href,
  onPress,
  selection,
  selected = false,
  disabled = false,
  onLongPress,
}: ReceivableCardProps) {
  const model =
    source.kind === "receivable"
      ? receivableCardModel(source.receivable, display)
      : sharedReceivableCardModel(source.item, display)
  const currency =
    source.kind === "receivable"
      ? source.receivable.currency
      : source.item.currency
  const money = { ...display, currency }
  const caption = model.fallbackCaption ? (
    model.fallbackCaption
  ) : (
    <PlanningCaption
      parts={[
        receivableRemainingCaption(model.remaining, money),
        model.dueDateCaption,
      ]}
    />
  )

  return (
    <PlanningProgressCard
      title={model.title}
      description={model.description}
      icon={HandshakeIcon}
      tone={model.tone}
      badge={model.badge}
      progress={model.progress}
      currentHint="Cobrado"
      currentLabel={<Money value={model.currentAmount} display={money} />}
      targetHint="Total"
      targetLabel={<Money value={model.targetAmount} display={money} />}
      caption={caption}
      href={href}
      onPress={onPress}
      selection={selection ?? (selected ? { selected } : undefined)}
      selected={selected}
      disabled={disabled}
      onLongPress={onLongPress}
      variant={variant}
    />
  )
}
