"use client"

import {
  CalendarIcon,
  CreditCardIcon,
  LinkIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react"

import { ImportReviewDetails } from "@/src/modules/finance/imports-review/components/import-review-details"
import { ImportReviewDiscardDialog } from "@/src/modules/finance/imports-review/components/import-review-discard-dialog"
import { ImportReviewResolutionFields } from "@/src/modules/finance/imports-review/components/import-review-resolution-fields"
import { ImportReviewSheetFooter } from "@/src/modules/finance/imports-review/components/import-review-sheet-footer"
import { ImportReviewSheetPickers } from "@/src/modules/finance/imports-review/components/import-review-sheet-pickers"
import { useImportReviewResolution } from "@/src/modules/finance/imports-review/hooks/use-import-review-resolution"
import {
  importReviewPrimaryLabel,
  type ImportReviewPrimaryAction,
} from "@/src/modules/finance/imports-review/lib/import-review-actions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { ImportReviewItem } from "@/src/modules/finance/shared/types/entities.types"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

const PRIMARY_ICONS: Record<ImportReviewPrimaryAction, LucideIcon> = {
  CONFIRM_CARD_PAYMENT: CreditCardIcon,
  SET_DESTINATION: WalletIcon,
  SET_DATE: CalendarIcon,
  LINK_REVERSAL: LinkIcon,
}

type ImportReviewSheetContentProps = {
  item: ImportReviewItem
  display: FinanceMoneyDisplay
  onClose: () => void
}

export function ImportReviewSheetContent({
  item,
  display,
  onClose,
}: ImportReviewSheetContentProps) {
  const sheet = useImportReviewResolution(item, onClose)
  const primaryLabel = importReviewPrimaryLabel(sheet.plan)
  const primaryAction = sheet.plan.primaryAction
  const primary =
    primaryAction && primaryLabel
      ? {
          label: primaryLabel,
          icon: PRIMARY_ICONS[primaryAction],
          disabled: sheet.primaryBody?.ok !== true,
          onClick: () => void sheet.runPrimary(),
        }
      : null
  const values = {
    date: sheet.date,
    destination: sheet.destination,
    card: sheet.card,
    account: sheet.account,
    originalTransaction: sheet.originalTransaction,
    onDateChange: sheet.setDate,
  }
  const actions = {
    openDestination: () => sheet.picker.openPicker("destination"),
    openCard: () => sheet.picker.openPicker("card"),
    openAccount: () => sheet.picker.openPicker("account"),
    openOriginal: () => sheet.picker.openPicker("original"),
  }
  const catalog = {
    accounts: sheet.accounts,
    cards: sheet.cards,
    categories: sheet.categories,
  }

  return (
    <>
      <SheetHeader
        title="Import en revisión"
        description="Revisa los datos y completa lo que falta para importarlo."
        onClose={onClose}
      />
      <SheetBody>
        <ImportReviewDetails
          item={item}
          reason={sheet.effectiveReason}
          isStillPending={sheet.pendingFailure !== null}
          display={display}
        />
        <ImportReviewResolutionFields
          plan={sheet.plan}
          values={values}
          actions={actions}
          catalog={catalog}
          display={display}
          disabled={sheet.isPending}
        />
      </SheetBody>
      <ImportReviewSheetFooter
        primary={primary}
        proposalsHref={
          sheet.plan.proposalsLink
            ? APP_ROUTES.app.financeProductProposals
            : null
        }
        isPending={sheet.isPending}
        onDiscard={() => sheet.changeDiscardOpen(true)}
      />
      <ImportReviewSheetPickers
        picker={sheet.picker.picker}
        closeHandlerFor={sheet.picker.closeHandlerFor}
        destinationKind={sheet.plan.destination.kind}
        catalog={{
          institutions: sheet.institutions,
          accounts: sheet.accounts,
          cards: sheet.cards,
          categories: sheet.categories,
        }}
        original={
          sheet.plan.showOriginal
            ? {
                candidate: item.candidate,
                onSelect: sheet.selectOriginal,
              }
            : null
        }
        display={display}
        onSelectDestination={sheet.selectDestination}
        onSelectCard={sheet.selectCard}
        onSelectAccount={sheet.selectAccount}
      />
      <ImportReviewDiscardDialog
        open={sheet.discardOpen}
        reason={sheet.discardReason}
        isPending={sheet.isPending}
        onReasonChange={sheet.setDiscardReason}
        onOpenChange={sheet.changeDiscardOpen}
        onConfirm={() => void sheet.runDiscard()}
      />
    </>
  )
}
