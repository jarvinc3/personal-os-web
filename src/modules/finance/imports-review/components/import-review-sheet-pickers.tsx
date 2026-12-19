"use client"

import { ImportReviewOriginalSheet } from "@/src/modules/finance/imports-review/components/import-review-original-sheet"
import type { ImportReviewPicker } from "@/src/modules/finance/imports-review/hooks/use-import-review-selection"
import type { ImportReviewDestinationPlan } from "@/src/modules/finance/imports-review/lib/import-review-actions"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceInstitution,
  FinanceTransaction,
  ImportReviewCandidate,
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
    categories: readonly FinanceCategory[]
  }
  original: {
    candidate: ImportReviewCandidate
    onSelect: (transaction: FinanceTransaction) => void
  } | null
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
  original,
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
  const creditCards = catalog.cards.filter((card) => card.type === "CREDIT")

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
          cards={creditCards}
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

      {original ? (
        <ImportReviewOriginalSheet
          open={picker === "original"}
          onOpenChange={closeHandlerFor("original")}
          candidate={original.candidate}
          categories={catalog.categories}
          display={display}
          onSelect={original.onSelect}
        />
      ) : null}
    </>
  )
}
