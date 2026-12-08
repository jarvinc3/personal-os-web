"use client"

import { KeepAwakeDurationPicker } from "@/src/modules/keep-awake/components/keep-awake-duration-picker"
import type { TimerMode } from "@/src/modules/keep-awake/lib/prefs"
import { Button } from "@/src/shared/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/shared/components/ui/popover"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { ChevronDown, Timer } from "lucide-react"
import { useState } from "react"

function formatDurationLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const leftover = minutes % 60
  if (hours === 0) {
    return `${leftover} min`
  }
  if (leftover === 0) {
    return `${hours} h`
  }
  return `${hours} h ${leftover} min`
}

type KeepAwakeDurationControlsProps = {
  timerMode: TimerMode
  durationMinutes: number
  canEditMode: boolean
  onChange: (next: { timerMode: TimerMode; durationMinutes: number }) => void
}

export function KeepAwakeDurationControls({
  timerMode,
  durationMinutes,
  canEditMode,
  onChange,
}: KeepAwakeDurationControlsProps) {
  const [open, setOpen] = useState(false)
  const [draftMinutes, setDraftMinutes] = useState(durationMinutes)
  const countdown = timerMode === "countdown"
  const triggerLabel = countdown
    ? formatDurationLabel(durationMinutes)
    : "Temporizador"

  function syncDraftFromPrefs() {
    setDraftMinutes(durationMinutes)
  }

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen && !canEditMode) {
      return
    }
    if (nextOpen) {
      syncDraftFromPrefs()
    }
    setOpen(nextOpen)
  }

  function handleAccept() {
    onChange({ timerMode: "countdown", durationMinutes: draftMinutes })
    setOpen(false)
  }

  function handleCancel() {
    syncDraftFromPrefs()
    setOpen(false)
  }

  function handleClear() {
    onChange({ timerMode: "open", durationMinutes })
    setOpen(false)
  }

  return (
    <div className="flex justify-center">
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          disabled={!canEditMode}
          render={
            <Button
              type="button"
              variant={countdown ? "default" : "outline"}
              disabled={!canEditMode}
              aria-haspopup="dialog"
              className={cn("h-8 rounded-2xl px-4", PRESSABLE_CLASS)}
            />
          }
        >
          <Timer data-icon="inline-start" aria-hidden />
          {triggerLabel}
          <ChevronDown data-icon="inline-end" aria-hidden />
        </PopoverTrigger>
        <PopoverContent
          align="center"
          side="bottom"
          className="w-[min(22rem,calc(100vw-2rem))]"
        >
          <KeepAwakeDurationPicker
            draftMinutes={draftMinutes}
            draftLabel={formatDurationLabel(draftMinutes)}
            onChangeDraft={setDraftMinutes}
            onAccept={handleAccept}
            onCancel={handleCancel}
            onClear={handleClear}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
