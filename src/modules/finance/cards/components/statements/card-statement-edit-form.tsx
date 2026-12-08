"use client"

import {
  CalendarIcon,
  CoinsIcon,
  SaveIcon,
  WalletIcon,
  XIcon,
} from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type CardStatementEditFormProps = {
  values: {
    minimumPayment: string
    closingBalance: string
    dueDate: string
    onMinimumPaymentChange: (amount: string) => void
    onClosingBalanceChange: (amount: string) => void
    onDueDateChange: (date: string) => void
  }
  actions: {
    isSaving: boolean
    onSave: () => void
    onCancel: () => void
  }
}

export function CardStatementEditForm({
  values,
  actions,
}: CardStatementEditFormProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3">
      <Field className="gap-0.5">
        <FieldLabel
          htmlFor="statement-minimum"
          className="pl-2 text-sm text-muted-foreground"
        >
          Mínimo
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <CoinsIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            id="statement-minimum"
            value={values.minimumPayment}
            onChange={(event) =>
              values.onMinimumPaymentChange(event.target.value)
            }
          />
        </InputGroup>
      </Field>
      <Field className="gap-0.5">
        <FieldLabel
          htmlFor="statement-closing-balance"
          className="pl-2 text-sm text-muted-foreground"
        >
          Balance al corte
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <WalletIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            id="statement-closing-balance"
            value={values.closingBalance}
            onChange={(event) =>
              values.onClosingBalanceChange(event.target.value)
            }
          />
        </InputGroup>
      </Field>
      <Field className="gap-0.5">
        <FieldLabel
          htmlFor="statement-due-date"
          className="pl-2 text-sm text-muted-foreground"
        >
          Vence (AAAA-MM-DD)
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <CalendarIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            id="statement-due-date"
            value={values.dueDate}
            onChange={(event) => values.onDueDateChange(event.target.value)}
          />
        </InputGroup>
      </Field>
      <div className="flex gap-2">
        <Button
          type="button"
          className="flex-1"
          disabled={actions.isSaving}
          onClick={actions.onSave}
        >
          <SaveIcon className="size-4 shrink-0" />
          Guardar
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={actions.onCancel}
        >
          <XIcon className="size-4 shrink-0" />
          Cancelar
        </Button>
      </div>
    </div>
  )
}
