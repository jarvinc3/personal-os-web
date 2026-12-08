"use client"

import { AccountSheet } from "@/src/modules/finance/catalog"
import { CardForm } from "@/src/modules/finance/cards"
import { ProposalMatchedProduct } from "@/src/modules/finance/product-proposals/components/proposal-matched-product"
import {
  accountApprovalPrefill,
  cardApprovalPrefill,
  type MatchedApprovalProduct,
} from "@/src/modules/finance/product-proposals/lib/proposal-approval"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  EmailProductProposal,
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

type ProposalProductStepProps = {
  proposal: EmailProductProposal
  institution: FinanceInstitution
  institutions: FinanceInstitution[]
  accounts: FinanceAccount[]
  display: FinanceMoneyDisplay
  baseCurrency: string
  matchedProduct: MatchedApprovalProduct | null
  isApproving: boolean
  onLink: (productId: string) => void
  onDone: () => void
}

export function ProposalProductStep({
  proposal,
  institution,
  institutions,
  accounts,
  display,
  baseCurrency,
  matchedProduct,
  isApproving,
  onLink,
  onDone,
}: ProposalProductStepProps) {
  if (matchedProduct) {
    return (
      <ProposalMatchedProduct
        matchedProduct={matchedProduct}
        institutionName={institution.name}
        accounts={accounts}
        display={display}
        isApproving={isApproving}
        onLink={onLink}
      />
    )
  }

  if (proposal.productType === "ACCOUNT") {
    return (
      <AccountSheet
        open
        onOpenChange={(open) => {
          if (!open) {
            onDone()
          }
        }}
        account={null}
        institutions={institutions}
        selectedInstitutionId={institution.id}
        defaultCurrency={proposal.draft.currency || baseCurrency}
        defaultInstitutionId={institution.id}
        prefill={accountApprovalPrefill(proposal)}
        lastFourOnly
        excludeCash
        onCreated={(account) => void onLink(account.id)}
      />
    )
  }

  return (
    <CardForm
      card={null}
      institutions={institutions}
      accounts={accounts}
      selectedInstitutionId={institution.id}
      defaultCurrency={proposal.draft.currency || baseCurrency}
      defaultInstitutionId={institution.id}
      prefill={cardApprovalPrefill(proposal)}
      display={display}
      onDone={onDone}
      onCreated={(card) => void onLink(card.id)}
    />
  )
}
