"use client"

import {
  buildCardDetailOptions,
  type CardDetailOptionActions,
} from "@/src/modules/finance/cards/components/card-detail-options"
import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"

type CardDetailOptionsProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  name: string
  isCredit: boolean
  busy: boolean
  actions: CardDetailOptionActions
}

export function CardDetailOptions({
  open,
  onOpenChange,
  name,
  isCredit,
  busy,
  actions,
}: CardDetailOptionsProps) {
  return (
    <RecordOptionsSheet
      open={open}
      onOpenChange={onOpenChange}
      description={name}
      options={buildCardDetailOptions({ isCredit, busy, actions })}
    />
  )
}
