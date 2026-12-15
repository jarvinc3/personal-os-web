import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form.ts"
import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money.ts"
import type { LoanPrepaymentMode } from "@/src/modules/finance/shared/lib/planning/planning-payloads.ts"

export const PREPAYMENT_MODE_EXPLANATION: Record<LoanPrepaymentMode, string> = {
  REDUCE_TERM: "Pagas la misma cuota y terminas antes.",
  REDUCE_INSTALLMENT: "Terminas en la misma fecha y pagas menos cada mes.",
}

/** What the preview endpoint returns for an abono. */
export type LoanPrepaymentPreview = {
  newBalance: number
  totalInstallments: number
  installmentAmount: number
  interestRemaining: number
  newEndDate: string
}

/**
 * What the abono does to the schedule. A «Reducir plazo» abono that does not
 * remove a whole installment keeps the term, and that has to be said instead of
 * looking like nothing happened.
 */
export type PrepaymentPreviewPart =
  | { kind: "text"; text: string }
  | { kind: "money"; value: number; display: FinanceMoneyDisplay }

export type PrepaymentPreviewRow = PrepaymentPreviewPart[]

export function prepaymentPreviewRows(input: {
  preview: LoanPrepaymentPreview
  currentInstallments: number
  mode: LoanPrepaymentMode
  display: FinanceMoneyDisplay
}): PrepaymentPreviewRow[] {
  const { preview, currentInstallments, mode, display } = input
  const rows: PrepaymentPreviewRow[] = []
  if (
    mode === "REDUCE_TERM" &&
    preview.totalInstallments >= currentInstallments
  ) {
    rows.push([
      {
        kind: "text",
        text: "El plazo no cambia: baja el monto de la última cuota.",
      },
    ])
  }
  rows.push([
    { kind: "text", text: "Cuota nueva " },
    { kind: "money", value: preview.installmentAmount, display },
  ])
  rows.push([
    {
      kind: "text",
      text: `${preview.totalInstallments} cuotas · termina el ${formatCalendarDate(preview.newEndDate, display.locale)}`,
    },
  ])
  rows.push([
    { kind: "text", text: "Interés restante " },
    { kind: "money", value: preview.interestRemaining, display },
  ])
  return rows
}

export function prepaymentPreviewLines(input: {
  preview: LoanPrepaymentPreview
  currentInstallments: number
  mode: LoanPrepaymentMode
  display: FinanceMoneyDisplay
}): string[] {
  return prepaymentPreviewRows(input).map((row) =>
    row
      .map((part) =>
        part.kind === "text"
          ? part.text
          : formatFinanceMoney(part.value, part.display)
      )
      .join("")
  )
}
