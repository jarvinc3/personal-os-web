import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"
import { CalendarDays } from "lucide-react"

import type {
  GmailConnectPeriod,
  GmailPeriodOption,
} from "./use-gmail-connect-form"

type GmailConnectPeriodFieldProps = {
  reconnect: boolean
  choice: GmailConnectPeriod
  currentStart: string | null
  options: GmailPeriodOption[]
  pending: boolean
  onChange: (choice: GmailConnectPeriod) => void
}

export function GmailConnectPeriodField({
  reconnect,
  choice,
  currentStart,
  options,
  pending,
  onChange,
}: GmailConnectPeriodFieldProps) {
  return (
    <SummarySection title="Período de importación" icon={CalendarDays}>
      <ToggleGroup
        value={[choice]}
        onValueChange={(next) => {
          if (next.length > 0) {
            onChange(next[0])
          }
        }}
        variant="outline"
        size="sm"
        orientation="vertical"
        aria-label="Período de importación"
        disabled={pending}
        className="w-full flex-col items-stretch"
      >
        {options.map((option) => {
          const OptionIcon = option.icon
          return (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="h-11 w-full flex-none justify-start rounded-full text-base"
            >
              <OptionIcon />
              {option.label}
            </ToggleGroupItem>
          )
        })}
      </ToggleGroup>
      {reconnect && currentStart ? (
        <p className="px-1 text-sm text-muted-foreground">
          Hoy importas desde el {currentStart}. Un período nuevo mueve el inicio
          hacia adelante; el correo ya importado no se borra.
        </p>
      ) : null}
    </SummarySection>
  )
}
