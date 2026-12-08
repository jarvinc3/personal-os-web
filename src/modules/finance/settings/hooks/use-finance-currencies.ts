"use client"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useExchangeRates } from "@/src/modules/finance/shared/hooks/money/use-exchange-rates"
import { normalizeTrackedCurrencies } from "@/src/modules/finance/shared/lib/currency/finance-currency"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { useBaseCurrencyChange } from "@/src/modules/finance/settings/hooks/use-base-currency-change"
import { useUserModuleConfig } from "@/src/modules/settings/hooks/use-user-module-config"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { useMemo, useState } from "react"

/** Monedas del ledger: la principal, las que se siguen y sus tasas del día. */
export function useFinanceCurrencies() {
  const { config, updateConfig, updateMutation, formatLocale } =
    useUserModuleConfig("finance")
  const baseChange = useBaseCurrencyChange()
  const addSheet = useSheetParam(FINANCE_SHEET_KEYS.addCurrency)
  const changeBaseSheet = useSheetParam(FINANCE_SHEET_KEYS.changeBaseCurrency)
  const [pendingRemoval, setPendingRemoval] = useState<string | null>(null)
  const [shownRemoval, setShownRemoval] = useState<string | null>(null)

  const baseCurrency = config.baseCurrency
  const trackedCurrencies = useMemo(
    () => normalizeTrackedCurrencies(baseCurrency, config.trackedCurrencies),
    [baseCurrency, config.trackedCurrencies]
  )

  const ratesQuery = useExchangeRates(baseCurrency, trackedCurrencies)
  const rates = useMemo(() => {
    const quotes = new Map<string, string | null>()
    const labels = new Map<string, string>()
    for (const quote of ratesQuery.data?.rates ?? []) {
      quotes.set(quote.currency, quote.rate)
      labels.set(
        quote.currency,
        quote.rate == null
          ? "—"
          : formatFinanceMoney(Number(quote.rate), {
              currency: baseCurrency,
              showCents: true,
              compactNumbers: false,
              locale: formatLocale,
            })
      )
    }
    return { quotes, labels }
  }, [ratesQuery.data, baseCurrency, formatLocale])

  const addCurrency = async (code: string) => {
    if (trackedCurrencies.includes(code)) {
      return
    }
    await updateConfig({ trackedCurrencies: [...trackedCurrencies, code] })
    appToast.success({
      text1: "Moneda agregada",
      text2: `${code} ya está en la lista.`,
    })
  }

  const requestRemoval = (code: string) => {
    setShownRemoval(code)
    setPendingRemoval(code)
  }

  const cancelRemoval = () => {
    if (!updateMutation.isPending) {
      setPendingRemoval(null)
    }
  }

  const confirmRemoval = async () => {
    if (!pendingRemoval) {
      return
    }
    await updateConfig({
      trackedCurrencies: trackedCurrencies.filter(
        (code) => code !== pendingRemoval
      ),
    })
    setPendingRemoval(null)
  }

  return {
    baseCurrency,
    trackedCurrencies,
    rateQuotes: rates.quotes,
    rateLabels: rates.labels,
    isFetchingRates: ratesQuery.isFetching,
    isSaving: updateMutation.isPending || baseChange.isPending,
    sheets: { add: addSheet, changeBase: changeBaseSheet },
    addCurrency,
    removal: {
      currency: pendingRemoval ?? shownRemoval,
      isOpen: pendingRemoval !== null,
      isPending: updateMutation.isPending,
      request: requestRemoval,
      cancel: cancelRemoval,
      confirm: confirmRemoval,
    },
    baseChange,
  }
}
