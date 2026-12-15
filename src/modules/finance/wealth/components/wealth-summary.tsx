"use client"

import { GlossaryHelpButton } from "@/src/modules/help"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceBalanceSheetCurrencyTotalsBase,
  FinanceBalanceSheetSlice,
} from "@/src/modules/finance/shared/types/entities.types"
import { TriangleAlertIcon } from "lucide-react"

import {
  ALERT_SOFT_TONE_CLASS_NAME,
  Alert,
  AlertDescription,
} from "@/src/shared/components/ui/alert"
import { cn } from "@/src/shared/lib/utils"

type WealthSummaryProps = {
  global: FinanceBalanceSheetSlice
  totals: FinanceBalanceSheetCurrencyTotalsBase | null
  display: FinanceMoneyDisplay
}

export function WealthSummary({ global, totals, display }: WealthSummaryProps) {
  const netWorth =
    global.netWorth === null ? (
      "Balance incompleto"
    ) : (
      <Money
        value={global.netWorth}
        display={{ ...display, leadingSign: true }}
      />
    )
  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <p className="text-sm font-medium text-muted-foreground">
          Patrimonio neto
        </p>
        <GlossaryHelpButton slug="patrimonio" />
      </div>
      <p className="text-3xl font-bold tracking-tight tabular-nums">
        {netWorth}
      </p>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-muted/50 px-3 py-2">
          <div className="flex items-center gap-1">
            <p className="text-xs text-muted-foreground">Disponible</p>
            <GlossaryHelpButton slug="disponible" />
          </div>
          <p className="mt-1 text-sm font-semibold tabular-nums">
            {totals?.available == null ? (
              "—"
            ) : (
              <Money value={totals.available} display={display} />
            )}
          </p>
        </div>
        <div className="rounded-xl bg-muted/50 px-3 py-2">
          <div className="flex items-center gap-1">
            <p className="text-xs text-muted-foreground">Por cobrar</p>
            <GlossaryHelpButton slug="por-cobrar" />
          </div>
          <p className="mt-1 text-sm font-semibold tabular-nums">
            {totals?.receivables == null ? (
              "—"
            ) : (
              <Money value={totals.receivables} display={display} />
            )}
          </p>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        El patrimonio incluye los cobros vigentes. Los cobros dudosos van aparte
        y no suman.
      </p>

      {global.status === "INCOMPLETE" ? (
        <Alert
          className={cn(ALERT_SOFT_TONE_CLASS_NAME.destructive, "px-3 py-2")}
        >
          <TriangleAlertIcon aria-hidden />
          <AlertDescription className="text-xs">
            Falta una tasa de cambio o el límite de una tarjeta. El total queda
            incompleto hasta completarlos.
          </AlertDescription>
        </Alert>
      ) : null}
    </section>
  )
}
