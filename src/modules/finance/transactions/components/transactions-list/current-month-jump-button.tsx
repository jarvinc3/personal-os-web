"use client"

import { ChevronDownIcon, ChevronUpIcon } from "lucide-react"
import { useLayoutEffect, useState, type RefObject } from "react"

import type { MonthKey } from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import { currentMonthJumpDirection } from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import { getScrollParent } from "@/src/modules/finance/shared/lib/ledger/timeline/timeline-scroll"
import { Button } from "@/src/shared/components/ui/button"
import { cn } from "@/src/shared/lib/utils"

const JUMP_LABEL = "Ir al mes actual"
const JUMP_GAP_PX = 12

type CurrentMonthJumpButtonProps = {
  activeMonthKey: MonthKey
  currentMonthKey: MonthKey
  chromeRef: RefObject<HTMLDivElement | null>
  onJump: () => void
}

/**
 * Borde inferior del chrome sticky en coordenadas del viewport. El botón es
 * `fixed`, así que debe partir del chrome real (debajo del header y del
 * resumen del mes), no de su altura a secas.
 */
function useChromeBottom(
  chromeRef: RefObject<HTMLDivElement | null>,
  enabled: boolean
): number | null {
  const [bottom, setBottom] = useState<number | null>(null)

  useLayoutEffect(() => {
    if (!enabled) {
      return
    }
    const chrome = chromeRef.current
    if (!chrome) {
      return
    }
    let frame = 0
    const measure = () => {
      frame = 0
      const next = Math.ceil(chrome.getBoundingClientRect().bottom)
      setBottom((current) => (current === next ? current : next))
    }
    const schedule = () => {
      if (frame === 0) {
        frame = requestAnimationFrame(measure)
      }
    }
    measure()
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(schedule)
    observer?.observe(chrome)
    const scroller = getScrollParent(chrome)
    scroller?.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      if (frame !== 0) {
        cancelAnimationFrame(frame)
      }
      observer?.disconnect()
      scroller?.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [chromeRef, enabled])

  return bottom
}

/**
 * Atajo flotante al mes en curso cuando el timeline quedó en otro mes. Flota
 * abajo si el actual está más abajo en el timeline y arriba si está más arriba.
 * Fondo translúcido con blur, icono primario y trazo grueso para no competir
 * con las cards.
 */
export function CurrentMonthJumpButton({
  activeMonthKey,
  currentMonthKey,
  chromeRef,
  onJump,
}: CurrentMonthJumpButtonProps) {
  const direction = currentMonthJumpDirection({
    activeMonthKey,
    currentMonthKey,
  })
  const isUp = direction === "up"
  const chromeBottom = useChromeBottom(chromeRef, isUp)
  if (!direction || (isUp && chromeBottom === null)) {
    return null
  }
  const Icon = isUp ? ChevronUpIcon : ChevronDownIcon
  const top = isUp && chromeBottom !== null ? chromeBottom + JUMP_GAP_PX : null

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={JUMP_LABEL}
      title={JUMP_LABEL}
      onClick={onJump}
      className={cn(
        "fixed left-1/2 z-40 size-10 -translate-x-1/2 rounded-full border border-border/50 bg-background/70 text-primary shadow-md backdrop-blur-md hover:bg-background/85 hover:text-primary supports-[backdrop-filter]:bg-background/45",
        !isUp &&
          "bottom-[calc(5.5rem+var(--view-suggestions-offset,0px)+env(safe-area-inset-bottom))] md:bottom-[calc(1.5rem+var(--view-suggestions-offset,0px))]"
      )}
      style={top !== null ? { top } : undefined}
    >
      <Icon
        aria-hidden="true"
        className="size-5 text-primary"
        strokeWidth={3}
      />
    </Button>
  )
}
