"use client"

import type { FinanceSubscriptionStatus } from "@/src/modules/finance/shared/types/entities.types"
import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import { buildSubscriptionDetailOptions } from "@/src/modules/finance/subscriptions/components/detail/subscription-detail-options"

type SubscriptionDetailOptionActions = Parameters<
  typeof buildSubscriptionDetailOptions
>[0]["actions"]

type SubscriptionDetailOptionsProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  name: string
  status: FinanceSubscriptionStatus
  busy: boolean
  actions: SubscriptionDetailOptionActions
}

export function SubscriptionDetailOptions({
  open,
  onOpenChange,
  name,
  status,
  busy,
  actions,
}: SubscriptionDetailOptionsProps) {
  return (
    <RecordOptionsSheet
      open={open}
      onOpenChange={onOpenChange}
      description={name}
      options={buildSubscriptionDetailOptions({ status, busy, actions })}
    />
  )
}
