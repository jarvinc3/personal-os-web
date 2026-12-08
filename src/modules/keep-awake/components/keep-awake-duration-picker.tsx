"use client"

import { COUNTDOWN_PRESETS_MINUTES } from "@/src/modules/keep-awake/lib/prefs"
import { Button } from "@/src/shared/components/ui/button"
import { Field, FieldGroup, FieldTitle } from "@/src/shared/components/ui/field"
import {
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
} from "@/src/shared/components/ui/popover"
import { Separator } from "@/src/shared/components/ui/separator"
import { WheelField } from "@/src/shared/components/forms/wheel-field"
import { DurationWheels } from "@/src/shared/components/forms/wheel-picker"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import {
  durationMinutesToHm,
  hmToDurationMinutes,
} from "@/src/shared/types/wheels.types"
import { CheckIcon, Timer, XIcon } from "lucide-react"

type KeepAwakeDurationPickerProps = {
  draftMinutes: number
  draftLabel: string
  onChangeDraft: (minutes: number) => void
  onAccept: () => void
  onCancel: () => void
  onClear: () => void
}

export function KeepAwakeDurationPicker({
  draftMinutes,
  draftLabel,
  onChangeDraft,
  onAccept,
  onCancel,
  onClear,
}: KeepAwakeDurationPickerProps) {
  return (
    <>
      <PopoverHeader>
        <PopoverTitle>Temporizador</PopoverTitle>
        <PopoverDescription>
          Elige un atajo en minutos o una duración en horas y minutos.
        </PopoverDescription>
      </PopoverHeader>

      <FieldGroup className="gap-3">
        <Field>
          <FieldTitle>Minutos</FieldTitle>
          <div
            className="flex flex-wrap justify-center gap-2"
            role="group"
            aria-label="Duración en minutos"
          >
            {COUNTDOWN_PRESETS_MINUTES.map((minutes) => (
              <Button
                key={minutes}
                type="button"
                size="sm"
                variant={draftMinutes === minutes ? "default" : "outline"}
                className={cn(PRESSABLE_CLASS, "min-w-14 rounded-full")}
                aria-pressed={draftMinutes === minutes}
                onClick={() => onChangeDraft(minutes)}
              >
                {minutes} min
              </Button>
            ))}
          </div>
        </Field>

        <Separator />

        <WheelField
          label="Horas y minutos"
          valueLabel={draftLabel}
          icon={Timer}
        >
          <DurationWheels
            value={durationMinutesToHm(draftMinutes)}
            minuteStep={1}
            onChange={(next) => onChangeDraft(hmToDurationMinutes(next))}
          />
        </WheelField>
      </FieldGroup>

      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={PRESSABLE_CLASS}
          onClick={onClear}
        >
          <XIcon className="size-4 shrink-0" />
          Limpiar
        </Button>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={PRESSABLE_CLASS}
            onClick={onCancel}
          >
            <XIcon className="size-4 shrink-0" />
            Cancelar
          </Button>
          <Button
            type="button"
            size="sm"
            className={PRESSABLE_CLASS}
            onClick={onAccept}
          >
            <CheckIcon className="size-4 shrink-0" />
            Aceptar
          </Button>
        </div>
      </div>
    </>
  )
}
