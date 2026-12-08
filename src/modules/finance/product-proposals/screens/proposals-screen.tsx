"use client"

import { InfoIcon } from "lucide-react"

import { ProposalCardList } from "@/src/modules/finance/product-proposals/components/proposal-card-list"
import { ProposalDiscardDialog } from "@/src/modules/finance/product-proposals/components/proposal-discard-dialog"
import { ProposalDiscoverySection } from "@/src/modules/finance/product-proposals/components/proposal-discovery-section"
import { ProposalFiltersSheet } from "@/src/modules/finance/product-proposals/components/proposal-filters-sheet"
import { ProposalStatusRow } from "@/src/modules/finance/product-proposals/components/proposal-status-row"
import { useProductProposals } from "@/src/modules/finance/product-proposals/hooks/use-product-proposals"
import { PROPOSAL_EMPTY_COPY } from "@/src/modules/finance/product-proposals/lib/proposal-status"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"

export function ProductProposalsScreen() {
  return (
    <FinanceGate>
      <ProductProposalsScreenBody />
    </FinanceGate>
  )
}

function ProductProposalsScreenBody() {
  const { isEnabled } = useFinanceEnabled()
  const proposals = useProductProposals(isEnabled)
  const filtersSheet = useSheetParam(FINANCE_SHEET_KEYS.proposalFilters)
  const handleBack = useBackTo(APP_ROUTES.app.financeProducts)

  usePageHeader(
    {
      variant: "secondary",
      title: "Detectados en correos",
      onBack: handleBack,
    },
    [handleBack]
  )

  if (proposals.unavailable) {
    return (
      <Alert>
        <InfoIcon aria-hidden />
        <AlertTitle>Solo disponible en desarrollo</AlertTitle>
        <AlertDescription>
          Las propuestas de productos detectados en correos se habilitan cuando
          el entorno las tiene activas. Aquí no hay nada que revisar.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <ProposalDiscoverySection
        discovery={proposals.discovery}
        limitNote={proposals.limitNote}
        isSearching={proposals.isDiscovering}
        onDiscover={() => void proposals.runDiscovery()}
      />

      <ProposalStatusRow
        status={proposals.status}
        onOpen={() => filtersSheet.setOpen(true)}
      />

      <ProposalCardList
        proposals={proposals.proposals}
        shown={proposals.shown}
        accounts={proposals.accounts}
        display={proposals.display}
        discardingId={proposals.discardingId}
        query={proposals.query}
        emptyCopy={PROPOSAL_EMPTY_COPY[proposals.status]}
        onDiscard={proposals.setPendingDiscardId}
        onShowMore={proposals.showMore}
      />

      <ProposalFiltersSheet
        open={filtersSheet.open}
        onOpenChange={filtersSheet.setOpen}
        status={proposals.status}
        onChange={proposals.changeStatus}
      />

      <ProposalDiscardDialog
        proposal={proposals.pendingDiscard}
        isPending={proposals.isDiscarding}
        onDismiss={() => proposals.setPendingDiscardId(null)}
        onConfirm={() => void proposals.discardPending()}
      />
    </div>
  )
}
