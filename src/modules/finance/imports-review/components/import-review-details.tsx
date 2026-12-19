"use client"

import { CircleAlertIcon, MailOpenIcon } from "lucide-react"
import { Fragment, type ReactNode } from "react"

import {
  importReviewMovementLabel,
  importReviewReasonLabel,
  importReviewReceivedLabel,
  importReviewRows,
} from "@/src/modules/finance/imports-review/lib/import-review-view"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { ImportReviewItem } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  ALERT_SOFT_TONE_CLASS_NAME,
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { cn } from "@/src/shared/lib/utils"

type ImportReviewDetailsProps = {
  item: ImportReviewItem
  reason: string | null
  isStillPending: boolean
  display: FinanceMoneyDisplay
}

/**
 * Los datos del correo dentro de la hoja, con el motivo siempre visible para
 * que la persona sepa qué le falta antes de decidir.
 */
export function ImportReviewDetails({
  item,
  reason,
  isStillPending,
  display,
}: ImportReviewDetailsProps) {
  const candidate = item.candidate
  const movement =
    importReviewMovementLabel(candidate.movementClass) ??
    "Movimiento del correo"
  const amount: ReactNode =
    candidate.amount !== null && candidate.currency ? (
      <Money
        value={candidate.amount}
        display={{ ...display, currency: candidate.currency }}
      />
    ) : (
      "Sin monto"
    )
  const rows = importReviewRows(candidate, display)
  const received = importReviewReceivedLabel(item.createdAt, display.locale)
  const alertClass = isStillPending
    ? ALERT_SOFT_TONE_CLASS_NAME.destructive
    : ALERT_SOFT_TONE_CLASS_NAME.warning

  return (
    <SummarySection title="Datos del movimiento" icon={MailOpenIcon}>
      <Alert
        role={isStillPending ? "alert" : "status"}
        className={cn(alertClass, "py-2.5")}
      >
        <CircleAlertIcon aria-hidden />
        <AlertTitle>
          {isStillPending
            ? "El import sigue en revisión"
            : "Motivo de la revisión"}
        </AlertTitle>
        <AlertDescription>{importReviewReasonLabel(reason)}</AlertDescription>
      </Alert>

      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 px-1 text-xs">
        <dt className="text-muted-foreground">Movimiento</dt>
        <dd className="min-w-0 truncate text-right">{movement}</dd>
        <dt className="text-muted-foreground">Monto</dt>
        <dd className="min-w-0 truncate text-right tabular-nums">{amount}</dd>
        {rows.map((row) => (
          <Fragment key={row.label}>
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="min-w-0 truncate text-right">{row.value}</dd>
          </Fragment>
        ))}
      </dl>

      {received ? (
        <span className="px-1 text-xs text-muted-foreground">{received}</span>
      ) : null}
    </SummarySection>
  )
}
