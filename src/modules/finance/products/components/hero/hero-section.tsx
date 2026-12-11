"use client"

import { GlossaryHelpButton } from "@/src/modules/help"
import { useEffect, useRef, useState } from "react"

import { HeroCurrencyButton } from "@/src/modules/finance/products/components/hero/hero-currency-button"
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
} from "@/src/modules/finance/products/lib/hero-summary"
import { PRODUCTS_SECTION_LABEL_CLASS } from "@/src/modules/finance/products/lib/section-label"
import { CurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/currency-picker-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import {
  buildRingStackSlices,
  hasDrawableRingBalance,
} from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"
import {
  formatCompactFinanceAmount,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceBalanceSheetCurrencyGroup } from "@/src/modules/finance/shared/types/entities.types"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

/** The ring groups and the legend rows own the selection; anywhere else clears it. */
const SELECTION_TARGET_SELECTOR = "button, [role='button']"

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

type HeroHeaderProps = {
  currency: string
  hasCurrencies: boolean
  sheetOpen: boolean
  onOpenSheet: () => void
}

function HeroHeader({
  currency,
  hasCurrencies,
  sheetOpen,
  onOpenSheet,
}: HeroHeaderProps) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-2 px-2">
      <div className="flex min-w-0 items-center gap-1">
        <p className={PRODUCTS_SECTION_LABEL_CLASS}>Patrimonio neto</p>
        <GlossaryHelpButton slug="patrimonio" />
      </div>
      {hasCurrencies ? (
        <HeroCurrencyButton
          currency={currency}
          open={sheetOpen}
          onOpen={onOpenSheet}
        />
      ) : null}
    </div>
  )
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
  const currencySheet = useSheetParam(FINANCE_SHEET_KEYS.productsCurrency)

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
  const activeDisplay = { ...display, currency: activeCurrency }

  return (
    <>
      <div className="flex flex-col gap-3">
        <HeroHeader
          currency={activeCurrency}
          hasCurrencies={currencyTotals.length > 0}
          sheetOpen={currencySheet.open}
          onOpenSheet={() => currencySheet.setOpen(true)}
        />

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
            display={activeDisplay}
          />
        ) : (
          <HeroNetWorthFallback
            label={netWorthLabel({ ...summary, currency: activeCurrency })}
            href={netWorthHref}
            hasSlices={slices.length > 0}
            receivables={activeReceivables}
          />
        )}
      </div>

      <CurrencyPickerSheet
        open={currencySheet.open}
        onOpenChange={currencySheet.setOpen}
        value={activeCurrency}
        enabled
        codes={currencyTotals.map((group) => group.currency)}
        showNames
        title="Monedas"
        onSelect={pickCurrency}
      />
    </>
  )
}
