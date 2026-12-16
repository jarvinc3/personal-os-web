"use client"

import { MailSearchIcon } from "lucide-react"
import { useRouter } from "next/navigation"

import { ProposalCard } from "@/src/modules/finance/product-proposals/components/proposal-card"
import { buildProposalActions } from "@/src/modules/finance/product-proposals/components/proposal-actions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type {
  EmailProductProposal,
  FinanceAccount,
} from "@/src/modules/finance/shared/types/entities.types"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type ProposalQueryState = {
  isPending: boolean
  hasData: boolean
  hasError: boolean
  error: unknown
  isFetching: boolean
  onRetry: () => void
}

type ProposalCardListProps = {
  proposals: readonly EmailProductProposal[]
  shown: readonly EmailProductProposal[]
  accounts: readonly FinanceAccount[]
  display: FinanceMoneyDisplay
  discardingId: string | null
  query: ProposalQueryState
  emptyCopy: { title: string; description: string }
  onDiscard: (proposalId: string) => void
  onShowMore: () => void
}

const PROPOSAL_SKELETON_COUNT = 3

export function ProposalCardList({
  proposals,
  shown,
  accounts,
  display,
  discardingId,
  query,
  emptyCopy,
  onDiscard,
  onShowMore,
}: ProposalCardListProps) {
  const router = useRouter()

  return (
    <>
      {query.hasError ? (
        <ErrorState
          message={financeLoadErrorMessage(query.error)}
          onRetry={query.onRetry}
          isRetrying={query.isFetching}
        />
      ) : null}

      <AsyncRegion
        pending={query.isPending && !query.hasData}
        pendingFallback={
          <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
            {Array.from({ length: PROPOSAL_SKELETON_COUNT }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={proposals.length === 0}
        emptyFallback={
          <Empty className="py-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MailSearchIcon />
              </EmptyMedia>
              <EmptyTitle>{emptyCopy.title}</EmptyTitle>
              <EmptyDescription>{emptyCopy.description}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      >
        <div className="flex flex-col gap-2">
          {shown.map((proposal) => {
            const reviewHref = APP_ROUTES.app.financeProductProposalApproval(
              proposal.id
            )
            return (
              <RowActionSurface
                key={proposal.id}
                actions={buildProposalActions({
                  proposal,
                  discarding: discardingId === proposal.id,
                  onReview: () => router.push(reviewHref),
                  onDiscard: () => onDiscard(proposal.id),
                })}
              >
                <ProposalCard
                  proposal={proposal}
                  accounts={accounts}
                  display={display}
                  locale={display.locale}
                  reviewHref={reviewHref}
                />
              </RowActionSurface>
            )
          })}
        </div>
        <InfiniteListSentinel
          hasNextPage={shown.length < proposals.length}
          isFetchingNextPage={false}
          onLoadMore={onShowMore}
        />
      </AsyncRegion>
    </>
  )
}
