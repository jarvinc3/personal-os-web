"use client"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import {
  RecordOptionsSheet,
  type RecordOption,
} from "@/src/modules/finance/shared/components/record-options-sheet"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useCards } from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useMerchant } from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import { useUnlinkTransaction } from "@/src/modules/finance/shared/hooks/transactions/use-transaction-link"
import {
  useConfirmTransaction,
  useConfirmTransfer,
  useDeleteTransaction,
  useMarkNotDuplicate,
  useMergeTransaction,
  useRestoreTransaction,
  useReverseTransaction,
  useReverseTransfer,
  useTransaction,
  useUnconfirmTransaction,
  useUnconfirmTransfer,
} from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import {
  financeErrorMessage,
  financeLoadErrorMessage,
} from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  FINANCE_POSITION_LIST_QUERY_KEYS,
  transactionDetailQueryKey,
} from "@/src/modules/finance/shared/lib/ledger/delete-query-keys"
import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import {
  formatTransactionDate,
  isTransferTransaction,
} from "@/src/modules/finance/shared/lib/ledger/transactions-query"
import { LinkTransactionSheet } from "@/src/modules/finance/transactions/components/transaction-detail/link-transaction-sheet"
import { TransactionDetailFacts } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-facts"
import { TransactionDetailHeader } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-header"
import { TransactionSignalTrace } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-signal-trace"
import {
  TransactionDetailLinks,
  TransactionDuplicateAlert,
} from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-links"
import { TransactionReversalNotice } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-reversal-notice"
import {
  transactionDetailActions,
  type TransactionDetailAction,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { Button } from "@/src/shared/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { TAB_QUERY_KEY } from "@/src/shared/hooks/use-tabs-behavior"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import {
  ArrowLeftRightIcon,
  CheckIcon,
  ClockIcon,
  GitMergeIcon,
  MoreVerticalIcon,
  PencilIcon,
  RotateCcwIcon,
  Trash2Icon,
  UnlinkIcon,
  XIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { useMemo, useState } from "react"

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
  const queryClient = useQueryClient()
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const display: FinanceMoneyDisplay = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  const detailQuery = useTransaction(isEnabled, transactionId)
  const confirmMutation = useConfirmTransaction()
  const confirmTransferMutation = useConfirmTransfer()
  const unconfirmMutation = useUnconfirmTransaction()
  const unconfirmTransferMutation = useUnconfirmTransfer()
  const reverseMutation = useReverseTransaction()
  const reverseTransferMutation = useReverseTransfer()
  const unlinkMutation = useUnlinkTransaction()
  const deleteMutation = useDeleteTransaction()
  const mergeMutation = useMergeTransaction()
  const notDuplicateMutation = useMarkNotDuplicate()
  const restoreMutation = useRestoreTransaction()
  const { open: openOptionsSheet, setOpen: setOpenOptionsSheet } =
    useSheetParam(FINANCE_SHEET_KEYS.transactionOptions, {
      clearOnOpen: [TAB_QUERY_KEY],
    })

  const tx = detailQuery.data
  const accountsQuery = useAccounts(isEnabled)
  const cardsQuery = useCards(isEnabled)
  const categoriesQuery = useCategories(isEnabled)
  const merchantQuery = useMerchant(isEnabled, tx?.merchantId ?? null)
  const accounts = accountsQuery.data ?? []
  const cards = cardsQuery.data ?? []
  const categories = categoriesQuery.data ?? []
  const account = tx?.accountId
    ? (accounts.find((item) => item.id === tx.accountId) ?? null)
    : null
  const card = tx?.cardId
    ? (cards.find((item) => item.id === tx.cardId) ?? null)
    : null
  const merchant = merchantQuery.data ?? null

  const [deleteOpen, setDeleteOpen] = useState(false)
  const { open: linkOpen, setOpen: setLinkOpen } = useSheetParam(
    FINANCE_SHEET_KEYS.linkTransaction
  )
  const [mergeOpen, setMergeOpen] = useState(false)
  const [unlinkOpen, setUnlinkOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [unconfirmOpen, setUnconfirmOpen] = useState(false)
  const [reverseOpen, setReverseOpen] = useState(false)

  async function onMerge() {
    if (!tx?.possibleDuplicateOfId) {
      return
    }
    try {
      await mergeMutation.mutateAsync({
        id: tx.id,
        intoId: tx.possibleDuplicateOfId,
      })
      appToast.success({ text1: "Movimientos unidos" })
      router.back()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onNotDuplicate() {
    if (!tx) {
      return
    }
    try {
      await notDuplicateMutation.mutateAsync(tx.id)
      appToast.success({ text1: "Marcado como no duplicado" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onConfirm() {
    if (!tx) {
      return
    }
    const isTransfer = isTransferTransaction(tx)
    try {
      await (isTransfer
        ? confirmTransferMutation.mutateAsync(tx.id)
        : confirmMutation.mutateAsync(tx.id))
      appToast.success({
        text1: isTransfer
          ? "Transferencia confirmada"
          : "Movimiento confirmado",
      })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onUnconfirm() {
    if (!tx) {
      return
    }
    const isTransfer = isTransferTransaction(tx)
    try {
      await (isTransfer
        ? unconfirmTransferMutation.mutateAsync(tx.id)
        : unconfirmMutation.mutateAsync(tx.id))
      appToast.success({
        text1: isTransfer
          ? "Transferencia desbloqueada para editar"
          : "Movimiento desbloqueado para editar",
      })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onReverse() {
    if (!tx) {
      return
    }
    const isTransfer = isTransferTransaction(tx)
    try {
      await (isTransfer
        ? reverseTransferMutation.mutateAsync(tx.id)
        : reverseMutation.mutateAsync(tx.id))
      appToast.success({
        text1: isTransfer ? "Transferencia reversada" : "Movimiento reversado",
      })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onUnlink() {
    if (!tx) {
      return
    }
    try {
      await unlinkMutation.mutateAsync(tx.id)
      appToast.success({ text1: "Vínculo quitado" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onDelete() {
    if (!tx) {
      return
    }
    try {
      const transactionId = tx.id
      await deleteMutation.mutateAsync(transactionId)
      setDeleteOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [transactionDetailQueryKey(transactionId)],
        listKeys: FINANCE_POSITION_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financeTransactions,
      })
      showUndoToast("Movimiento eliminado", () =>
        restoreMutation.mutate(transactionId, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  const headerActions = useMemo(
    () => (
      <>
        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-full"
          aria-label="Opciones del movimiento"
          onClick={() => setOpenOptionsSheet(true)}
        >
          <MoreVerticalIcon className="size-4.5" />
        </Button>
      </>
    ),
    [setOpenOptionsSheet]
  )

  const handleBack = useBackTo(APP_ROUTES.app.financeTransactions)

  usePageHeader(
    {
      variant: "secondary",
      title: tx && isTransferTransaction(tx) ? "Transferencia" : "Movimiento",
      onBack: handleBack,
      actions: headerActions,
      accentColor: ACCENT_FALLBACK_COLOR,
    },
    [handleBack, tx, headerActions]
  )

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

  const affectedAccountLabel = tx.cardName
    ? `la tarjeta ${tx.cardName}`
    : tx.accountName
      ? `la cuenta ${tx.accountName}`
      : "la cuenta del movimiento"
  const formattedAmount = formatFinanceMoney(tx.amount, {
    ...display,
    currency: tx.currency,
  })
  const isTransfer = isTransferTransaction(tx)
  const isConfirming =
    confirmMutation.isPending || confirmTransferMutation.isPending

  const optionFor: Record<TransactionDetailAction, Omit<RecordOption, "id">> = {
    edit: {
      title: isTransfer ? "Editar transferencia" : "Editar movimiento",
      icon: PencilIcon,
      onPress: () =>
        router.push(
          isTransfer
            ? APP_ROUTES.app.financeTransferEdit(tx.id)
            : APP_ROUTES.app.financeTransactionEdit(tx.id)
        ),
    },
    confirm: {
      title: "Confirmar",
      icon: CheckIcon,
      onPress: () => setConfirmOpen(true),
    },
    unconfirm: {
      title: "Marcar como pendiente",
      icon: ClockIcon,
      onPress: () => setUnconfirmOpen(true),
    },
    reverse: {
      title: "Reversar",
      icon: RotateCcwIcon,
      onPress: () => setReverseOpen(true),
    },
    delete: {
      title: "Eliminar",
      icon: Trash2Icon,
      destructive: true,
      onPress: () => setDeleteOpen(true),
    },
  }

  const options = transactionDetailActions(tx).map((action) => ({
    ...optionFor[action],
    id: action,
  }))

  return (
    <>
      {detailQuery.error ? (
        <div className="mb-3">
          <ErrorState
            message={financeLoadErrorMessage(detailQuery.error)}
            onRetry={() => void detailQuery.refetch()}
            isRetrying={detailQuery.isFetching}
          />
        </div>
      ) : null}

      <div className="flex flex-col gap-4">
        <TransactionDetailHeader
          transaction={tx}
          display={display}
          categories={categories}
        />

        <TransactionReversalNotice
          transaction={tx}
          onOpenOriginal={(id) =>
            router.push(APP_ROUTES.app.financeTransaction(id))
          }
        />

        <TransactionDuplicateAlert
          transaction={tx}
          merging={mergeMutation.isPending}
          markingNotDuplicate={notDuplicateMutation.isPending}
          onOpenMerge={() => setMergeOpen(true)}
          onMarkNotDuplicate={() => void onNotDuplicate()}
        />

        <TransactionDetailFacts
          transaction={tx}
          display={display}
          categories={categories}
          accounts={accounts}
          cards={cards}
          account={account}
          card={card}
          merchant={merchant}
        />

        <TransactionDetailLinks
          transaction={tx}
          unlinking={unlinkMutation.isPending}
          onOpenLink={() => setLinkOpen(true)}
          onOpenUnlink={() => setUnlinkOpen(true)}
        />

        <TransactionSignalTrace transaction={tx} />
      </div>

      <RecordOptionsSheet
        open={openOptionsSheet}
        onOpenChange={setOpenOptionsSheet}
        description={formatTransactionDate(tx.transactionDate, display.locale)}
        options={options}
      />

      <AlertDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!isConfirming) {
            setConfirmOpen(open)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-muted text-muted-foreground">
              <CheckIcon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>
              {isTransfer
                ? "¿Confirmar la transferencia?"
                : "¿Confirmar el movimiento?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isTransfer
                ? `${formattedAmount} pasa a contar en el saldo de las dos cuentas.`
                : `${formattedAmount} pasa a contar en el saldo de ${affectedAccountLabel}.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isConfirming}>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isConfirming}
              onClick={() => {
                setConfirmOpen(false)
                void onConfirm()
              }}
            >
              {isConfirming ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <CheckIcon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {isConfirming ? "Confirmando..." : "Confirmar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setDeleteOpen(false)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash2Icon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>
              ¿Eliminar “{tx.description ?? tx.merchant ?? "Movimiento"}”?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {`Se elimina ${formatFinanceMoney(tx.amount, {
                ...display,
                currency: tx.currency,
              })}. El saldo de la cuenta se corrige y no se puede deshacer.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => void onDelete()}
            >
              {deleteMutation.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {deleteMutation.isPending ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={unconfirmOpen}
        onOpenChange={(open) => {
          if (
            !unconfirmMutation.isPending &&
            !unconfirmTransferMutation.isPending
          ) {
            setUnconfirmOpen(open)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-muted text-muted-foreground">
              <ClockIcon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>¿Marcar como pendiente?</AlertDialogTitle>
            <AlertDialogDescription>
              {formattedAmount} deja de contar en el saldo de{" "}
              {affectedAccountLabel} hasta que se confirme otra vez.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={
                unconfirmMutation.isPending ||
                unconfirmTransferMutation.isPending
              }
            >
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={
                unconfirmMutation.isPending ||
                unconfirmTransferMutation.isPending
              }
              onClick={() => {
                setUnconfirmOpen(false)
                void onUnconfirm()
              }}
            >
              {unconfirmMutation.isPending ||
              unconfirmTransferMutation.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <ClockIcon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {unconfirmMutation.isPending ||
              unconfirmTransferMutation.isPending
                ? "Marcando..."
                : "Marcar pendiente"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={reverseOpen}
        onOpenChange={(open) => {
          if (
            !reverseMutation.isPending &&
            !reverseTransferMutation.isPending
          ) {
            setReverseOpen(open)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-muted text-muted-foreground">
              <RotateCcwIcon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>¿Reversar el movimiento?</AlertDialogTitle>
            <AlertDialogDescription>
              Se crea el asiento contrario de {formattedAmount}. El saldo de{" "}
              {affectedAccountLabel} se corrige y no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={
                reverseMutation.isPending || reverseTransferMutation.isPending
              }
            >
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={
                reverseMutation.isPending || reverseTransferMutation.isPending
              }
              onClick={() => {
                setReverseOpen(false)
                void onReverse()
              }}
            >
              {reverseMutation.isPending ||
              reverseTransferMutation.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <RotateCcwIcon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {reverseMutation.isPending || reverseTransferMutation.isPending
                ? "Reversando..."
                : "Reversar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={mergeOpen}
        onOpenChange={(open) => {
          if (!mergeMutation.isPending) {
            setMergeOpen(open)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-muted text-muted-foreground">
              <GitMergeIcon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>¿Unir los movimientos?</AlertDialogTitle>
            <AlertDialogDescription>
              Los dos movimientos se unen en uno. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={mergeMutation.isPending}>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={mergeMutation.isPending}
              onClick={() => void onMerge()}
            >
              {mergeMutation.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <GitMergeIcon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {mergeMutation.isPending ? "Uniendo..." : "Unir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={unlinkOpen}
        onOpenChange={(open) => {
          if (!unlinkMutation.isPending) {
            setUnlinkOpen(open)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-muted text-muted-foreground">
              <UnlinkIcon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>¿Quitar el vínculo?</AlertDialogTitle>
            <AlertDialogDescription>
              El movimiento deja de estar ligado a la planificación.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={unlinkMutation.isPending}>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={unlinkMutation.isPending}
              onClick={() => void onUnlink()}
            >
              {unlinkMutation.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <UnlinkIcon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {unlinkMutation.isPending ? "Quitando..." : "Quitar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <LinkTransactionSheet
        open={linkOpen}
        onOpenChange={setLinkOpen}
        transactionId={tx.id}
        display={display}
        onLinked={() => void detailQuery.refetch()}
      />
    </>
  )
}
