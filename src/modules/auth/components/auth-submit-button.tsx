"use client"

import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { ChevronRightIcon } from "lucide-react"

type AuthSubmitButtonProps = {
  label: string
  isBusy: boolean
  isLocked: boolean
  formId?: string
  onClick?: () => void
}

/** Botón principal de las pantallas de acceso: mismo alto, icono y espera. */
export function AuthSubmitButton({
  label,
  isBusy,
  isLocked,
  formId,
  onClick,
}: AuthSubmitButtonProps) {
  return (
    <Button
      type="submit"
      form={formId}
      className="h-12 rounded-full"
      disabled={isLocked}
      aria-busy={isBusy || undefined}
      onClick={onClick}
    >
      {label}
      {isBusy ? (
        <Spinner data-icon="inline-start" />
      ) : (
        <ChevronRightIcon className="size-4 shrink-0" />
      )}
    </Button>
  )
}
