"use client"

import { ChevronDownIcon, ChevronUpIcon } from "lucide-react"

import type { MonthKey } from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import { currentMonthJumpDirection } from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import { Button } from "@/src/shared/components/ui/button"
import { cn } from "@/src/shared/lib/utils"

const JUMP_LABEL = "Ir al mes actual"

type CurrentMonthJumpButtonProps = {
  activeMonthKey: MonthKey
  currentMonthKey: MonthKey
  topOffset: number
  onJump: () => void
}

/**
 * Atajo flotante al mes en curso cuando el timeline quedó en otro mes. Flota
 * abajo si el actual está más abajo en el timeline y arriba si está más arriba.
 */
export function CurrentMonthJumpButton({
  activeMonthKey,
  currentMonthKey,
  topOffset,
  onJump,
}: CurrentMonthJumpButtonProps) {
  const direction = currentMonthJumpDirection({
    activeMonthKey,
    currentMonthKey,
  })
  if (!direction) {
    return null
  }
  const isUp = direction === "up"
  const Icon = isUp ? ChevronUpIcon : ChevronDownIcon

  return (
    <Button
      type="button"
      variant="default"
      size="icon"
      aria-label={JUMP_LABEL}
      title={JUMP_LABEL}
      onClick={onJump}
      className={cn(
        "fixed left-1/2 z-40 size-10 -translate-x-1/2 rounded-full shadow-lg",
        !isUp && "bottom-[calc(5.5rem+env(safe-area-inset-bottom))] md:bottom-6"
      )}
      style={isUp ? { top: topOffset + 8 } : undefined}
    >
      <Icon aria-hidden="true" />
    </Button>
  )
}
