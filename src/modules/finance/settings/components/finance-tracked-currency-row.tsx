"use client"

import { CurrencyFlag } from "@/src/modules/finance/shared/components/currency-flag"
import { currencyDisplayName } from "@/src/modules/finance/shared/lib/currency/currency-display-name"
import { Button } from "@/src/shared/components/ui/button"
import { Trash2Icon } from "lucide-react"

type FinanceTrackedCurrencyRowProps = {
  code: string
  rateLabel: string
  isSaving: boolean
  onRemove: () => void
}

export function FinanceTrackedCurrencyRow({
  code,
  rateLabel,
  isSaving,
  onRemove,
}: FinanceTrackedCurrencyRowProps) {
  return (
    <div className="flex items-center gap-3 border-b border-border/60 p-3 last:border-b-0">
      <CurrencyFlag code={code} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm">{`${code} - ${currencyDisplayName(code)}`}</span>
        <span className="text-xs text-muted-foreground">{rateLabel}</span>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Quitar ${code}`}
        disabled={isSaving}
        onClick={onRemove}
      >
        <Trash2Icon className="size-4 text-destructive" />
      </Button>
    </div>
  )
}
