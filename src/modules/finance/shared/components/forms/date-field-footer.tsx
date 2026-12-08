"use client"

import {
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XIcon,
} from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

export const DATE_STEP = "date"
export const TIME_STEP = "time"

export type DateStep = typeof DATE_STEP | typeof TIME_STEP

type DateFieldFooterProps = {
  withTime: boolean
  step: DateStep
  disabled: boolean
  hasValue: boolean
  optional: boolean
  onToday: () => void
  onClear: () => void
  onContinue: () => void
  onBack: () => void
  close: () => void
}

export function DateFieldFooter({
  withTime,
  step,
  disabled,
  hasValue,
  optional,
  onToday,
  onClear,
  onContinue,
  onBack,
  close,
}: DateFieldFooterProps) {
  if (withTime) {
    return (
      <div className="mt-3 flex w-full items-center gap-2">
        {step === DATE_STEP ? (
          <>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className={PRESSABLE_CLASS}
              disabled={disabled}
              onClick={onToday}
            >
              <CalendarIcon className="size-4 shrink-0" />
              Hoy
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className={cn("ml-auto", PRESSABLE_CLASS)}
              disabled={disabled}
              onClick={onContinue}
            >
              Continuar
              <ChevronRightIcon className="size-4 shrink-0" />
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className={PRESSABLE_CLASS}
              disabled={disabled}
              onClick={onBack}
            >
              <ChevronLeftIcon className="size-4 shrink-0" />
              Volver
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className={cn("ml-auto", PRESSABLE_CLASS)}
              disabled={disabled || !hasValue}
              onClick={close}
            >
              <CheckIcon className="size-4 shrink-0" />
              Listo
            </Button>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="mt-3 flex w-full items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        className={PRESSABLE_CLASS}
        disabled={disabled}
        onClick={onToday}
      >
        <CalendarIcon className="size-4 shrink-0" />
        Hoy
      </Button>
      {optional ? (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={PRESSABLE_CLASS}
          disabled={disabled}
          onClick={onClear}
        >
          <XIcon className="size-4 shrink-0" />
          Sin fecha
        </Button>
      ) : null}
      <Button
        type="button"
        size="sm"
        variant="outline"
        className={cn("ml-auto", PRESSABLE_CLASS)}
        disabled={disabled || !hasValue}
        onClick={close}
      >
        <CheckIcon className="size-4 shrink-0" />
        Listo
      </Button>
    </div>
  )
}
