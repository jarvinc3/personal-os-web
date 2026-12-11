"use client"

import { GlossaryHelpButton } from "@/src/modules/help"
import { useEffect, useRef, useState } from "react"

import { HeroCurrencyCards } from "@/src/modules/finance/products/components/hero/hero-currency-cards"
import { HeroCurrencyToggle } from "@/src/modules/finance/products/components/hero/hero-currency-toggle"
import { HeroNetWorthFallback } from "@/src/modules/finance/products/components/hero/hero-net-worth-fallback"
import { HeroRing } from "@/src/modules/finance/products/components/hero/hero-ring"
import {
  currencyGroupFor,
  currencyWithBalance,
  receivablesLine,
} from "@/src/modules/finance/products/lib/currency-summary"
import {
  compactNetWorthLabel,
  netWorthLabel,
  showsCurrencyCards,
} from "@/src/modules/finance/products/lib/hero-summary"
import {
  buildRingStackSlices,
  hasDrawableRingBalance,
} from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"
import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import {
  formatCompactFinanceAmount,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceBalanceSheetCurrencyGroup } from "@/src/modules/finance/shared/types/entities.types"

/** The ring groups and the legend rows own the selection; anywhere else clears it. */
const SELECTION_TARGET_SELECTOR = "button, [role='button']"

const HERO_LABEL_CLASS =
  "text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase"

/** True only when the click landed on a ring or on a legend row. */
function ownsSelection(
  root: HTMLElement | null,
  target: EventTarget | null
): boolean {
  if (!root || !(target instanceof Element)) {
    return false
  }
  return (
    root.contains(target) && target.closest(SELECTION_TARGET_SELECTOR) !== null
  )
}

type FinanceHeroSectionProps = {
  items: InstitutionStackItem[]
  display: FinanceMoneyDisplay
  isPending: boolean
  hasData: boolean
  netWorth: string | null
  netWorthComplete: boolean
  netWorthHref: string
  currencyTotals: readonly FinanceBalanceSheetCurrencyGroup[]
}

export function FinanceHeroSection({
  items,
  display,
  isPending,
  hasData,
  netWorth,
  netWorthComplete,
  netWorthHref,
  currencyTotals,
}: FinanceHeroSectionProps) {
  const [pickedCurrency, setPickedCurrency] = useState<string | null>(null)
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const heroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // On `click` rather than `pointerdown`: scrolling the page with a finger
    // starts with a pointerdown and would drop the selection on every swipe.
    function onClick(event: MouseEvent) {
      if (ownsSelection(heroRef.current, event.target)) {
        return
      }
      setActiveKey(null)
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [])

  const toggleSlice = (key: string) => {
    setActiveKey((current) => (current === key ? null : key))
  }

  const pickCurrency = (currency: string) => {
    setPickedCurrency(currency)
    setActiveKey(null)
  }

  // The base currency unless it has nothing to graph: then the first one that does.
  const defaultCurrency =
    currencyWithBalance(currencyTotals, display.currency) ?? display.currency
  const activeCurrency = pickedCurrency ?? defaultCurrency
  const activeGroup = currencyGroupFor(currencyTotals, activeCurrency)
  const activeReceivables = activeGroup
    ? receivablesLine(activeGroup, display)
    : null
  const slices = buildRingStackSlices(items, display, activeCurrency)
  const hasChart = hasDrawableRingBalance(slices)
  const activeSlice = slices.find((slice) => slice.key === activeKey) ?? null
  const summary = {
    isPending,
    hasData,
    complete: netWorthComplete,
    totalAmount: activeGroup?.totals.netWorth ?? netWorth,
    display,
  }
  const compactTotal = compactNetWorthLabel(summary)
  const centerValue = activeSlice
    ? formatCompactFinanceAmount(activeSlice.signedValue, display.locale)
    : compactTotal

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-2">
        <div className="flex items-center gap-1">
          <p className={HERO_LABEL_CLASS}>Patrimonio neto</p>
          <GlossaryHelpButton slug="patrimonio" />
        </div>
        {currencyTotals.length > 1 ? (
          <HeroCurrencyToggle
            currencyTotals={currencyTotals}
            activeCurrency={activeCurrency}
            onPick={pickCurrency}
          />
        ) : null}
      </div>

      {hasChart ? (
        // A new currency mounts a fresh chart so it enters clockwise.
        <HeroRing
          key={activeCurrency}
          slices={slices}
          activeKey={activeKey}
          onSelect={toggleSlice}
          center={{
            label: activeSlice ? activeSlice.name : "Total",
            value: centerValue,
            debt: activeSlice?.debtLabel ?? null,
            href: netWorthHref,
          }}
          isComplete={netWorthComplete}
          receivables={activeReceivables}
          rootRef={heroRef}
        />
      ) : (
        <HeroNetWorthFallback
          label={netWorthLabel({ ...summary, currency: activeCurrency })}
          href={netWorthHref}
          hasSlices={slices.length > 0}
          receivables={activeReceivables}
        />
      )}

      {showsCurrencyCards(currencyTotals, display.currency) ? (
        <HeroCurrencyCards
          currencyTotals={currencyTotals}
          display={display}
          netWorthHref={netWorthHref}
        />
      ) : null}
    </div>
  )
}
