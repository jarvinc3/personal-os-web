"use client"

import { XIcon } from "lucide-react"

import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import { DrawerFooter } from "@/src/shared/components/ui/drawer"

type PickerCancelFooterProps = {
  onCancel: () => void
}

export function PickerCancelFooter({ onCancel }: PickerCancelFooterProps) {
  return (
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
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
