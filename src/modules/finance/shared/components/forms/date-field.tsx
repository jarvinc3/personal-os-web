"use client"

import { useState, type ReactNode } from "react"

import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import {
  DATE_STEP,
  DateFieldFooter,
  TIME_STEP,
  type DateStep,
} from "@/src/modules/finance/shared/components/forms/date-field-footer"
import {
  formatCalendarDate,
  nowDateTimeInput,
  todayDateInput,
} from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import {
  DateWheels,
  TimePairWheels,
} from "@/src/shared/components/forms/wheel-picker"
import { WheelField } from "@/src/shared/components/forms/wheel-field"
import {
  formatDayMonthYear,
  formatShortClockTime,
} from "@/src/shared/lib/format/date-format"
import { cn } from "@/src/shared/lib/utils"
import { CalendarIcon } from "lucide-react"
import { parseDate } from "@/src/shared/types/wheels.types"

type FinanceDateFieldProps = {
  label?: string
  value: string
  onChange: (next: string) => void
  error?: string
  optional?: boolean
  disabled?: boolean
  minYear?: number
  maxYear?: number
  /** Fecha mínima elegible (`YYYY-MM-DD`); un valor anterior se ajusta a esta. */
  minDate?: string
  /** Control que comparte la fila del disparador. El panel abierto sigue a ancho completo. */
  aside?: ReactNode
  /** En móvil el aside se apila debajo del disparador; desde sm comparten fila. */
  stackAsideOnMobile?: boolean
  /** El valor pasa a ser `YYYY-MM-DDTHH:mm` y el panel añade la hora. */
  withTime?: boolean
}

export function formatFinanceDateLabel(value: string, locale: string): string {
  const parsed = parseDate(value)
  if (!parsed) {
    return "Elegir fecha"
  }
  const date = new Date(
    Number(parsed.year),
    Number(parsed.month) - 1,
    Number(parsed.day)
  )
  if (Number.isNaN(date.getTime())) {
    return "Elegir fecha"
  }
  return formatDayMonthYear(date, locale)
}

export function FinanceDateField({
  label,
  value,
  onChange,
  error,
  optional = false,
  disabled = false,
  minYear,
  maxYear,
  minDate,
  aside,
  stackAsideOnMobile = false,
  withTime = false,
}: FinanceDateFieldProps) {
  const formatLocale = useFormatLocale()
  const dateValue = value.slice(0, 10)
  const timeValue = value.slice(11, 16)
  const hasDate = Boolean(parseDate(dateValue))
  const hasTime = /^\d{2}:\d{2}$/.test(timeValue)
  const hasValue = hasDate && (!withTime || hasTime)
  const [step, setStep] = useState<DateStep>(DATE_STEP)
  const valueLabel = hasValue
    ? withTime
      ? `${formatCalendarDate(value, formatLocale)}, ${formatShortClockTime(timeValue, formatLocale)}`
      : formatFinanceDateLabel(value, formatLocale)
    : optional
      ? "Sin fecha"
      : "Elegir fecha"

  function changeDate(next: string) {
    const date = minDate && next < minDate ? minDate : next
    if (!withTime) {
      onChange(date)
      return
    }
    onChange(`${date}T${hasTime ? timeValue : "00:00"}`)
  }

  function changeTime(next: string) {
    onChange(`${hasDate ? dateValue : todayDateInput()}T${next}`)
  }

  return (
    <WheelField
      label={label}
      valueLabel={valueLabel}
      icon={CalendarIcon}
      error={error}
      disabled={disabled}
      defaultOpen={!hasValue && !optional}
      aside={aside}
      stackAsideOnMobile={stackAsideOnMobile}
      footer={(close) => (
        <DateFieldFooter
          withTime={withTime}
          step={step}
          disabled={disabled}
          hasValue={hasValue}
          optional={optional}
          onToday={() => {
            if (withTime) {
              onChange(nowDateTimeInput())
              setStep(TIME_STEP)
              return
            }
            changeDate(todayDateInput())
            close()
          }}
          onClear={() => {
            onChange("")
            close()
          }}
          onContinue={() => setStep(TIME_STEP)}
          onBack={() => setStep(DATE_STEP)}
          close={close}
        />
      )}
    >
      {withTime ? (
        <div
          key={step}
          className={cn(
            "w-full animate-in duration-200 fade-in-0",
            step === DATE_STEP
              ? "slide-in-from-left-2"
              : "slide-in-from-right-2"
          )}
        >
          {step === DATE_STEP ? (
            <DateWheels
              value={hasDate ? dateValue : todayDateInput()}
              onChange={changeDate}
              disabled={disabled}
              minYear={minYear}
              maxYear={maxYear}
            />
          ) : (
            <TimePairWheels
              label="Hora"
              value={hasTime ? timeValue : "00:00"}
              onChange={changeTime}
              disabled={disabled}
            />
          )}
        </div>
      ) : (
        <DateWheels
          value={hasDate ? dateValue : todayDateInput()}
          onChange={changeDate}
          disabled={disabled}
          minYear={minYear}
          maxYear={maxYear}
        />
      )}
    </WheelField>
  )
}
