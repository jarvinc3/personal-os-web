"use client"

import { CreditCardIcon, WalletIcon } from "lucide-react"

import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import { CardProductRow } from "@/src/modules/finance/shared/components/product-rows/card-product-row"
import { buildDestinationPickerGroups } from "@/src/modules/finance/shared/lib/accounts/destination-picker"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"
import type { useTabsBehavior } from "@/src/shared/hooks/use-tabs-behavior"

export type DestinationPickerGroup = ReturnType<
  typeof buildDestinationPickerGroups
>[number]

export type InstitutionDestinationGroup = Extract<
  DestinationPickerGroup,
  { kind: "institution" }
>

type DestinationPickerDrilldownProps = {
  group: InstitutionDestinationGroup
  accounts: FinanceAccount[]
  display: FinanceMoneyDisplay
  excludeTarget: string | null
  accountsOnly: boolean
  tabs: ReturnType<typeof useTabsBehavior>
  onChoose: (destination: string) => void
}

export function DestinationPickerDrilldown({
  group,
  accounts,
  display,
  excludeTarget,
  accountsOnly,
  tabs,
  onChoose,
}: DestinationPickerDrilldownProps) {
  return (
    <Tabs {...tabs}>
      <TabsList className="h-auto w-full rounded-2xl p-1">
        <TabsTrigger value="accounts" className="rounded-xl px-3 py-2">
          Cuentas
        </TabsTrigger>
        {accountsOnly ? null : (
          <TabsTrigger value="cards" className="rounded-xl px-3 py-2">
            Tarjetas
          </TabsTrigger>
        )}
      </TabsList>
      <TabsContent value="accounts" className="flex flex-col gap-2">
        {group.accounts.length === 0 ? (
          <Empty className="py-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <WalletIcon />
              </EmptyMedia>
              <EmptyTitle>Sin cuentas</EmptyTitle>
              <EmptyDescription>
                Esta institución no tiene cuentas.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          group.accounts.map((account) => {
            const target = encodeLedgerTarget("account", account.id)
            return (
              <AccountProductRow
                key={account.id}
                account={account}
                display={display}
                disabled={target === excludeTarget}
                onPress={() => onChoose(target)}
              />
            )
          })
        )}
      </TabsContent>
      {accountsOnly ? null : (
        <TabsContent value="cards" className="flex flex-col gap-2">
          {group.cards.length === 0 ? (
            <Empty className="py-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CreditCardIcon />
                </EmptyMedia>
                <EmptyTitle>Sin tarjetas</EmptyTitle>
                <EmptyDescription>
                  Esta institución no tiene tarjetas.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            group.cards.map((card) => {
              const target = encodeLedgerTarget("card", card.id)
              return (
                <CardProductRow
                  key={card.id}
                  card={card}
                  accounts={accounts}
                  display={display}
                  disabled={target === excludeTarget}
                  onPress={() => onChoose(target)}
                />
              )
            })
          )}
        </TabsContent>
      )}
    </Tabs>
  )
}
