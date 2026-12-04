"use client"

import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import { buildInstitutionOptions } from "@/src/modules/finance/institutions/components/institution-options"

type InstitutionOptionActions = Parameters<
  typeof buildInstitutionOptions
>[0]["actions"]

type InstitutionDetailOptionsProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  name: string
  isCash: boolean
  busy: boolean
  actions: InstitutionOptionActions
}

/** Options sheet of the institution detail. */
export function InstitutionDetailOptions({
  open,
  onOpenChange,
  name,
  isCash,
  busy,
  actions,
}: InstitutionDetailOptionsProps) {
  return (
    <RecordOptionsSheet
      open={open}
      onOpenChange={onOpenChange}
      description={name}
      options={buildInstitutionOptions({ isCash, busy, actions })}
    />
  )
}
