"use client"

import {
  ChevronRightIcon,
  ExternalLinkIcon,
  ReceiptIcon,
  WalletIcon,
} from "lucide-react"
import Link from "next/link"

import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import { Money } from "@/src/modules/finance/shared/components/money"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSubscription } from "@/src/modules/finance/shared/types/entities.types"
import { SubscriptionFactRow } from "@/src/modules/finance/subscriptions/components/detail/subscription-fact-row"
import { nextChargeLabel } from "@/src/modules/finance/subscriptions/lib/recurring-display"
import { paymentMethodLabel } from "@/src/modules/finance/subscriptions/lib/subscription-display"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"

type SubscriptionSummaryTabProps = {
  subscription: FinanceSubscription
  money: FinanceMoneyDisplay
}

export function SubscriptionSummaryTab({
  subscription,
  money,
}: SubscriptionSummaryTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <SummarySection title="Cobro" icon={WalletIcon}>
        <SubscriptionFactRow label="Monto">
          <span className="text-sm font-semibold tabular-nums">
            <Money value={subscription.amount} display={money} />
          </span>
        </SubscriptionFactRow>
        <SubscriptionFactRow label="Costo mensual">
          <span className="text-sm font-semibold tabular-nums">
            <Money value={subscription.monthlyEquivalent} display={money} />
          </span>
        </SubscriptionFactRow>
        <SubscriptionFactRow label="Costo anual">
          <span className="text-sm font-semibold tabular-nums">
            <Money value={subscription.annualEquivalent} display={money} />
          </span>
        </SubscriptionFactRow>
        <SubscriptionFactRow label="Próximo cobro" isLast>
          <ItemValue className="text-xs">
            {formatCalendarDate(subscription.nextBillingDate, money.locale)}
          </ItemValue>
          <span className="text-sm font-semibold tabular-nums">
            {nextChargeLabel(subscription.daysUntil)}
          </span>
        </SubscriptionFactRow>
      </SummarySection>

      <SummarySection title="Detalles" icon={ReceiptIcon} collapsible>
        <SubscriptionFactRow label="Método de pago">
          <span className="text-sm font-semibold tabular-nums">
            {paymentMethodLabel(subscription) ?? "Sin método de pago"}
          </span>
        </SubscriptionFactRow>
        <SubscriptionFactRow label="Categoría">
          <span className="text-sm font-semibold tabular-nums">
            {subscription.category ? (
              <CategoryCard
                name={subscription.category.name}
                icon={subscription.category.icon}
                color={subscription.category.color}
                isSystem={false}
                variant="chip"
              />
            ) : (
              "Sin categoría"
            )}
          </span>
        </SubscriptionFactRow>
        {subscription.trialEndsAt ? (
          <SubscriptionFactRow label="Fin de la prueba">
            <span className="text-sm font-semibold tabular-nums">
              {formatCalendarDate(subscription.trialEndsAt, money.locale)}
            </span>
          </SubscriptionFactRow>
        ) : null}
        {subscription.manageUrl ? (
          <Item
            variant="default"
            render={<Link href={subscription.manageUrl} />}
          >
            <ItemMedia variant="icon">
              <ExternalLinkIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Enlace de gestión</ItemTitle>
            </ItemContent>
            <ItemActions>
              <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
              <LinkPendingOverlay />
            </ItemActions>
          </Item>
        ) : null}
        {subscription.notes ? (
          <Item variant="plain">
            <ItemContent>
              <ItemTitle>Notas</ItemTitle>
              <ItemDescription className="truncate text-xs">
                {subscription.notes}
              </ItemDescription>
            </ItemContent>
          </Item>
        ) : null}
      </SummarySection>
    </div>
  )
}
