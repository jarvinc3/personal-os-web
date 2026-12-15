import type { ReactNode } from "react"
import {
  ArrowDownLeftIcon,
  ArrowRightLeftIcon,
  ArrowUpRightIcon,
  type LucideIcon,
} from "lucide-react"

import { FinanceHero } from "@/src/modules/finance/shared/components/layout/finance-hero"
import { FinanceHeroActions } from "@/src/modules/finance/shared/components/layout/finance-hero-actions"
import { FinanceHeroHeading } from "@/src/modules/finance/shared/components/layout/finance-hero-heading"
import { FinanceHeroShortcut } from "@/src/modules/finance/shared/components/layout/finance-hero-shortcut"
import { FinanceHeroTotal } from "@/src/modules/finance/shared/components/layout/finance-hero-total"

type FinancePlanningHeroProps = {
  tabLabel: string
  tabIcon: LucideIcon
  tabColor: string
  totalAmount: ReactNode
  sendHref: string
  receiveHref: string
  transferHref: string
  className?: string
}

export function FinancePlanningHero({
  tabLabel,
  tabIcon: TabIcon,
  tabColor,
  totalAmount,
  sendHref,
  receiveHref,
  transferHref,
  className,
}: FinancePlanningHeroProps) {
  return (
    <FinanceHero className={className}>
      <FinanceHeroHeading
        label={tabLabel}
        icon={
          <TabIcon className="size-5" style={{ color: tabColor }} aria-hidden />
        }
      />

      <FinanceHeroTotal>{totalAmount}</FinanceHeroTotal>

      <FinanceHeroActions>
        <FinanceHeroShortcut
          href={sendHref}
          icon={ArrowUpRightIcon}
          label="Gasto"
          tone="danger"
        />
        <FinanceHeroShortcut
          href={receiveHref}
          icon={ArrowDownLeftIcon}
          label="Ingreso"
          tone="success"
        />
        <FinanceHeroShortcut
          href={transferHref}
          icon={ArrowRightLeftIcon}
          label="Transferir"
          tone="info"
        />
      </FinanceHeroActions>
    </FinanceHero>
  )
}
