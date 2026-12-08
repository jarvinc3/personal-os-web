"use client"

import { InstitutionWalletCard } from "@/src/modules/finance/products/components/institution-wallet-card"
import {
  buildCashCardFromAccount,
  buildInstitutionCardFromCatalog,
} from "@/src/modules/finance/products/lib/institution-card"
import type { DestinationPickerGroup } from "@/src/modules/finance/shared/components/pickers/destination-picker-drilldown"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"

type DestinationPickerGroupsProps = {
  groups: DestinationPickerGroup[]
  accountsOnly: boolean
  excludeTarget: string | null
  onChoose: (destination: string) => void
  onDrillInto: (institutionId: string) => void
}

export function DestinationPickerGroups({
  groups,
  accountsOnly,
  excludeTarget,
  onChoose,
  onDrillInto,
}: DestinationPickerGroupsProps) {
  return (
    <div className="flex flex-col gap-2">
      {groups.map((group) =>
        group.kind === "cash" ? (
          <InstitutionWalletCard
            key={`cash:${group.id}`}
            card={buildCashCardFromAccount(group.account)}
            variant="compact"
            detail="none"
            disabled={
              encodeLedgerTarget("account", group.account.id) === excludeTarget
            }
            onPress={() =>
              onChoose(encodeLedgerTarget("account", group.account.id))
            }
          />
        ) : (
          <InstitutionWalletCard
            key={`institution:${group.id}`}
            card={buildInstitutionCardFromCatalog({
              institution: group.institution,
              counts: accountsOnly
                ? { accounts: group.accounts.length }
                : {
                    accounts: group.accounts.length,
                    cards: group.cards.length,
                  },
            })}
            variant="compact"
            detail="counts"
            onPress={() => onDrillInto(group.id)}
          />
        )
      )}
    </div>
  )
}
