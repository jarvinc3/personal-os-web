import type { ReceivableFormValues } from "@/src/modules/finance/receivables/lib/receivable-form"
import { formatPlanningDate } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"

export function toReceivableFormValues(
  receivable: FinanceReceivable | null,
  defaultCurrency: string
): ReceivableFormValues {
  return {
    debtorName: receivable?.debtorName ?? "",
    description: receivable?.description ?? "",
    amount: receivable?.amount ?? "",
    paidAmount: receivable?.paidAmount ?? "",
    status: receivable?.status ?? "PENDING",
    currency: receivable?.currency ?? defaultCurrency,
    dueDate: formatPlanningDate(receivable?.dueDate),
  }
}
