"use client"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { FinanceProgressHero } from "@/src/modules/finance/shared/components/layout/progress-hero"
import { Money } from "@/src/modules/finance/shared/components/money"
import { LoanSurfaceMark } from "@/src/modules/finance/loans/components/loan-progress-card"
import { FINANCE_INSTALLMENT_FREQ_LABEL } from "@/src/modules/finance/shared/types/entities.types"
import type {
  FinanceInstitution,
  FinanceLoan,
} from "@/src/modules/finance/shared/types/entities.types"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { GlossaryHelpButton } from "@/src/modules/help"

type LoanDetailHeroProps = {
  loan: FinanceLoan
  institution: FinanceInstitution | null
  title: string
  accent: string
  money: FinanceMoneyDisplay
  locale: string
  paidOff: boolean
  progress: number
  rateLabel: string
  installmentCountLabel: string
}

export function LoanDetailHero({
  loan,
  institution,
  title,
  accent,
  money,
  locale,
  paidOff,
  progress,
  rateLabel,
  installmentCountLabel,
}: LoanDetailHeroProps) {
  return (
    <FinanceProgressHero
      accent={accent}
      media={
        <BrandLogo
          name={institution?.name ?? loan.lenderName}
          logoUrl={institution?.logoUrl}
          size={48}
        />
      }
      title={title}
      badge={{
        label: paidOff ? "Saldado" : "Activo",
        variant: paidOff ? "success" : "warning",
      }}
      subtitle={[
        FINANCE_INSTALLMENT_FREQ_LABEL[loan.installmentFreq],
        rateLabel,
        institution?.name,
      ]
        .filter(Boolean)
        .join(" · ")}
      metricLabel={
        <span className="flex items-center gap-1">
          Deuda
          <GlossaryHelpButton
            slug="deuda"
            className="text-white/70 hover:text-white"
          />
        </span>
      }
      metricValue={<Money value={loan.currentBalance} display={money} />}
      progress={progress}
      progressLabel="Cuotas pagadas"
      startCaption={installmentCountLabel}
      endCaption={
        <>
          Original <Money value={loan.originalAmount} display={money} />
        </>
      }
      footnote={
        loan.nextDueDate
          ? `Próximo pago · ${formatCalendarDate(loan.nextDueDate, locale)}`
          : undefined
      }
      decoration={<LoanSurfaceMark size="header" />}
    />
  )
}
