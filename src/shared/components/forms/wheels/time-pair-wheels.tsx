import { useMemo } from "react"

import { cn } from "@/src/shared/lib/utils"
import {
  hm12To24,
  hm24To12Parts,
  HOUR12_OPTIONS,
  minuteOptionsForStep,
  PERIOD_OPTIONS,
  type MinuteStep,
  type Period,
} from "@/src/shared/types/wheels.types"

import { WheelColumn, WheelPicker, WheelPickerWrapper } from "./wheel-picker"

interface TimePairWheelsProps {
  label?: string
  value: string
  onChange: (next: string) => void
  disabled?: boolean
  /** Minute options: every minute (`1`), every 5, or every 10. Default `1` (00–59). */
  minuteStep?: MinuteStep
}

export function TimePairWheels({
  label,
  value,
  onChange,
  disabled = false,
  minuteStep = 1,
}: TimePairWheelsProps) {
  const parsed = hm24To12Parts(value || "08:00", minuteStep)
  const minuteOptions = useMemo(
    () => minuteOptionsForStep(minuteStep),
    [minuteStep]
  )

  const commit = (next: { h12?: string; minute?: string; period?: Period }) => {
    if (disabled) {
      return
    }
    onChange(
      hm12To24(
        next.h12 ?? parsed.h12,
        next.minute ?? parsed.minute,
        next.period ?? parsed.period
      )
    )
  }

  return (
    <div
      className={cn("space-y-2", disabled && "pointer-events-none opacity-50")}
    >
      {label && (
        <span className="text-sm font-medium text-muted-foreground">
          {label}
        </span>
      )}
      <WheelPickerWrapper className="flex w-full flex-wrap items-center justify-center gap-2 sm:flex-nowrap">
        <WheelColumn label="Hora">
          <WheelPicker
            value={parsed.h12}
            onValueChange={(h: string) => commit({ h12: h })}
            options={HOUR12_OPTIONS}
            infinite
            visibleCount={20}
          />
        </WheelColumn>
        <span className="flex items-center text-xl font-medium text-muted-foreground">
          :
        </span>
        <WheelColumn label="Minuto">
          <WheelPicker
            value={parsed.minute}
            onValueChange={(m: string) => commit({ minute: m })}
            options={minuteOptions}
            infinite
            visibleCount={20}
          />
        </WheelColumn>
        <WheelColumn label="Periodo">
          <WheelPicker
            value={parsed.period}
            onValueChange={(p: Period) => commit({ period: p })}
            options={PERIOD_OPTIONS}
            visibleCount={8}
          />
        </WheelColumn>
      </WheelPickerWrapper>
    </div>
  )
}
