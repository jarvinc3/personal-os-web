"use client"

import { MailSearchIcon } from "lucide-react"

import { useEmailProductProposals } from "@/src/modules/finance/shared/hooks/planning/use-email-product-proposals"
import { isProposalEndpointUnavailable } from "@/src/modules/finance/product-proposals/lib/proposal-error"
import { DEFAULT_PROPOSAL_STATUS } from "@/src/modules/finance/product-proposals/lib/proposal-status"
import { FinanceHeroShortcut } from "@/src/modules/finance/shared/components/layout/finance-hero-shortcut"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type ProposalsEntryProps = {
  isEnabled: boolean
}

/**
 * Atajo del grupo de Productos a las propuestas del correo. Se esconde cuando
 * no hay pendientes o cuando el back no tiene los endpoints (producción).
 */
export function ProposalsEntry({ isEnabled }: ProposalsEntryProps) {
  const proposalsQuery = useEmailProductProposals(
    isEnabled,
    DEFAULT_PROPOSAL_STATUS
  )

  if (isProposalEndpointUnavailable(proposalsQuery.error)) {
    return null
  }

  const pending = proposalsQuery.data?.length ?? 0
  if (pending === 0) {
    return null
  }

  return (
    <FinanceHeroShortcut
      href={APP_ROUTES.app.financeProductProposals}
      icon={MailSearchIcon}
      label="Propuestas"
      count={pending}
    />
  )
}
