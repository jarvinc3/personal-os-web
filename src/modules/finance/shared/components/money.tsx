"use client"

import {
  MONEY_SIGN_TONE,
  formatFinanceAmount,
  moneySign,
  parseFinanceMoney,
  signedFinanceMoney,
  type FinanceMoneyDisplay,
  type MoneySign,
} from "@/src/modules/finance/shared/lib/money/money"
import { cn } from "@/src/shared/lib/utils"
import { useEffect, useLayoutEffect, useRef, useState } from "react"

const AMOUNT_COUNT_MS = 640
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3
}

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia(REDUCED_MOTION_QUERY).matches
  )
}

function useCountedMoney(
  value: string | number | null | undefined
): number | null {
  const target = parseFinanceMoney(value)
  const [shown, setShown] = useState<number | null>(target)
  const shownRef = useRef(shown)
  const frameRef = useRef(0)
  const firstRunRef = useRef(true)

  useIsomorphicLayoutEffect(() => {
    const update = (next: number | null) => {
      shownRef.current = next
      setShown(next)
    }
    const firstRun = firstRunRef.current
    firstRunRef.current = false
    cancelAnimationFrame(frameRef.current)
    if (target === null) {
      update(null)
      return
    }
    if (prefersReducedMotion()) {
      update(target)
      return
    }
    const from = firstRun ? 0 : (shownRef.current ?? 0)
    if (from === target) {
      update(target)
      return
    }
    if (shownRef.current !== from) {
      update(from)
    }
    let started: number | null = null
    const step = (now: number) => {
      started ??= now
      const progress = Math.min(1, (now - started) / AMOUNT_COUNT_MS)
      if (progress < 1) {
        const eased = easeOutCubic(progress)
        update(from + (target - from) * eased)
        frameRef.current = requestAnimationFrame(step)
        return
      }
      update(target)
    }
    frameRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameRef.current)
  }, [target])

  return shown
}

type MoneyProps = {
  value: string | number | null | undefined
  display: FinanceMoneyDisplay
  /** `auto` colors by sign: success in, destructive out, neutral at zero. */
  tone?: "auto" | "none"
  /** Draws `+` or `−` from the sign of the amount. */
  showSign?: boolean
  /** Sign the amount does not carry itself, e.g. a transfer read from a card. */
  sign?: MoneySign
  /** Second figure that repeats the first one's currency: no currency, no sign. */
  amountOnly?: boolean
  className?: string
}

/** The one amount of the app: format, sign and color in a single place. */
export function Money({
  value,
  display,
  tone = "none",
  showSign = false,
  sign,
  amountOnly = false,
  className,
}: MoneyProps) {
  const shown = useCountedMoney(value)
  const resolvedSign = amountOnly
    ? null
    : (sign ?? (showSign ? moneySign(shown) : null))
  const toneClass =
    tone === "auto" && resolvedSign ? MONEY_SIGN_TONE[resolvedSign] : null
  return (
    <span className={cn("tabular-nums", toneClass, className)}>
      {amountOnly
        ? formatFinanceAmount(shown, display)
        : signedFinanceMoney(shown, display, resolvedSign)}
    </span>
  )
}
