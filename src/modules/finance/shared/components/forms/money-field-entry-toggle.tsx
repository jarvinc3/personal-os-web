"use client"

import { CalculatorIcon, KeyboardIcon } from "lucide-react"

import { InputGroupButton } from "@/src/shared/components/ui/input-group"

type MoneyFieldEntryToggleProps = {
  isCalculator: boolean
  disabled?: boolean
  size: "icon-xs" | "icon-sm"
  onToggle: () => void
}

export function MoneyFieldEntryToggle({
  isCalculator,
  disabled,
  size,
  onToggle,
}: MoneyFieldEntryToggleProps) {
  return (
    <InputGroupButton
      size={size}
      disabled={disabled}
      aria-pressed={isCalculator}
      aria-label={isCalculator ? "Usar teclado" : "Abrir calculadora"}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onToggle}
    >
      {isCalculator ? <CalculatorIcon /> : <KeyboardIcon />}
    </InputGroupButton>
  )
}
