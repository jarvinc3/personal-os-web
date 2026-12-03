"use client"

import { AccountSheet, CardBalanceSheet } from "@/src/modules/finance/catalog"
import { IrregularitiesSection } from "@/src/modules/finance/integrity"
import {
  productDetailHref,
  reconciliationProductHref,
} from "@/src/modules/finance/reconciliation/lib/reconciliation-links"
import { FinanceGate } from "@/src/modules/finance/finance-gate"
import { InstitutionDetailHero } from "@/src/modules/finance/institutions/components/institution-detail-hero"
import { buildInstitutionOptions } from "@/src/modules/finance/institutions/components/institution-options"
import {
  InstitutionProductTabs,
  type InstitutionProductTab,
} from "@/src/modules/finance/institutions/components/institution-product-tabs"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useAccounts } from "@/src/modules/finance/shared/hooks/use-accounts"
import { useBalanceSheet } from "@/src/modules/finance/shared/hooks/use-balance-sheet"
import { useCards } from "@/src/modules/finance/shared/hooks/use-cards"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/use-finance-enabled"
import {
  useArchiveInstitution,
  useDeleteInstitution,
  useInstitutions,
  useRestoreInstitution,
  useUnarchiveInstitution,
} from "@/src/modules/finance/shared/hooks/use-institutions"
import { useLoans } from "@/src/modules/finance/shared/hooks/use-loans"
import { useReconciliationStatus } from "@/src/modules/finance/shared/hooks/use-reconciliations"
import {
  useFinanceIntegrity,
  useRecalculateBalance,
} from "@/src/modules/finance/shared/hooks/use-integrity"
import { useSheetListEntity } from "@/src/modules/finance/shared/hooks/use-sheet-entity"
import { isCashInstitution } from "@/src/modules/finance/shared/lib/cash"
import {
  financeErrorMessage,
  financeLoadErrorMessage,
} from "@/src/modules/finance/shared/lib/finance-error"
import { INSTITUTION_LIST_QUERY_KEYS } from "@/src/modules/finance/shared/lib/delete-query-keys"
import {
  buildInstitutionStackItems,
  formatStackItemBalance,
  institutionBalanceLines,
} from "@/src/modules/finance/shared/lib/institution-stack"
import { recalculationPayload } from "@/src/modules/finance/shared/lib/integrity"
import { monthKeyFromDate } from "@/src/modules/finance/shared/lib/month-window"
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
import { appToast } from "@/src/shared/lib/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import {
  ArchiveIcon,
  Building2Icon,
  MoreVerticalIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { useCallback, useMemo, useState } from "react"

const FALLBACK_COLOR = "#1B4332"
const INCOMPLETE_BALANCE_TEXT = "Balance incompleto"

type InstitutionDetailScreenProps = {
  institutionId: string
}

export function InstitutionDetailScreen({
  institutionId,
}: InstitutionDetailScreenProps) {
  return (
    <FinanceGate>
      <InstitutionDetailScreenBody institutionId={institutionId} />
    </FinanceGate>
  )
}

