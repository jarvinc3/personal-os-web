"use client"

import { buildMerchantDetailOptions } from "@/src/modules/finance/merchants/components/merchant-detail-options"
import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"

type MerchantDetailOptionActions = Parameters<
  typeof buildMerchantDetailOptions
>[0]["actions"]

type MerchantDetailOptionsProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  name: string
  busy: boolean
  actions: MerchantDetailOptionActions
}

export function MerchantDetailOptions({
  open,
  onOpenChange,
  name,
  busy,
  actions,
}: MerchantDetailOptionsProps) {
  return (
    <RecordOptionsSheet
      open={open}
      onOpenChange={onOpenChange}
      description={name}
      options={buildMerchantDetailOptions({ busy, actions })}
    />
  )
}
