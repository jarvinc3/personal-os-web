"use client"

import { MailSearchIcon } from "lucide-react"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { ProposalApprovedState } from "@/src/modules/finance/product-proposals/components/proposal-approved-state"
import { ProposalInstitutionStep } from "@/src/modules/finance/product-proposals/components/proposal-institution-step"
import { ProposalInstitutionSummary } from "@/src/modules/finance/product-proposals/components/proposal-institution-summary"
import { ProposalProductStep } from "@/src/modules/finance/product-proposals/components/proposal-product-step"
import { useProposalApproval } from "@/src/modules/finance/product-proposals/hooks/use-proposal-approval"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { InstitutionPickerSheet } from "@/src/modules/finance/shared/components/pickers/institution-picker-sheet"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { usePicker } from "@/src/shared/hooks/use-picker"

type ProposalApprovalScreenProps = {
  proposalId: string
}

export function ProposalApprovalScreen({
  proposalId,
}: ProposalApprovalScreenProps) {
  return (
    <FinanceGate>
      <ProposalApprovalScreenBody proposalId={proposalId} />
    </FinanceGate>
  )
}

function ProposalApprovalScreenBody({
  proposalId,
}: ProposalApprovalScreenProps) {
  const { isEnabled } = useFinanceEnabled()
  const approval = useProposalApproval({ proposalId, isEnabled })
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "institution"
  >("none")

  usePageHeader(
    {
      variant: "secondary",
      title: "Revisar y aprobar",
      onBack: approval.backToList,
    },
    [approval.backToList]
  )

  if (approval.isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (approval.loadError) {
    return (
      <ErrorState
        message={financeLoadErrorMessage(approval.loadError)}
        onRetry={approval.refetch}
        isRetrying={approval.isFetching}
      />
    )
  }

  if (!approval.proposal) {
    return (
      <MissingRecord
        icon={MailSearchIcon}
        title="Esta propuesta ya no está pendiente"
        description="Se aprobó o se descartó en otra pantalla. Vuelve a la lista para ver las que quedan."
        backHref={APP_ROUTES.app.financeProductProposals}
        backLabel="Volver a propuestas"
      />
    )
  }

  if (approval.view.createdProductId) {
    return (
      <ProposalApprovedState
        isApproving={approval.isApproving}
        approvalError={approval.view.approvalError}
        retryId={approval.view.retryId}
        onApprove={(productId) => void approval.approveProduct(productId)}
        onBack={approval.backToList}
      />
    )
  }

  const institution = approval.view.institution
  const isInstitutionStep = approval.view.step === "institution" || !institution

  return (
    <>
      {isInstitutionStep ? (
        <ProposalInstitutionStep
          proposal={approval.proposal}
          onOpenPicker={() => openPicker("institution")}
          onCreated={approval.chooseInstitution}
          onDone={approval.backToList}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <ProposalInstitutionSummary
            institution={institution}
            onOpenPicker={() => openPicker("institution")}
          />
          <ProposalProductStep
            proposal={approval.proposal}
            institution={institution}
            institutions={approval.view.institutions}
            accounts={approval.accounts}
            display={approval.display}
            baseCurrency={approval.display.currency}
            matchedProduct={approval.view.matchedProduct}
            isApproving={approval.isApproving}
            onLink={(productId) => void approval.approveProduct(productId)}
            onDone={approval.backToList}
          />
        </div>
      )}

      <InstitutionPickerSheet
        open={picker === "institution"}
        onOpenChange={closeHandlerFor("institution")}
        institutions={approval.view.institutions}
        value={institution?.id ?? ""}
        onSelect={approval.chooseInstitutionById}
      />
    </>
  )
}
