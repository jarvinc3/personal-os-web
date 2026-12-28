"use client"

import { ArrowLeftRightIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { useTransactionDetail } from "@/src/modules/finance/transactions/hooks/use-transaction-detail"
import { useTransactionDetailHeader } from "@/src/modules/finance/transactions/hooks/use-transaction-detail-header"
import { useTransactionResolutionActions } from "@/src/modules/finance/transactions/hooks/use-transaction-resolution-actions"
import { useTransactionStatusActions } from "@/src/modules/finance/transactions/hooks/use-transaction-status-actions"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { LinkTransactionSheet } from "@/src/modules/finance/transactions/components/transaction-detail/link-transaction-sheet"
import {
  TransactionDetailDialogs,
  type TransactionDialogName,
} from "@/src/modules/finance/transactions/components/transaction-detail/dialogs/transaction-detail-dialogs"
import { TransactionDetailSections } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-sections"
import { TransactionDetailLoadError } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-load-error"
import { TransactionOptionsSheet } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-options-sheet"
import { transactionEditHref } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { TAB_QUERY_KEY } from "@/src/shared/hooks/use-tabs-behavior"

type FinanceTransactionDetailProps = {
  transactionId: string
}

export function TransactionDetailScreen({
  transactionId,
}: FinanceTransactionDetailProps) {
  return (
    <FinanceGate>
      <TransactionDetailScreenBody transactionId={transactionId} />
    </FinanceGate>
  )
}

function TransactionDetailScreenBody({
  transactionId,
}: FinanceTransactionDetailProps) {
  const router = useRouter()
  const {
    detailQuery,
    display,
    transaction: tx,
    accounts,
    cards,
    categories,
    account,
    card,
    merchant,
    linkedPlanning,
  } = useTransactionDetail(transactionId)
  const { open: openOptionsSheet, setOpen: setOpenOptionsSheet } =
    useSheetParam(FINANCE_SHEET_KEYS.transactionOptions, {
      clearOnOpen: [TAB_QUERY_KEY],
    })
  const linkSheet = useSheetParam(FINANCE_SHEET_KEYS.linkTransaction)
  const [openDialog, setOpenDialog] = useState<TransactionDialogName | null>(
    null
  )
  const statusActions = useTransactionStatusActions(tx)
  const resolutionActions = useTransactionResolutionActions({
    transaction: tx,
    onDeleted: () => setOpenDialog(null),
  })

  useTransactionDetailHeader({
    transaction: tx,
    setOpenOptions: setOpenOptionsSheet,
  })

  if (detailQuery.isPending) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (!tx) {
    return (
      <MissingRecord
        icon={ArrowLeftRightIcon}
        title="No encontramos este movimiento"
        description="Puede que se haya eliminado o que el enlace esté roto."
        backHref={APP_ROUTES.app.financeTransactions}
        backLabel="Volver a Movimientos"
      />
    )
  }

  return (
    <>
      <TransactionDetailLoadError
        error={detailQuery.error}
        isFetching={detailQuery.isFetching}
        onRetry={() => void detailQuery.refetch()}
      />

      <TransactionDetailSections
        transaction={tx}
        display={display}
        categories={categories}
        accounts={accounts}
        cards={cards}
        account={account}
        card={card}
        merchant={merchant}
        linkedPlanning={linkedPlanning}
        unlinking={resolutionActions.pending.unlinking}
        merging={resolutionActions.pending.merging}
        markingNotDuplicate={resolutionActions.pending.markingNotDuplicate}
        onOpenLink={() => linkSheet.setOpen(true)}
        onOpenUnlink={() => setOpenDialog("unlink")}
        onOpenMerge={() => setOpenDialog("merge")}
        onMarkNotDuplicate={() => void resolutionActions.onNotDuplicate()}
        onOpenOriginal={(id) =>
          router.push(APP_ROUTES.app.financeTransaction(id))
        }
      />

      <TransactionOptionsSheet
        transaction={tx}
        display={display}
        open={openOptionsSheet}
        onOpenChange={setOpenOptionsSheet}
        onEdit={() => {
          const href = transactionEditHref(tx)
          if (href) {
            router.push(href)
          }
        }}
        onOpenLink={() => linkSheet.setOpen(true)}
        onOpenUnlink={() => setOpenDialog("unlink")}
        onAskConfirmation={setOpenDialog}
      />

      <TransactionDetailDialogs
        transaction={tx}
        display={display}
        open={openDialog}
        onOpenChange={setOpenDialog}
        status={statusActions}
        resolution={resolutionActions}
      />

      <LinkTransactionSheet
        open={linkSheet.open}
        onOpenChange={linkSheet.setOpen}
        transactionId={tx.id}
        display={display}
        onLinked={() => void detailQuery.refetch()}
      />
    </>
  )
}
