"use client"

import { FinanceProgressHero } from "@/src/modules/finance/shared/components/layout/progress-hero"
import { Money } from "@/src/modules/finance/shared/components/money"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  FINANCE_RECEIVABLE_STATUS_LABEL,
  FINANCE_RECEIVABLE_STATUS_VARIANT,
  type FinanceReceivable,
} from "@/src/modules/finance/shared/types/entities.types"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import { HandshakeIcon } from "lucide-react"

type ReceivableDetailHeroProps = {
  receivable: FinanceReceivable
  money: FinanceMoneyDisplay
  locale: string
  progress: number
  outstanding: number
}

export function ReceivableDetailHero({
  receivable,
  money,
  locale,
  progress,
  outstanding,
}: ReceivableDetailHeroProps) {
  return (
    <FinanceProgressHero
      accent={ACCENT_FALLBACK_COLOR}
      media={
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/20">
          <HandshakeIcon className="size-6" />
        </span>
      }
      title={receivable.debtorName}
      badge={{
        label: FINANCE_RECEIVABLE_STATUS_LABEL[receivable.status],
        variant: FINANCE_RECEIVABLE_STATUS_VARIANT[receivable.status],
      }}
      subtitle={receivable.description ?? undefined}
      metricLabel="Cobrado"
      metricValue={<Money value={receivable.paidAmount} display={money} />}
      progress={progress}
      progressLabel="Cobrado del total"
      startCaption={`${Math.round(progress)}% cobrado`}
      endCaption={
        <>
          Total <Money value={receivable.amount} display={money} />
        </>
      }
      footnote={
        outstanding > 0 ? (
          <>
            Queda por cobrar <Money value={outstanding} display={money} />
            {receivable.dueDate
              ? ` · vence ${formatCalendarDate(receivable.dueDate, locale)}`
              : ""}
          </>
        ) : undefined
      }
    />
  )
}
