"use client"

import {
  Field,
  FieldContent,
  FieldLabel,
  FieldMedia,
  activeRowStyle,
} from "@/src/shared/components/ui/field"
import { Switch } from "@/src/shared/components/ui/switch"
import { getModule } from "@/src/shared/constants/module-registry"
import type { LucideIcon } from "lucide-react"

const MODULE_ACCENT = getModule("finance").accent

type FormatSwitchRowProps = {
  name: string
  label: string
  icon: LucideIcon
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

/** Fila con interruptor para un ajuste de formato de las cantidades. */
export function FormatSwitchRow({
  name,
  label,
  icon: Icon,
  checked,
  onCheckedChange,
}: FormatSwitchRowProps) {
  return (
    <Field
      variant="card"
      orientation="horizontal"
      style={activeRowStyle(MODULE_ACCENT, checked)}
    >
      <FieldMedia icon={Icon} color={MODULE_ACCENT} />
      <FieldContent>
        <FieldLabel htmlFor={name}>{label}</FieldLabel>
      </FieldContent>
      <Switch id={name} checked={checked} onCheckedChange={onCheckedChange} />
    </Field>
  )
}
