"use client"

import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import { buildAccountDetailOptions } from "@/src/modules/finance/accounts/components/account-detail-options"

type AccountDetailOptionActions = Parameters<
  typeof buildAccountDetailOptions
>[0]["actions"]

type AccountDetailOptionsProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  name: string
  busy: boolean
  actions: AccountDetailOptionActions
}

/** Options sheet of the account detail. */
export function AccountDetailOptions({
  open,
  onOpenChange,
  name,
  busy,
  actions,
}: AccountDetailOptionsProps) {
  return (
    <RecordOptionsSheet
      open={open}
      onOpenChange={onOpenChange}
      description={name}
      options={buildAccountDetailOptions({ busy, actions })}
    />
  )
}
