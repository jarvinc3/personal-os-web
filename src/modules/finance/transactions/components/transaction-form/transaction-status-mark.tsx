import {
  FINANCE_TRANSACTION_STATUS_LABEL,
  type FinanceTransactionStatus,
} from "@/src/modules/finance/shared/types/entities.types"
import { cn } from "@/src/shared/lib/utils"
import {
  BanIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClockIcon,
  Undo2Icon,
  type LucideIcon,
} from "lucide-react"

export type TransactionStatusMarkMeta = {
  icon: LucideIcon
  className: string
  token: string
}

const STATUS_MARK: Record<FinanceTransactionStatus, TransactionStatusMarkMeta> =
  {
    CONFIRMED: {
      icon: CircleCheckIcon,
      className: "text-success",
      token: "var(--success)",
    },
    PENDING: {
      icon: ClockIcon,
      className: "text-warning",
      token: "var(--warning)",
    },
    DECLINED: {
      icon: CircleXIcon,
      className: "text-destructive",
      token: "var(--destructive)",
    },
    CANCELLED: {
      icon: BanIcon,
      className: "text-muted-foreground",
      token: "var(--muted-foreground)",
    },
    REVERSED: {
      icon: Undo2Icon,
      className: "text-info",
      token: "var(--info)",
    },
  }

/** Icono y tono semántico del estado: una sola fuente para chips y marcas. */
export function transactionStatusMark(
  status: FinanceTransactionStatus
): TransactionStatusMarkMeta {
  return STATUS_MARK[status]
}

export function TransactionStatusMark({
  status,
}: {
  status: FinanceTransactionStatus
}) {
  const mark = transactionStatusMark(status)
  const Icon = mark.icon
  const label = FINANCE_TRANSACTION_STATUS_LABEL[status]

  return (
    <span
      title={label}
      role="img"
      className="inline-flex shrink-0"
      aria-label={label}
    >
      <Icon className={cn("size-4", mark.className)} aria-hidden />
    </span>
  )
}
