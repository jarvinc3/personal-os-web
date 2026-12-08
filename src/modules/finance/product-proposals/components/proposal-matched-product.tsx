"use client"

import { CreditCardIcon, Link2Icon, WalletIcon } from "lucide-react"

import type { MatchedApprovalProduct } from "@/src/modules/finance/product-proposals/lib/proposal-approval"
import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import { CardProductRow } from "@/src/modules/finance/shared/components/product-rows/card-product-row"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"

type ProposalMatchedProductProps = {
  matchedProduct: MatchedApprovalProduct
  institutionName: string
  accounts: readonly FinanceAccount[]
  display: FinanceMoneyDisplay
  isApproving: boolean
  onLink: (productId: string) => void
}

export function ProposalMatchedProduct({
  matchedProduct,
  institutionName,
  accounts,
  display,
  isApproving,
  onLink,
}: ProposalMatchedProductProps) {
  return (
    <SummarySection
      title="Producto existente"
      icon={matchedProduct.account ? WalletIcon : CreditCardIcon}
    >
      {matchedProduct.account ? (
        <AccountProductRow account={matchedProduct.account} display={display} />
      ) : null}
      {matchedProduct.card ? (
        <CardProductRow
          card={matchedProduct.card}
          accounts={accounts}
          display={display}
        />
      ) : null}
      <p className="px-1 text-sm text-muted-foreground">
        Ya existe con estos datos en {institutionName}. Vincúlalo para cerrar la
        propuesta sin crear otro.
      </p>
      <Button
        type="button"
        className="w-full"
        disabled={isApproving}
        onClick={() => onLink(matchedProduct.id)}
      >
        <Link2Icon className="size-4 shrink-0" aria-hidden />
        Vincular a producto existente
      </Button>
    </SummarySection>
  )
}
