import { useMemo } from "react"

import { cn } from "@/src/shared/lib/utils"
import {
  durationMinutesToHm,
  hmToDurationMinutes,
  HOUR_DURATION_OPTIONS,
  minuteOptionsForStep,
  snapMinute,
  type MinuteStep,
} from "@/src/shared/types/wheels.types"

import { WheelColumn, WheelPicker, WheelPickerWrapper } from "./wheel-picker"

interface DurationWheelsProps {
  label?: string
  value: string
  onChange: (next: string) => void
  disabled?: boolean
  minuteStep?: MinuteStep
}

/** Hours + minutes of duration (`HH:mm`), without a. m./p. m. Hours 00–24. */
export function DurationWheels({
  label,
  value,
  onChange,
  disabled = false,
  minuteStep = 1,
}: DurationWheelsProps) {
  const totalMinutes = hmToDurationMinutes(value || "00:00")
  const hm = durationMinutesToHm(totalMinutes)
  const [hour, rawMinute = "00"] = hm.split(":")
  const minute = snapMinute(rawMinute, minuteStep)
  const minuteOptions = useMemo(
    () => minuteOptionsForStep(minuteStep),
    [minuteStep]
  )

  const commit = (next: { hour?: string; minute?: string }) => {
    if (disabled) {
      return
    }
    const nextHour = next.hour ?? hour
    const nextMinute = Number(nextHour) >= 24 ? "00" : (next.minute ?? minute)
    onChange(`${nextHour}:${nextMinute}`)
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        disabled && "pointer-events-none opacity-50"
      )}
    >
      {label && (
        <span className="text-sm font-medium text-muted-foreground">
          {label}
        </span>
      )}
      <WheelPickerWrapper className="flex w-full flex-wrap items-center justify-center gap-2 sm:flex-nowrap">
        <WheelColumn label="Horas">
          <WheelPicker
            value={hour}
            onValueChange={(nextHour: string) => commit({ hour: nextHour })}
            options={HOUR_DURATION_OPTIONS}
            infinite
            visibleCount={20}
          />
        </WheelColumn>
        <span className="flex items-center text-xl font-medium text-muted-foreground">
          :
        </span>
        <WheelColumn label="Minutos">
          <WheelPicker
            value={minute}
            onValueChange={(nextMinute: string) =>
              commit({ minute: nextMinute })
            }
            options={minuteOptions}
            infinite
            visibleCount={20}
          />
        </WheelColumn>
      </WheelPickerWrapper>
    </div>
  )
}
