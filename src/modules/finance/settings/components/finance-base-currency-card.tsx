"use client"

import { CurrencyFlag } from "@/src/modules/finance/shared/components/currency-flag"
import { currencyDisplayName } from "@/src/modules/finance/shared/lib/currency/currency-display-name"
import { Button } from "@/src/shared/components/ui/button"
import { Card } from "@/src/shared/components/ui/card"
import { PencilIcon } from "lucide-react"

type FinanceBaseCurrencyCardProps = {
  baseCurrency: string
  isSaving: boolean
  onChange: () => void
}

export function FinanceBaseCurrencyCard({
  baseCurrency,
  isSaving,
  onChange,
}: FinanceBaseCurrencyCardProps) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Moneda principal
      </h2>
      <Card className="gap-0 bg-card p-1">
        <div className="flex items-center gap-3 border-b border-border/60 p-3">
          <CurrencyFlag code={baseCurrency} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-sm font-medium">{baseCurrency}</span>
            <span className="truncate text-xs text-muted-foreground">
              {currencyDisplayName(baseCurrency)}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label="Cambiar moneda principal"
            disabled={isSaving}
            onClick={onChange}
          >
            <PencilIcon className="size-4 shrink-0" />
            Cambiar
          </Button>
        </div>
      </Card>
    </section>
  )
}
