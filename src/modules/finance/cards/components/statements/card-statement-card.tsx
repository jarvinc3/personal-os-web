"use client"

import { ProgressChart } from "@/src/shared/components/charts/progress-chart/progress-chart"
import { CardStatementCycleDates } from "@/src/modules/finance/cards/components/statements/card-statement-cycle-dates"
import { STATEMENT_CARD_CLASS } from "@/src/modules/finance/cards/components/statements/card-upcoming-cycle-card"
import { Money } from "@/src/modules/finance/shared/components/money"
import {
  parseFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import {
  FINANCE_CARD_STATEMENT_STATUS_LABEL,
  type FinanceCardStatement,
  type FinanceCardStatementStatus,
} from "@/src/modules/finance/shared/types/entities.types"
import { Badge, badgeVariants } from "@/src/shared/components/ui/badge"
import { cn } from "@/src/shared/lib/utils"
import type { VariantProps } from "class-variance-authority"

export type BadgeVariant = VariantProps<typeof badgeVariants>["variant"]

const STATEMENT_STATUS_VARIANT: Record<
  FinanceCardStatementStatus,
  BadgeVariant
> = {
  OPEN: "info",
  CLOSED: "info",
  PARTIAL: "warning",
  MINIMUM_PAID: "warning",
  PAID: "success",
  OVERDUE: "destructive",
}

function statementProgress(statement: FinanceCardStatement): number {
  const closing = parseFinanceMoney(statement.closingBalance)
  if (closing === null || closing <= 0) {
    return 100
  }
  const paid = parseFinanceMoney(statement.paidAmount) ?? 0
  return Math.min(100, Math.max(0, (paid / closing) * 100))
}

type CardStatementCardProps = {
  statement: FinanceCardStatement
  display: FinanceMoneyDisplay
  onOpen: (statementId: string) => void
}

export function CardStatementCard({
  statement,
  display,
  onOpen,
}: CardStatementCardProps) {
  const moneyDisplay = { ...display, currency: statement.currency }
  return (
    <button
      type="button"
      className={cn(STATEMENT_CARD_CLASS, "text-left")}
      onClick={() => onOpen(statement.id)}
    >
      <div className="flex items-start justify-between gap-3">
        <CardStatementCycleDates
          cycleEnd={statement.cycleEnd}
          dueDate={statement.dueDate}
        />
        <Badge variant={STATEMENT_STATUS_VARIANT[statement.status]}>
          {FINANCE_CARD_STATEMENT_STATUS_LABEL[statement.status]}
        </Badge>
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
          Balance del estado
        </p>
        <p className="text-2xl font-bold tabular-nums">
          <Money value={statement.closingBalance} display={moneyDisplay} />
        </p>
      </div>

      <ProgressChart
        items={[
          {
            label: "Pagado",
            value: statementProgress(statement),
            color: "var(--success)",
          },
        ]}
        max={100}
        showRows={false}
        totalBarHeight={8}
        trackColor="var(--muted)"
        interactive={false}
        animate={false}
        ariaLabel="Pagado del estado de cuenta"
      />

      <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>
          Pagado <Money value={statement.paidAmount} display={moneyDisplay} />
        </span>
        <span>
          Saldo del corte{" "}
          <Money value={statement.remaining} display={moneyDisplay} />
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>
          Mínimo{" "}
          <Money value={statement.minimumPayment} display={moneyDisplay} />
        </span>
        <span>
          {statement.minimumSource === "ESTIMATED"
            ? "Mínimo estimado"
            : "Mínimo del banco"}
        </span>
      </div>
    </button>
  )
}
