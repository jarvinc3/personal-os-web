"use client"

import { HashIcon, ShieldCheckIcon, WalletIcon } from "lucide-react"

import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  EmailProductProposal,
  FinanceAccount,
} from "@/src/modules/finance/shared/types/entities.types"

type ProposalCardProductProps = {
  proposal: EmailProductProposal
  accounts: readonly FinanceAccount[]
  display: FinanceMoneyDisplay
}

export function ProposalCardProduct({
  proposal,
  accounts,
  display,
}: ProposalCardProductProps) {
  if (proposal.productType === "ACCOUNT") {
    return (
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {proposal.draft.accountNumberProvided ? (
          <ShieldCheckIcon className="size-3.5 shrink-0" aria-hidden />
        ) : (
          <HashIcon className="size-3.5 shrink-0" aria-hidden />
        )}
        {proposal.draft.accountNumberProvided
          ? "Número completo guardado"
          : "Solo los últimos 4 dígitos"}
      </span>
    )
  }

  const account = accounts.find((item) => item.id === proposal.draft.accountId)
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
      <WalletIcon className="size-3.5 shrink-0" aria-hidden />
      {account ? (
        <AccountProductRow
          account={account}
          display={display}
          variant="inline"
        />
      ) : (
        <span className="truncate">
          {proposal.draft.accountId
            ? "Cuenta no disponible"
            : "Sin cuenta asociada"}
        </span>
      )}
    </span>
  )
}
