import { useMemo } from "react"

import { cn } from "@/src/shared/lib/utils"
import {
  daysInMonth,
  MONTH_OPTIONS,
  parseDate,
} from "@/src/shared/types/wheels.types"

import { WheelColumn, WheelPicker, WheelPickerWrapper } from "./wheel-picker"

interface DateWheelsProps {
  label?: string
  value: string
  onChange: (next: string) => void
  minYear?: number
  maxYear?: number
  disabled?: boolean
}

export function DateWheels({
  label,
  value,
  onChange,
  minYear = new Date().getFullYear() - 2,
  maxYear = new Date().getFullYear() + 5,
  disabled = false,
}: DateWheelsProps) {
  const fallback = useMemo(() => {
    const now = new Date()
    return {
      year: String(now.getFullYear()),
      month: String(now.getMonth() + 1).padStart(2, "0"),
      day: String(now.getDate()).padStart(2, "0"),
    }
  }, [])

  const parts = parseDate(value) ?? fallback

  const yearOptions = useMemo(
    () =>
      Array.from({ length: maxYear - minYear + 1 }, (_, index) => {
        const year = String(minYear + index)
        return { value: year, label: year }
      }),
    [maxYear, minYear]
  )

  const dayOptions = useMemo(() => {
    const totalDays = daysInMonth(Number(parts.year), Number(parts.month))
    return Array.from({ length: totalDays }, (_, index) => {
      const day = String(index + 1).padStart(2, "0")
      return { value: day, label: day }
    })
  }, [parts.month, parts.year])

  const commit = (next: Partial<typeof parts>) => {
    if (disabled) {
      return
    }
    const merged = { ...parts, ...next }
    const maxDay = daysInMonth(Number(merged.year), Number(merged.month))
    const safeDay = Math.min(Number(merged.day), maxDay)
    const normalized = {
      ...merged,
      day: String(safeDay).padStart(2, "0"),
    }
    onChange(`${normalized.year}-${normalized.month}-${normalized.day}`)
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
        <WheelColumn label="Día">
          <WheelPicker
            value={parts.day}
            onValueChange={(day: string) => commit({ day })}
            options={dayOptions}
            visibleCount={20}
          />
        </WheelColumn>
        <WheelColumn label="Mes">
          <WheelPicker
            value={parts.month}
            onValueChange={(month: string) => commit({ month })}
            options={MONTH_OPTIONS}
            visibleCount={20}
          />
        </WheelColumn>
        <WheelColumn label="Año">
          <WheelPicker
            value={parts.year}
            onValueChange={(year: string) => commit({ year })}
            options={yearOptions}
            visibleCount={20}
          />
        </WheelColumn>
      </WheelPickerWrapper>
    </div>
  )
}
