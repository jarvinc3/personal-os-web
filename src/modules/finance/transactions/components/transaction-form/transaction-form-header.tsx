"use client"

import { ArrowDownCircleIcon, ArrowUpCircleIcon, LockIcon } from "lucide-react"
import { Controller, type Control } from "react-hook-form"

import type { TransactionFormValues } from "@/src/modules/finance/transactions/lib/transaction/transaction-form"
import type { MovementType } from "@/src/modules/finance/transactions/lib/transaction/transaction-form-values"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"

const TYPE_OPTIONS = [
  { value: "DEBIT" as const, label: "Gasto", icon: ArrowDownCircleIcon },
  { value: "CREDIT" as const, label: "Ingreso", icon: ArrowUpCircleIcon },
]

export function TransactionFormHeader({
  control,
  locked,
  readOnly,
  onTypeChange,
  onClearIncompatibleCategory,
}: {
  control: Control<TransactionFormValues>
  locked: boolean
  readOnly: boolean
  onTypeChange: ((type: MovementType) => void) | undefined
  onClearIncompatibleCategory: (type: MovementType) => void
}) {
  return (
    <>
      {locked ? (
        <p className="flex items-start gap-2 rounded-xl border border-border bg-muted px-3 py-2 text-sm text-muted-foreground">
          <LockIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
          {readOnly
            ? "Este movimiento ya no se puede editar."
            : "Este movimiento está completado. Solo puedes cambiar categoría, comercio, descripción y notas."}
        </p>
      ) : null}

      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <ToggleGroup
            value={[field.value]}
            onValueChange={(next) => {
              if (next.length === 0) {
                return
              }
              const nextType = next[0]
              field.onChange(nextType)
              onTypeChange?.(nextType)
              onClearIncompatibleCategory(nextType)
            }}
            variant="outline"
            size="lg"
            disabled={locked}
            className="w-full"
          >
            {TYPE_OPTIONS.map((option) => {
              const OptionIcon = option.icon
              return (
                <ToggleGroupItem
                  key={option.value}
                  value={option.value}
                  className="h-11 flex-1 rounded-full text-base"
                >
                  <OptionIcon />
                  {option.label}
                </ToggleGroupItem>
              )
            })}
          </ToggleGroup>
        )}
      />
    </>
  )
}
