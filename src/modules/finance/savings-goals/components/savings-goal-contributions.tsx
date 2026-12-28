"use client"

import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { Money } from "@/src/modules/finance/shared/components/money"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceSavingsGoalContribution,
  FinanceSavingsGoalMode,
} from "@/src/modules/finance/shared/types/entities.types"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import {
  BanknoteIcon,
  MoreVerticalIcon,
  PiggyBankIcon,
  PlusIcon,
} from "lucide-react"

type SavingsGoalContributionsState = {
  items: readonly FinanceSavingsGoalContribution[]
  isPending: boolean
  isError: boolean
  error: unknown
  isFetching: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onRetry: () => void
  onLoadMore: () => void
}

type SavingsGoalContributionsProps = {
  mode: FinanceSavingsGoalMode
  money: FinanceMoneyDisplay
  locale: string
  accounts: readonly FinanceAccount[]
  contributions: SavingsGoalContributionsState
  onAddContribution: () => void
  onWithdraw: () => void
  onOpenContributionMenu: (contributionId: string) => void
  menuPending: boolean
}

function accountName(
  accounts: readonly FinanceAccount[],
  accountId: string | null
): string | null {
  if (!accountId) {
    return null
  }
  return accounts.find((account) => account.id === accountId)?.name ?? null
}

function DedicatedGoalNote() {
  return (
    <div className="mx-4 rounded-3xl bg-background">
      <p className="rounded-2xl border border-border bg-card px-3 py-3 text-sm text-muted-foreground">
        El avance sigue el saldo de la cuenta. Para mover dinero, usa una
        transferencia o un movimiento.
      </p>
    </div>
  )
}

function ContributionRow({
  contribution,
  accounts,
  locale,
  money,
  menuPending,
  onOpenContributionMenu,
}: {
  contribution: FinanceSavingsGoalContribution
  accounts: readonly FinanceAccount[]
  locale: string
  money: FinanceMoneyDisplay
  menuPending: boolean
  onOpenContributionMenu: (contributionId: string) => void
}) {
  return (
    <Item variant="plain" className="border-b border-border/60 last:border-b-0">
      <ItemContent>
        <ItemTitle>
          <Money value={contribution.amount} display={money} />
        </ItemTitle>
        {contribution.notes ? (
          <ItemDescription className="truncate text-xs">
            {contribution.notes}
          </ItemDescription>
        ) : null}
      </ItemContent>
      <ItemActions>
        <ItemValue className="max-w-[45vw] truncate text-xs md:max-w-[18rem] md:text-right">
          {[
            contribution.kind === "WITHDRAWAL" ? "Retiro" : "Aporte",
            formatCalendarDate(contribution.contributedAt, locale),
            contribution.kind === "WITHDRAWAL"
              ? accountName(accounts, contribution.destinationAccountId)
              : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </ItemValue>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Opciones del aporte"
          disabled={menuPending}
          onClick={() => onOpenContributionMenu(contribution.id)}
        >
          <MoreVerticalIcon className="size-4" />
        </Button>
      </ItemActions>
    </Item>
  )
}

export function SavingsGoalContributions({
  mode,
  money,
  locale,
  accounts,
  contributions,
  onAddContribution,
  onWithdraw,
  onOpenContributionMenu,
  menuPending,
}: SavingsGoalContributionsProps) {
  if (mode === "DEDICATED") {
    return <DedicatedGoalNote />
  }

  return (
    <div className="mx-4 flex flex-col gap-3 rounded-3xl bg-background">
      <div className="flex gap-2">
        <Button className="flex-1" onClick={onAddContribution}>
          <PlusIcon />
          Agregar aporte
        </Button>
        <Button variant="outline" className="flex-1" onClick={onWithdraw}>
          <BanknoteIcon />
          Retirar
        </Button>
      </div>

      {contributions.isError ? (
        <ErrorState
          message={financeLoadErrorMessage(contributions.error)}
          onRetry={contributions.onRetry}
          isRetrying={contributions.isFetching}
        />
      ) : null}

      <AsyncRegion
        pending={contributions.isPending}
        pendingFallback={
          <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={!contributions.isError && contributions.items.length === 0}
        emptyFallback={
          <Empty className="py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PiggyBankIcon />
              </EmptyMedia>
              <EmptyTitle>Sin aportes</EmptyTitle>
              <EmptyDescription>
                Registra el primero para que el avance deje de ser un número
                escrito a mano.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      >
        {contributions.items.length > 0 ? (
          <div className="rounded-2xl border border-border bg-card">
            {contributions.items.map((contribution) => (
              <ContributionRow
                key={contribution.id}
                contribution={contribution}
                accounts={accounts}
                locale={locale}
                money={money}
                menuPending={menuPending}
                onOpenContributionMenu={onOpenContributionMenu}
              />
            ))}
          </div>
        ) : null}
        <InfiniteListSentinel
          hasNextPage={contributions.hasNextPage}
          isFetchingNextPage={contributions.isFetchingNextPage}
          onLoadMore={contributions.onLoadMore}
        />
      </AsyncRegion>
    </div>
  )
}
