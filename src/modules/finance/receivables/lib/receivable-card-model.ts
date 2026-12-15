import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import {
  parseFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import { amountRatioPct } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import type {
  PlanningProgressBadge,
  PlanningProgressTone,
} from "@/src/modules/finance/shared/components/planning-progress-card"
import { receivableMoney } from "@/src/modules/finance/receivables/lib/receivable-totals"
import {
  publicShareItemProgress,
  type PublicReceivableShareItem,
} from "@/src/modules/finance/receivables/lib/public-receivable-share"
import {
  FINANCE_RECEIVABLE_STATUS_LABEL,
  FINANCE_RECEIVABLE_STATUS_VARIANT,
  type FinanceReceivable,
  type FinanceReceivableStatus,
} from "@/src/modules/finance/shared/types/entities.types"

export type ReceivableCardModel = {
  title: string
  description?: string
  tone: PlanningProgressTone
  badge: PlanningProgressBadge
  progress: number | null
  currentAmount: string
  targetAmount: string
  remaining: number | null
  dueDateCaption?: string
  fallbackCaption?: string
}

const UNREADABLE_AMOUNT =
  "Monto no disponible: el servidor envió un valor ilegible."

function receivableTone(status: FinanceReceivableStatus): PlanningProgressTone {
  if (status === "PAID") {
    return "success"
  }
  if (status === "PARTIAL") {
    return "info"
  }
  return "warning"
}

function receivableBadgeVariant(
  status: FinanceReceivableStatus
): PlanningProgressBadge["variant"] {
  if (status === "PAID") {
    return "success"
  }
  if (status === "PARTIAL") {
    return "info"
  }
  return "warning"
}

/** Cobro del dueño: textos, color y progreso desde la entidad. */
export function receivableCardModel(
  receivable: FinanceReceivable,
  display: FinanceMoneyDisplay
): ReceivableCardModel {
  const readable = receivableMoney(receivable)
  const dueDateCaption = receivable.dueDate
    ? `Vence ${formatCalendarDate(receivable.dueDate, display.locale)}`
    : undefined

  return {
    title: receivable.debtorName,
    description: receivable.description ?? undefined,
    tone: receivableTone(receivable.status),
    badge: {
      label:
        FINANCE_RECEIVABLE_STATUS_LABEL[receivable.status] ?? receivable.status,
      variant: receivableBadgeVariant(receivable.status),
    },
    progress: readable
      ? amountRatioPct(receivable.paidAmount, receivable.amount)
      : null,
    currentAmount: receivable.paidAmount,
    targetAmount: receivable.amount,
    remaining: readable ? readable.amount - readable.paid : null,
    dueDateCaption: readable ? dueDateCaption : undefined,
    fallbackCaption: readable ? undefined : UNREADABLE_AMOUNT,
  }
}

/** El mismo cobro visto desde un link público, sin sesión. */
export function sharedReceivableCardModel(
  item: PublicReceivableShareItem,
  display: FinanceMoneyDisplay
): ReceivableCardModel {
  const pending = parseFinanceMoney(item.pending) ?? 0

  return {
    title: item.concept,
    description: `Creado ${formatCalendarDate(item.createdAt, display.locale)}`,
    tone: item.status === "PAID" ? "success" : "info",
    badge: {
      label: FINANCE_RECEIVABLE_STATUS_LABEL[item.status] ?? item.status,
      variant: FINANCE_RECEIVABLE_STATUS_VARIANT[item.status],
    },
    progress: publicShareItemProgress(item),
    currentAmount: item.paid,
    targetAmount: item.amount,
    remaining: pending > 0 ? pending : 0,
    dueDateCaption: item.dueDate
      ? `Vence ${formatCalendarDate(item.dueDate, display.locale)}`
      : undefined,
  }
}
