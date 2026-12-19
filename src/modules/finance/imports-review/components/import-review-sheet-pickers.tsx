"use client"

import type { ImportReviewPicker } from "@/src/modules/finance/imports-review/hooks/use-import-review-selection"
import type { ImportReviewDestinationPlan } from "@/src/modules/finance/imports-review/lib/import-review-actions"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

type ImportReviewPickerKey = Exclude<ImportReviewPicker, "none">

type ImportReviewSheetPickersProps = {
  picker: ImportReviewPicker
  closeHandlerFor: (picker: ImportReviewPickerKey) => (open: boolean) => void
  destinationKind: ImportReviewDestinationPlan["kind"]
  catalog: {
    institutions: FinanceInstitution[]
    accounts: FinanceAccount[]
    cards: FinanceCard[]
  }
  display: FinanceMoneyDisplay
  onSelectDestination: (value: string) => void
  onSelectCard: (value: string) => void
  onSelectAccount: (value: string) => void
}

export function ImportReviewSheetPickers({
  picker,
  closeHandlerFor,
  destinationKind,
  catalog,
  display,
  onSelectDestination,
  onSelectCard,
  onSelectAccount,
}: ImportReviewSheetPickersProps) {
  const showDestination = destinationKind === "ledger"
  const showCard =
    destinationKind === "card" || destinationKind === "card-payment"
  const showAccount =
    destinationKind === "account" || destinationKind === "card-payment"

  return (
    <>
      {showDestination ? (
        <DestinationPickerSheet
          open={picker === "destination"}
          onOpenChange={closeHandlerFor("destination")}
          institutions={catalog.institutions}
          accounts={catalog.accounts}
          cards={catalog.cards}
          display={display}
          onSelect={onSelectDestination}
        />
      ) : null}

      {showCard ? (
        <DestinationPickerSheet
          open={picker === "card"}
          onOpenChange={closeHandlerFor("card")}
          institutions={catalog.institutions}
          accounts={[]}
          cards={catalog.cards}
          display={display}
          onSelect={onSelectCard}
        />
      ) : null}

      {showAccount ? (
        <DestinationPickerSheet
          open={picker === "account"}
          onOpenChange={closeHandlerFor("account")}
          institutions={catalog.institutions}
          accounts={catalog.accounts}
          cards={[]}
          accountsOnly
          display={display}
          onSelect={onSelectAccount}
        />
      ) : null}
    </>
  )
}