function InstitutionDetailScreenBody({
  institutionId,
}: InstitutionDetailScreenProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  const institutionsQuery = useInstitutions(isEnabled)
  const accountsQuery = useAccounts(isEnabled)
  const cardsQuery = useCards(isEnabled)
  const loansQuery = useLoans(isEnabled)
  const balanceSheetQuery = useBalanceSheet(isEnabled)
  const integrityQuery = useFinanceIntegrity(isEnabled)
  const reconciliationStatusQuery = useReconciliationStatus(
    isEnabled,
    monthKeyFromDate(new Date())
  )
  const reconciliationItems = reconciliationStatusQuery.data?.items
  const recalculateBalance = useRecalculateBalance()
  const archiveInstitution = useArchiveInstitution()
  const deleteInstitution = useDeleteInstitution()
  const restoreInstitution = useRestoreInstitution()
  const unarchiveInstitution = useUnarchiveInstitution()

  const [tab, setTab] = useState<InstitutionProductTab>("accounts")
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false)
  const { open: openOptionsSheet, setOpen: setOpenOptionsSheet } =
    useSheetParam(FINANCE_SHEET_KEYS.institutionOptions)
  const {
    open: openAccountSheet,
    sheetId: accountSheetId,
    setOpen: setOpenAccountSheet,
  } = useSheetParam(FINANCE_SHEET_KEYS.account)
  const {
    open: openCardBalanceSheet,
    sheetId: cardBalanceSheetId,
    setOpen: setOpenCardBalanceSheet,
  } = useSheetParam(FINANCE_SHEET_KEYS.cardBalance)

  const institutions = institutionsQuery.data ?? []
  const accounts = accountsQuery.data ?? []
  const moneyDisplay = {
    ...display,
    currency: balanceSheetQuery.data?.baseCurrency ?? display.currency,
  }

  const stackItem = useMemo(() => {
    const items = buildInstitutionStackItems({
      institutions: institutionsQuery.data ?? [],
      accounts: accountsQuery.data ?? [],
      cards: cardsQuery.data ?? [],
      loans: loansQuery.data ?? [],
      positions: balanceSheetQuery.data?.institutions,
      cash: balanceSheetQuery.data?.cash,
      drifts: integrityQuery.data?.drifts ?? [],
      reconciliationItems: reconciliationItems ?? [],
    })
    return items.find(
      (item) => item.kind === "institution" && item.id === institutionId
    )
  }, [
    institutionsQuery.data,
    accountsQuery.data,
    cardsQuery.data,
    loansQuery.data,
    balanceSheetQuery.data?.institutions,
    balanceSheetQuery.data?.cash,
    integrityQuery.data?.drifts,
    reconciliationItems,
    institutionId,
  ])

  const institution =
    stackItem?.kind === "institution"
      ? stackItem.institution
      : (institutions.find((item) => item.id === institutionId) ?? null)

  const accent = institution?.color ?? FALLBACK_COLOR
  const isCash = institution ? isCashInstitution(institution) : false

  const handleBack = useBackTo(APP_ROUTES.app.financeProducts)

  const onArchiveInstitution = useCallback(async () => {
    if (!institution) {
      return
    }
    try {
      const institutionId = institution.id
      await archiveInstitution.mutateAsync(institutionId)
      setOpenOptionsSheet(false)
      router.push(APP_ROUTES.app.financeProducts)
      showUndoToast("Institución archivada", () =>
        unarchiveInstitution.mutate(institutionId, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }, [
    archiveInstitution,
    unarchiveInstitution,
    institution,
    router,
    setOpenOptionsSheet,
  ])

  const onDeleteInstitution = useCallback(async () => {
    if (!institution) {
      return
    }
    try {
      const deletedInstitutionId = institution.id
      await deleteInstitution.mutateAsync(deletedInstitutionId)
      setConfirmOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [],
        listKeys: INSTITUTION_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financeProducts,
      })
      showUndoToast("Institución eliminada", () =>
        restoreInstitution.mutate(deletedInstitutionId, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }, [
    deleteInstitution,
    queryClient,
    restoreInstitution,
    institution,
    router,
    setConfirmOpen,
  ])

  const openMenu = useCallback(
    () => setOpenOptionsSheet(true),
    [setOpenOptionsSheet]
  )

  const headerActions = useMemo(
    () => (
      <>
        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-full"
          aria-label="Opciones de la institución"
          onClick={openMenu}
        >
          <MoreVerticalIcon className="size-4.5" />
        </Button>
      </>
    ),
    [openMenu]
  )

  usePageHeader(
    {
      variant: "secondary",
      title: "Detalles de la institución",
      onBack: handleBack,
      actions: headerActions,
      accentColor: accent,
    },
    [handleBack, institution?.id, institution?.name, accent, headerActions]
  )

  const isLoading =
    institutionsQuery.isPending ||
    accountsQuery.isPending ||
    cardsQuery.isPending ||
    loansQuery.isPending ||
    (balanceSheetQuery.isPending && !balanceSheetQuery.data)

  const error =
    institutionsQuery.error ??
    accountsQuery.error ??
    cardsQuery.error ??
    loansQuery.error ??
    balanceSheetQuery.error

  const editingAccount = useSheetListEntity(
    openAccountSheet,
    accountSheetId,
    accountsQuery.data,
    accountsQuery.isPending,
    setOpenAccountSheet
  )
  const balancingCard = useSheetListEntity(
    openCardBalanceSheet,
    cardBalanceSheetId,
    cardsQuery.data,
    cardsQuery.isPending,
    setOpenCardBalanceSheet,
    true
  )

  if (isLoading && !institution) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (!institution) {
    return (
      <MissingRecord
        icon={Building2Icon}
        title="No encontramos esta institución"
        description="Puede que se haya archivado o borrado."
        backHref={APP_ROUTES.app.financeProducts}
        backLabel="Volver a Productos"
      />
    )
  }

  const counts =
    stackItem?.kind === "institution"
      ? stackItem.counts
      : { accounts: 0, cards: 0, loans: 0 }
  const incompleteIssue =
    stackItem?.kind === "institution"
      ? stackItem.issues.find((issue) => issue.code === "MISSING_CREDIT_LIMIT")
      : undefined
  const incompleteCard = incompleteIssue
    ? (cardsQuery.data ?? []).find((card) => card.id === incompleteIssue.cardId)
    : undefined
  const products = {
    accounts: stackItem?.kind === "institution" ? stackItem.accounts : [],
    cards: stackItem?.kind === "institution" ? stackItem.cards : [],
    loans: stackItem?.kind === "institution" ? stackItem.loans : [],
  }
  const cashLoans = (loansQuery.data ?? []).filter(
    (loan) => loan.institutionId === null
  )
  const heroCounts = isCash ? { ...counts, loans: cashLoans.length } : counts
  const balanceText = stackItem
    ? formatStackItemBalance(stackItem, moneyDisplay)
    : INCOMPLETE_BALANCE_TEXT
  const balanceLines = stackItem
    ? institutionBalanceLines({ item: stackItem, display: moneyDisplay })
    : []
  const isBusy = archiveInstitution.isPending || deleteInstitution.isPending
  const productAccountIds = new Set(
    products.accounts.map((account) => account.id)
  )
  const productCardIds = new Set(products.cards.map((card) => card.id))
  const institutionDrifts = (integrityQuery.data?.drifts ?? []).filter(
    (drift) =>
      (drift.accountId !== null && productAccountIds.has(drift.accountId)) ||
      (drift.cardId !== null && productCardIds.has(drift.cardId))
  )
  const institutionReconciliations = (reconciliationItems ?? []).filter(
    (item) =>
      (item.accountId !== null && productAccountIds.has(item.accountId)) ||
      (item.cardId !== null && productCardIds.has(item.cardId))
  )

  const options = buildInstitutionOptions({
    isCash,
    busy: isBusy,
    actions: {
      onEdit: () =>
        router.push(APP_ROUTES.app.financeInstitutionEdit(institutionId)),
      onNewAccount: () => setOpenAccountSheet(true, null),
      onNewCard: () =>
        router.push(
          `${APP_ROUTES.app.financeCardNew}?institutionId=${institutionId}`
        ),
      onNewLoan: () =>
        router.push(
          `${APP_ROUTES.app.financeLoanNew}?institutionId=${institutionId}`
        ),
      onArchive: () => setArchiveConfirmOpen(true),
      onDelete: () => setConfirmOpen(true),
    },
  })

  return (
    <>
      {error ? (
        <div className="mb-3">
          <ErrorState
            message={financeLoadErrorMessage(error)}
            onRetry={() => {
              void institutionsQuery.refetch()
              void accountsQuery.refetch()
              void cardsQuery.refetch()
              void loansQuery.refetch()
              void balanceSheetQuery.refetch()
            }}
            isRetrying={
              institutionsQuery.isFetching ||
              accountsQuery.isFetching ||
              cardsQuery.isFetching ||
              loansQuery.isFetching ||
              balanceSheetQuery.isFetching
            }
          />
        </div>
      ) : null}

      <div className="-mx-4 -mt-4 flex flex-col gap-3 overflow-hidden md:-mx-6">
        <InstitutionDetailHero
          institution={institution}
          accent={accent}
          isCash={isCash}
          counts={heroCounts}
          balanceText={balanceText}
          balanceLines={balanceLines}
          incompleteCardName={incompleteCard?.name ?? null}
          onCompleteLimit={() => {
            if (!incompleteCard) {
              return
            }
            setOpenCardBalanceSheet(true, incompleteCard.id)
          }}
        />

        <IrregularitiesSection
          drifts={institutionDrifts}
          reconciliationItems={institutionReconciliations}
          display={moneyDisplay}
          driftHref={(drift) =>
            productDetailHref({
              target: { accountId: drift.accountId, cardId: drift.cardId },
              accounts: accountsQuery.data ?? [],
              cards: cardsQuery.data ?? [],
            })
          }
          reconciliationHref={(item) =>
            reconciliationProductHref({
              item,
              accounts: accountsQuery.data ?? [],
              cards: cardsQuery.data ?? [],
            })
          }
          recalculatePending={recalculateBalance.isPending}
          onRecalculate={(drift) => {
            recalculateBalance.mutate(recalculationPayload(drift), {
              onSuccess: () => appToast.success({ text1: "Saldo corregido" }),
              onError: (error) =>
                appToast.error({ text1: financeErrorMessage(error) }),
            })
          }}
          className="mx-4"
        />

        <InstitutionProductTabs
          tab={tab}
          onTabChange={setTab}
          institution={institution}
          isCash={isCash}
          cashLoans={cashLoans}
          products={products}
          allAccounts={accounts}
          display={display}
          onCreate={{
            account: () => setOpenAccountSheet(true, null),
            card: () =>
              router.push(
                `${APP_ROUTES.app.financeCardNew}?institutionId=${institutionId}`
              ),
            loan: () =>
              router.push(
                `${APP_ROUTES.app.financeLoanNew}?institutionId=${institutionId}`
              ),
          }}
        />
      </div>

      <RecordOptionsSheet
        open={openOptionsSheet}
        onOpenChange={setOpenOptionsSheet}
        description={institution.name}
        options={options}
      />

      <AlertDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!open && !deleteInstitution.isPending) {
            setConfirmOpen(false)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash2Icon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>¿Eliminar “{institution.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminan cuentas, tarjetas, correos ligados y préstamos. No se
              puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Button
            type="button"
            variant="outline"
            disabled={
              deleteInstitution.isPending || archiveInstitution.isPending
            }
            className={cn("justify-start", PRESSABLE_CLASS)}
            onClick={() => void onArchiveInstitution()}
          >
            <ArchiveIcon className="size-4 shrink-0" aria-hidden="true" />
            ¿Solo ocultarla? Archivar
          </Button>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteInstitution.isPending}>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteInstitution.isPending}
              onClick={() => void onDeleteInstitution()}
            >
              {deleteInstitution.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {deleteInstitution.isPending ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={archiveConfirmOpen}
        onOpenChange={(open) => {
          if (!open && !archiveInstitution.isPending) {
            setArchiveConfirmOpen(false)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-muted text-muted-foreground">
              <ArchiveIcon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>¿Archivar “{institution.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Deja de aparecer en las listas. Puedes restaurarlo desde la
              papelera de reciclaje o con Deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={archiveInstitution.isPending}>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={archiveInstitution.isPending}
              onClick={() => void onArchiveInstitution()}
            >
              {archiveInstitution.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <ArchiveIcon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {archiveInstitution.isPending ? "Archivando..." : "Archivar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AccountSheet
        open={openAccountSheet}
        onOpenChange={setOpenAccountSheet}
        pending={Boolean(accountSheetId) && !editingAccount}
        account={editingAccount}
        institutions={institutions}
        defaultCurrency={config.baseCurrency}
        defaultInstitutionId={institutionId}
        defaultType={isCash ? "CASH" : "CHECKING"}
        lockType={isCash}
        cash={balanceSheetQuery.data?.cash}
      />

      <CardBalanceSheet
        open={openCardBalanceSheet}
        onOpenChange={setOpenCardBalanceSheet}
        pending={Boolean(cardBalanceSheetId) && !balancingCard}
        card={balancingCard}
        defaultCurrency={config.baseCurrency}
        display={display}
      />
    </>
  )
}
