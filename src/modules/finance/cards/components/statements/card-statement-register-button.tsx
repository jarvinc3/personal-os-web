"use client"

import { CalendarPlusIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"

type CardStatementRegisterButtonProps = {
  label: string
  onClick: () => void
}

export function CardStatementRegisterButton({
  label,
  onClick,
}: CardStatementRegisterButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      onClick={onClick}
    >
      <CalendarPlusIcon className="size-4 shrink-0" />
      {label}
    </Button>
  )
}
