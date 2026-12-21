"use client"

import { ChevronLeftIcon, XIcon } from "lucide-react"

import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import { DrawerFooter } from "@/src/shared/components/ui/drawer"

type PickerCancelFooterProps = {
  onCancel: () => void
  /** Vuelve al paso anterior del picker sin cerrar el drawer. */
  onBack?: () => void
  backLabel?: string
}

export function PickerCancelFooter({
  onCancel,
  onBack,
  backLabel = "Atrás",
}: PickerCancelFooterProps) {
  return (
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
      {onBack ? (
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onBack}
        >
          <ChevronLeftIcon className="size-4 shrink-0" aria-hidden="true" />
          {backLabel}
        </Button>
      ) : null}
      <Button
        type="button"
        variant="outline"
        className="flex-1"
        onClick={onCancel}
      >
        <XIcon className="size-4 shrink-0" aria-hidden="true" />
        Cancelar
      </Button>
    </DrawerFooter>
  )
}
