"use client"

import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import { CardProductRow } from "@/src/modules/finance/shared/components/product-rows/card-product-row"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { ChevronDownIcon, WalletIcon } from "lucide-react"

type DestinationTriggerProps = {
  destination: string
  accounts: FinanceAccount[]
  cards: FinanceCard[]
  display: FinanceMoneyDisplay
  disabled?: boolean
  placeholder?: string
  onClick: () => void
}

export function DestinationTrigger({
  destination,
  accounts,
  cards,
  display,
  disabled,
  placeholder = "Elige cuenta o tarjeta",
  onClick,
}: DestinationTriggerProps) {
  const target = splitLedgerTarget(destination)
  const account = accounts.find((item) => item.id === target.accountId)
  const card = cards.find((item) => item.id === target.cardId)

  if (card) {
    return (
      <div className={cn(disabled && "pointer-events-none opacity-50")}>
        <CardProductRow
          card={card}
          accounts={accounts}
          display={display}
          variant="compact"
          onPress={onClick}
        />
      </div>
    )
  }

  if (account) {
    return (
      <div className={cn(disabled && "pointer-events-none opacity-50")}>
        <AccountProductRow
          account={account}
          display={display}
          variant="compact"
          onPress={onClick}
        />
      </div>
    )
  }

  return (
    <Item
      render={<button type="button" disabled={disabled} onClick={onClick} />}
      className={cn(
        "h-14 gap-3 bg-card px-3 disabled:opacity-50",
        PRESSABLE_CLASS
      )}
    >
      <ItemMedia className="text-muted-foreground">
        <WalletIcon className="size-4" aria-hidden />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full">{placeholder}</ItemTitle>
      </ItemContent>
      <ItemActions>
        <ChevronDownIcon
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
      </ItemActions>
    </Item>
  )
}
