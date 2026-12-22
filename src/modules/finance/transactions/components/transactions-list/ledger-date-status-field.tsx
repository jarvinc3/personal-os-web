"use client"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import type { FinanceLedgerEntryStatus } from "@/src/modules/finance/shared/types/entities.types"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import { Switch } from "@/src/shared/components/ui/switch"

type LedgerDateStatusFieldProps = {
  date: {
    value: string
    error?: string
    disabled?: boolean
    onChange: (value: string) => void
  }
  status: {
    value: FinanceLedgerEntryStatus
    label: string
    switchId: string
    disabled?: boolean
    onChange: (value: FinanceLedgerEntryStatus) => void
  }
}

/**
 * Date and completion switch shared by the movement and transfer forms. Each
 * form keeps its own controllers; only the markup is shared.
 */
export function LedgerDateStatusField({
  date,
  status,
}: LedgerDateStatusFieldProps) {
  return (
    <FinanceDateField
      label="Fecha y hora"
      value={date.value}
      onChange={date.onChange}
      error={date.error}
      withTime
      disabled={date.disabled}
      stackAsideOnMobile
      aside={
        <Field
          orientation="horizontal"
          className="h-11 w-full justify-between gap-2 rounded-xl border border-border bg-card px-3 sm:w-auto sm:shrink-0 sm:justify-start"
        >
          <FieldLabel htmlFor={status.switchId} className="text-sm font-medium">
            {status.label}
          </FieldLabel>
          <Switch
            id={status.switchId}
            checked={status.value === "CONFIRMED"}
            onCheckedChange={(checked) =>
              status.onChange(checked ? "CONFIRMED" : "PENDING")
            }
            disabled={status.disabled}
          />
        </Field>
      }
    />
  )
}
