"use client"

import { LinkIcon, XIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/ui/field"

type TransactionPlanningFieldProps = {
  selectedLabel: string | null
  canOpen: boolean
  reason: string | null
  isSelectionCompatible: boolean
  onOpen: () => void
  onClear: () => void
}

export function TransactionPlanningField({
  selectedLabel,
  canOpen,
  reason,
  isSelectionCompatible,
  onOpen,
  onClear,
}: TransactionPlanningFieldProps) {
  return (
    <Field className="gap-1">
      <FieldLabel className="text-sm text-muted-foreground">
        Planificación
      </FieldLabel>

      {selectedLabel ? (
        <>
          <div className="flex h-11 items-center gap-2 rounded-2xl border border-border bg-card px-2.5">
            <LinkIcon
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {selectedLabel}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Quitar vínculo de planificación"
              onClick={onClear}
            >
              <XIcon className="size-4" aria-hidden="true" />
            </Button>
          </div>
          {isSelectionCompatible ? null : (
            <FieldError>
              El monto ya no es compatible con este vínculo. Ajusta el monto o
              quítalo para guardar.
            </FieldError>
          )}
        </>
      ) : (
        <>
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full justify-start"
            disabled={!canOpen}
            onClick={onOpen}
          >
            <LinkIcon className="size-4 shrink-0" aria-hidden="true" />
            Vincular planificación
          </Button>
          {!canOpen && reason ? (
            <FieldDescription className="pl-2 text-xs">
              {reason}
            </FieldDescription>
          ) : null}
        </>
      )}
    </Field>
  )
}
