"use client"

import type { KeepAwakePhase } from "@/src/modules/keep-awake/types/wake-lock.types"
import { Button } from "@/src/shared/components/ui/button"
import { formatClockTimeFromDate } from "@/src/shared/lib/format/date-format"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { Bell } from "lucide-react"

const LIVE_DOT_CLASS =
  "bg-success shadow-[0_0_0_6px_color-mix(in_srgb,var(--success)_25%,transparent)] motion-safe:animate-pulse"
const INTERRUPTED_DOT_CLASS =
  "bg-warning shadow-[0_0_0_6px_color-mix(in_srgb,var(--warning)_25%,transparent)] motion-safe:animate-pulse"
const PAUSED_DOT_CLASS =
  "bg-warning shadow-[0_0_0_6px_color-mix(in_srgb,var(--warning)_25%,transparent)]"
const IDLE_DOT_CLASS = "bg-muted-foreground/40"

function statusDotClass(phase: KeepAwakePhase): string {
  if (phase === "active" || phase === "pausing") {
    return LIVE_DOT_CLASS
  }
  if (phase === "interrupted") {
    return INTERRUPTED_DOT_CLASS
  }
  if (phase === "paused") {
    return PAUSED_DOT_CLASS
  }
  return IDLE_DOT_CLASS
}

function formatSessionStarted(timestamp: number, locale: string): string {
  return formatClockTimeFromDate(new Date(timestamp), locale)
}

type KeepAwakeStatusGroupProps = {
  phase: KeepAwakePhase
  label: string
  startTimestamp: number | null
  inSession: boolean
  locale: string
  reminderActive: boolean
  reminderLabel: string
  onOpenReminder: () => void
}

export function KeepAwakeStatusGroup({
  phase,
  label,
  startTimestamp,
  inSession,
  locale,
  reminderActive,
  reminderLabel,
  onOpenReminder,
}: KeepAwakeStatusGroupProps) {
  return (
    <div
      className="flex flex-col items-center gap-2"
      role="group"
      aria-label="Sesión"
    >
      <div className="flex items-center gap-2 rounded-full bg-background/80 px-4 py-1.5">
        <span
          className={cn(
            "size-2.5 shrink-0 rounded-full transition-colors",
            statusDotClass(phase)
          )}
          aria-hidden
        />
        <span
          className="text-sm font-medium text-foreground"
          aria-live="polite"
        >
          {label}
        </span>
      </div>
      {startTimestamp && inSession ? (
        <span className="text-xs text-muted-foreground">
          Desde las {formatSessionStarted(startTimestamp, locale)}
        </span>
      ) : null}
      {reminderActive ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className={cn(PRESSABLE_CLASS, "h-7 rounded-full px-3")}
          aria-label={`Recordatorio ${reminderLabel}`}
          onClick={onOpenReminder}
        >
          <Bell data-icon="inline-start" aria-hidden />
          {reminderLabel}
        </Button>
      ) : null}
    </div>
  )
}
