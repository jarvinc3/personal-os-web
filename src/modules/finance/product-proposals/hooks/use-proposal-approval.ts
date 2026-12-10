"use client"

import { useState } from "react"

import {
  chooseApprovalInstitution,
  failApproval,
  initialApprovalState,
  proposalApprovalView,
  startApproval,
  type ProposalApprovalState,
} from "@/src/modules/finance/product-proposals/lib/proposal-approval"
import { DEFAULT_PROPOSAL_STATUS } from "@/src/modules/finance/product-proposals/lib/proposal-status"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import {
  useApproveEmailProductProposal,
  useEmailProductProposals,
} from "@/src/modules/finance/shared/hooks/planning/use-email-product-proposals"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type UseProposalApprovalInput = {
  proposalId: string
  isEnabled: boolean
}

export function useProposalApproval({
  proposalId,
  isEnabled,
}: UseProposalApprovalInput) {
  const { config, formatLocale } = useFinanceEnabled()
  const proposalsQuery = useEmailProductProposals(
    isEnabled,
    DEFAULT_PROPOSAL_STATUS
  )
  const institutionsQuery = useInstitutions(isEnabled)
  const accountsQuery = useAccounts(isEnabled)
  const cardsQuery = useCards(isEnabled)
  const approveMutation = useApproveEmailProductProposal()
  const [flow, setFlow] = useState<ProposalApprovalState | null>(null)
  const backToList = useBackTo(APP_ROUTES.app.financeProductProposals)

  const proposals = proposalsQuery.data ?? []
  const institutions = institutionsQuery.data ?? []
  const accounts = accountsQuery.data ?? []
  const cards = cardsQuery.data ?? []
  const proposal = proposals.find((item) => item.id === proposalId) ?? null
  const view = proposalApprovalView({
    proposal,
    institutions,
    accounts,
    cards,
    flow,
  })
  const initialFlow = proposal
    ? initialApprovalState({ proposal, institutions })
    : null
  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  function updateFlow(
    update: (state: ProposalApprovalState) => ProposalApprovalState
  ) {
    setFlow((current) => {
      const base = current ?? initialFlow
      return base ? update(base) : current
    })
  }

  function chooseInstitution(next: FinanceInstitution) {
    updateFlow((current) => chooseApprovalInstitution(current, next))
  }

  function chooseInstitutionById(nextInstitutionId: string) {
    const selected = view.institutions.find(
      (item) => item.id === nextInstitutionId
    )
    if (selected) {
      chooseInstitution(selected)
    }
  }

  async function approveProduct(productId: string) {
    updateFlow((current) => startApproval(current, productId))
    try {
      await approveMutation.mutateAsync({ proposalId, productId })
      appToast.success({ text1: "Producto aprobado" })
      backToList()
    } catch (error) {
      updateFlow((current) => failApproval(current, financeErrorMessage(error)))
    }
  }

  return {
    proposal,
    view,
    accounts,
    display,
    isLoading:
      (proposalsQuery.isPending && !proposalsQuery.data) ||
      (institutionsQuery.isPending && !institutionsQuery.data),
    loadError: proposalsQuery.error,
    isFetching: proposalsQuery.isFetching,
    isApproving: approveMutation.isPending,
    backToList,
    chooseInstitution,
    chooseInstitutionById,
    approveProduct,
    refetch: () => void proposalsQuery.refetch(),
  }
}
