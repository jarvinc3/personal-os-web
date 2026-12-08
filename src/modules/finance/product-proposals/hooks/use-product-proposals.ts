"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"

import { sortProposalsForReview } from "@/src/modules/finance/product-proposals/lib/proposal-approval"
import { discoveryLimitNote } from "@/src/modules/finance/product-proposals/lib/discovery-summary"
import { isProposalEndpointUnavailable } from "@/src/modules/finance/product-proposals/lib/proposal-error"
import {
  proposalStatusFromSearchParams,
  withProposalStatus,
} from "@/src/modules/finance/product-proposals/lib/proposal-status"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import {
  useDiscardEmailProductProposal,
  useDiscoverEmailProductProposals,
  useEmailProductProposals,
} from "@/src/modules/finance/shared/hooks/planning/use-email-product-proposals"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type {
  EmailProductProposalDiscovery,
  EmailProductProposalStatus,
} from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

/** Propuestas que se montan de entrada; el resto entra al bajar. */
const PROPOSALS_PAGE_SIZE = 12

export function useProductProposals(isEnabled: boolean) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { config, formatLocale } = useFinanceEnabled()
  const status = proposalStatusFromSearchParams(searchParams)
  const [discovery, setDiscovery] =
    useState<EmailProductProposalDiscovery | null>(null)
  const [discardingId, setDiscardingId] = useState<string | null>(null)
  const [pendingDiscardId, setPendingDiscardId] = useState<string | null>(null)
  const [visibleCount, setVisibleCount] = useState(PROPOSALS_PAGE_SIZE)

  const proposalsQuery = useEmailProductProposals(isEnabled, status)
  const accountsQuery = useAccounts(isEnabled)
  const discoverMutation = useDiscoverEmailProductProposals()
  const discardMutation = useDiscardEmailProductProposal()

  const proposals = proposalsQuery.data ?? []
  const shown = sortProposalsForReview(proposals).slice(0, visibleCount)
  const pendingDiscard =
    proposals.find((proposal) => proposal.id === pendingDiscardId) ?? null
  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  function changeStatus(next: EmailProductProposalStatus) {
    setVisibleCount(PROPOSALS_PAGE_SIZE)
    const query = withProposalStatus(searchParams.toString(), next)
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    })
  }

  function showMore() {
    setVisibleCount((current) => current + PROPOSALS_PAGE_SIZE)
  }

  async function runDiscovery() {
    try {
      const discoveryResult = await discoverMutation.mutateAsync()
      setDiscovery(discoveryResult)
      appToast.success({ text1: "Búsqueda terminada" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function discardPending() {
    if (!pendingDiscard) {
      return
    }
    setDiscardingId(pendingDiscard.id)
    try {
      await discardMutation.mutateAsync(pendingDiscard.id)
      appToast.success({ text1: "Propuesta descartada" })
      setPendingDiscardId(null)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    } finally {
      setDiscardingId(null)
    }
  }

  return {
    status,
    proposals,
    shown,
    accounts: accountsQuery.data ?? [],
    display,
    discovery,
    limitNote: discovery ? discoveryLimitNote(discovery) : null,
    unavailable: isProposalEndpointUnavailable(proposalsQuery.error),
    pendingDiscard,
    discardingId,
    isDiscovering: discoverMutation.isPending,
    isDiscarding: discardMutation.isPending,
    query: {
      isPending: proposalsQuery.isPending,
      hasData: Boolean(proposalsQuery.data),
      hasError: proposalsQuery.isError,
      error: proposalsQuery.error,
      isFetching: proposalsQuery.isFetching,
      onRetry: () => void proposalsQuery.refetch(),
    },
    changeStatus,
    runDiscovery,
    discardPending,
    showMore,
    setPendingDiscardId,
  }
}
