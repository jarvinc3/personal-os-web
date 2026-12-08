"use client"

import type { TimerDisplay } from "@/src/modules/keep-awake/lib/session-status"
import { formatElapsed } from "@/src/modules/keep-awake/lib/format-elapsed"
import { Button } from "@/src/shared/components/ui/button"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { Copy } from "lucide-react"

type KeepAwakeTimerGroupProps = {
  timerDisplay: TimerDisplay
  elapsedSeconds: number
  onCopyElapsed: () => void
}

export function KeepAwakeTimerGroup({
  timerDisplay,
  elapsedSeconds,
  onCopyElapsed,
}: KeepAwakeTimerGroupProps) {
  const totalSeconds =
    timerDisplay.mode === "countdown"
      ? Math.max(1, elapsedSeconds + timerDisplay.seconds)
      : 0
  const remainingPercent =
    totalSeconds > 0
      ? Math.round((timerDisplay.seconds / totalSeconds) * 100)
      : 0

  return (
    <div
      className="flex flex-col items-center gap-2"
      role="group"
      aria-label="Temporizador"
    >
      <span className="text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
        {timerDisplay.label}
      </span>
      <div className="relative flex items-center gap-1">
        <span
          className="text-4xl font-bold tracking-tight text-foreground tabular-nums"
          aria-live="off"
        >
          {formatElapsed(timerDisplay.seconds)}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={cn(PRESSABLE_CLASS, "absolute -right-8")}
          aria-label="Copiar duración"
          onClick={onCopyElapsed}
          disabled={elapsedSeconds <= 0}
        >
          <Copy aria-hidden />
        </Button>
      </div>
      {timerDisplay.mode === "countdown" && totalSeconds > 0 ? (
        <div
          className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-muted"
          aria-hidden
        >
          <div
            className="h-full bg-success transition-[width] duration-1000 motion-reduce:transition-none"
            style={{ width: `${remainingPercent}%` }}
          />
        </div>
      ) : null}
    </div>
  )
}
