"use client"

import { EntitySurface } from "@/src/modules/finance/shared/components/entity-surface"
import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { Money } from "@/src/modules/finance/shared/components/money"
import { PlanningProgressCard } from "@/src/modules/finance/shared/components/planning-progress-card"
import type { PlanningProgressVariant } from "@/src/modules/finance/shared/components/planning-progress-card"
import { countLabel } from "@/src/modules/finance/shared/lib/catalog/count-label"
import { formatRatePercentLabel } from "@/src/modules/finance/shared/lib/catalog/interest-rate"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { loanProgressSummary } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import {
  FINANCE_INSTALLMENT_FREQ_LABEL,
  type FinanceLoan,
} from "@/src/modules/finance/shared/types/entities.types"
import { Badge } from "@/src/shared/components/ui/badge"
import { cn } from "@/src/shared/lib/utils"
import { CalendarDaysIcon } from "lucide-react"

type LoanProgressCardProps = {
  loan: FinanceLoan
  display: FinanceMoneyDisplay
  institution?: {
    name: string
    logoUrl?: string | null
    color?: string | null
  } | null
  href?: string
  onPress?: () => void
  selected?: boolean
  disabled?: boolean
  /** Variante de la card; la galería /settings/appearance/cards la pinta (#272). */
  variant?: PlanningProgressVariant
}

export function LoanSurfaceMark({
  tinted = true,
  size = "card",
}: {
  tinted?: boolean
  size?: "card" | "header"
}) {
  const header = size === "header"
  return (
    <EntitySurface
      shape="triangles"
      size={header ? "lg" : "md"}
      tinted={tinted}
    />
  )
}

export function LoanProgressCard({
  loan,
  display,
  institution,
  href,
  onPress,
  selected = false,
  disabled = false,
  variant = "full",
}: LoanProgressCardProps) {
  const money = { ...display, currency: loan.currency }
  const { paidOff, progress } = loanProgressSummary(loan)
  const rateLabel = formatRatePercentLabel(loan.interestRate)
  const rateBadge = rateLabel === "Sin tasa" ? rateLabel : `${rateLabel} anual`
  const title = loan.name?.trim() || loan.lenderName
  const surfaceColor = institution?.color || null
  const tinted = Boolean(surfaceColor)
  const pillClass = tinted
    ? "border-transparent bg-white/15 text-white"
    : undefined
  const logoSize = variant === "full" ? 34 : variant === "compact" ? 22 : 16

  return (
    <PlanningProgressCard
      title={title}
      surfaceColor={surfaceColor}
      decoration={<LoanSurfaceMark tinted={tinted} />}
      description={
        <span className="mt-1 flex flex-wrap items-center gap-1">
          <Badge variant="info" className={pillClass}>
            {FINANCE_INSTALLMENT_FREQ_LABEL[loan.installmentFreq]}
          </Badge>
          <Badge
            variant={rateLabel === "Sin tasa" ? "success" : "warning"}
            className={pillClass}
          >
            {rateBadge}
          </Badge>
        </span>
      }
      leading={
        <BrandLogo
          name={institution?.name ?? loan.lenderName}
          logoUrl={institution?.logoUrl}
          size={logoSize}
        />
      }
      tone={paidOff ? "success" : "warning"}
      badge={{
        label: paidOff ? "Saldado" : "Activo",
        variant: paidOff ? "success" : "warning",
      }}
      progress={progress}
      currentHint="Deuda"
      currentLabel={<Money value={loan.currentBalance} display={money} />}
      progressHint="pagado"
      targetHint="Original"
      targetLabel={<Money value={loan.originalAmount} display={money} />}
      caption={
        <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span>
            {`${loan.paidInstallments}/${countLabel(loan.totalInstallments, "installment")}`}
          </span>
          {loan.nextDueDate ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 font-medium",
                tinted ? "text-white/80" : "text-foreground/80"
              )}
            >
              <CalendarDaysIcon className="size-3.5 shrink-0" aria-hidden />
              Próximo pago ·{" "}
              {formatCalendarDate(loan.nextDueDate, display.locale)}
            </span>
          ) : null}
        </span>
      }
      href={href}
      onPress={onPress}
      selection={selected ? { selected } : undefined}
      selected={selected}
      disabled={disabled}
      variant={variant}
    />
  )
}
