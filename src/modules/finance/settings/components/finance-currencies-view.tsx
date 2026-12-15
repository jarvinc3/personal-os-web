"use client"

import { FinanceBaseCurrencyCard } from "@/src/modules/finance/settings/components/finance-base-currency-card"
import { FinanceBaseCurrencyDialog } from "@/src/modules/finance/settings/components/finance-base-currency-dialog"
import { FinanceCurrencyRemovalDialog } from "@/src/modules/finance/settings/components/finance-currency-removal-dialog"
import { FinanceTrackedCurrencyRow } from "@/src/modules/finance/settings/components/finance-tracked-currency-row"
import { useFinanceCurrencies } from "@/src/modules/finance/settings/hooks/use-finance-currencies"
import { CurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/currency-picker-sheet"
import { Button } from "@/src/shared/components/ui/button"
import { Card } from "@/src/shared/components/ui/card"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { PlusIcon } from "lucide-react"

export function FinanceCurrenciesView() {
  const currencies = useFinanceCurrencies()
  const { removal, baseChange, sheets } = currencies

  return (
    <>
      <FinanceBaseCurrencyCard
        baseCurrency={currencies.baseCurrency}
        isSaving={currencies.isSaving}
        onChange={() => sheets.changeBase.setOpen(true)}
      />

      <section className="flex flex-col gap-2">
        <div className="flex flex-row items-center justify-between gap-2 px-1">
          <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Otros
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Agregar moneda"
            disabled={currencies.isSaving}
            onClick={() => sheets.add.setOpen(true)}
          >
            <PlusIcon className="size-4" />
            Agregar moneda
          </Button>
        </div>
        <Card className="gap-0 bg-card p-1">
          {currencies.trackedCurrencies.length === 0 ? (
            <p className="p-3 text-sm text-muted-foreground">
              No hay otras monedas.
            </p>
          ) : (
            <div>
              {currencies.trackedCurrencies.map((code) => (
                <FinanceTrackedCurrencyRow
                  key={code}
                  code={code}
                  rate={currencies.rateQuotes.get(code)}
                  display={currencies.rateDisplay}
                  isSaving={currencies.isSaving}
                  onRemove={() => removal.request(code)}
                />
              ))}
            </div>
          )}
          {currencies.isFetchingRates &&
          currencies.trackedCurrencies.length > 0 ? (
            <div className="flex justify-center py-2">
              <Spinner className="size-4" />
            </div>
          ) : null}
        </Card>
      </section>

      <CurrencyPickerSheet
        open={sheets.changeBase.open}
        onOpenChange={sheets.changeBase.setOpen}
        value={currencies.baseCurrency}
        enabled
        codes={currencies.trackedCurrencies}
        quotes={currencies.rateQuotes}
        quoteCurrency={currencies.baseCurrency}
        onSelect={baseChange.request}
      />
      <CurrencyPickerSheet
        open={sheets.add.open}
        onOpenChange={sheets.add.setOpen}
        value=""
        enabled
        title="Agregar moneda"
        searchable
        showNames
        excludeCodes={[
          currencies.baseCurrency,
          ...currencies.trackedCurrencies,
        ]}
        onSelect={(code) => void currencies.addCurrency(code)}
      />

      <FinanceCurrencyRemovalDialog
        open={removal.isOpen}
        currency={removal.currency}
        isPending={removal.isPending}
        onOpenChange={(open) => {
          if (!open) {
            removal.cancel()
          }
        }}
        onConfirm={() => void removal.confirm()}
      />

      <FinanceBaseCurrencyDialog
        open={baseChange.isOpen}
        nextCurrency={baseChange.nextCurrency}
        isPending={baseChange.isPending}
        onOpenChange={(open) => {
          if (!open) {
            baseChange.cancel()
          }
        }}
        onConfirm={baseChange.confirm}
      />
    </>
  )
}
