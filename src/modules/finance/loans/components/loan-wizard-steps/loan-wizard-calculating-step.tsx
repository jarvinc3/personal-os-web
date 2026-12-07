"use client"

import { CheckIcon } from "lucide-react"

const CALCULATING_STEPS = [
  "Cuota mensual",
  "Cuotas pagadas",
  "Saldo pendiente",
  "Calendario",
]

export function LoanWizardCalculatingStep() {
  return (
    <div className="flex flex-col items-center gap-6 py-12">
      <div className="flex size-24 items-center justify-center rounded-full border-4 border-muted border-t-primary motion-safe:animate-spin" />
      <p className="text-lg font-medium">Calculando...</p>
      <ul className="flex flex-col gap-2">
        {CALCULATING_STEPS.map((item) => (
          <li
            key={item}
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <CheckIcon className="size-4 text-primary" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
