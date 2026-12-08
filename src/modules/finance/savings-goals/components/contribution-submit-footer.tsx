"use client"

import { BanknoteIcon, SaveIcon, XIcon } from "lucide-react"

import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import { DrawerFooter } from "@/src/shared/components/ui/drawer"
import { Spinner } from "@/src/shared/components/ui/spinner"

type ContributionSubmitFooterProps = {
  isWithdrawal: boolean
  isSubmitting: boolean
  isBlocked: boolean
  onCancel: () => void
  onSubmit: () => void
}

export function ContributionSubmitFooter({
  isWithdrawal,
  isSubmitting,
  isBlocked,
  onCancel,
  onSubmit,
}: ContributionSubmitFooterProps) {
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
      <Button
        type="button"
        disabled={isSubmitting || isBlocked}
        className="flex-1"
        onClick={onSubmit}
      >
        {isSubmitting ? (
          <Spinner data-icon="inline-start" />
        ) : isWithdrawal ? (
          <BanknoteIcon className="size-4 shrink-0" />
        ) : (
          <SaveIcon className="size-4 shrink-0" />
        )}
        {isWithdrawal ? "Retirar" : "Registrar"}
      </Button>
    </DrawerFooter>
  )
}
