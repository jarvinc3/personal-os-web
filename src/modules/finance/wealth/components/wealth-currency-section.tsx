"use client"

import { GlossaryHelpButton } from "@/src/modules/help"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  ALERT_TONE_CLASS_NAME,
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceBalanceDrift,
  FinanceBalanceSheetCurrencyGroup,
} from "@/src/modules/finance/shared/types/entities.types"
import { HandCoinsIcon, TriangleAlertIcon } from "lucide-react"
import { useId } from "react"

import { WealthCurrencyGroups } from "@/src/modules/finance/wealth/components/wealth-currency-groups"
import { WealthLineGroup } from "@/src/modules/finance/wealth/components/wealth-line"

type WealthCurrencySectionProps = {
  group: FinanceBalanceSheetCurrencyGroup
  display: FinanceMoneyDisplay
  drifts: readonly FinanceBalanceDrift[]
}

export function WealthCurrencySection({
  group,
  display,
  drifts,
}: WealthCurrencySectionProps) {
  const headingId = useId()
  const money = { ...display, currency: group.currency }
  const hasDoubtful = group.doubtfulReceivables.length > 0

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-3xl border border-border bg-muted/40 p-3"
    >
      <header className="flex items-end justify-between gap-2 px-1">
        <div className="min-w-0">
          <h2 id={headingId} className="text-lg font-semibold">
            {group.currency}
          </h2>
          <p className="text-xs text-muted-foreground">
            Patrimonio en {group.currency}
          </p>
        </div>
        <p className="shrink-0 text-right text-sm font-bold tabular-nums">
          {formatFinanceMoney(group.totals.netWorth, {
            ...money,
            leadingSign: true,
          })}
        </p>
      </header>

      <WealthCurrencyGroups group={group} display={display} drifts={drifts} />

      {hasDoubtful ? (
        <Alert
          variant="default"
          className={`gap-2 ${ALERT_TONE_CLASS_NAME.warning}`}
        >
          <TriangleAlertIcon aria-hidden />
          <AlertTitle className="flex items-center gap-2">
            Cobros dudosos
            <GlossaryHelpButton slug="dudosos" />
            <span className="ml-auto text-sm font-semibold tabular-nums">
              {formatFinanceMoney(group.totals.doubtfulReceivables, money)}
            </span>
          </AlertTitle>
          <AlertDescription>
            Vencidos hace más de 90 días; no suman al patrimonio.
          </AlertDescription>
          <div className="col-span-2">
            <WealthLineGroup
              title="Cobros"
              icon={HandCoinsIcon}
              lines={group.doubtfulReceivables}
              display={display}
              drifts={drifts}
            />
          </div>
        </Alert>
      ) : null}
    </section>
  )
}
