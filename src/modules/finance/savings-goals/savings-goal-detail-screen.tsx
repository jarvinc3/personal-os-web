"use client"

import { GlossaryHelpButton } from "@/src/modules/help"
import { FinanceGate } from "@/src/modules/finance/finance-gate"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { FinanceProgressHero } from "@/src/modules/finance/shared/components/layout/progress-hero"
import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows"
import { SavingsGoalContributionSheet } from "@/src/modules/finance/savings-goals/components/savings-goal-contribution-sheet"
import { SavingsGoalSheet } from "@/src/modules/finance/savings-goals/components/savings-goal-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useAccounts } from "@/src/modules/finance/shared/hooks/use-accounts"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/use-finance-enabled"
import {
  useDeleteSavingsGoal,
  useRestoreSavingsGoal,
  useDeleteSavingsGoalContribution,
  useSavingsGoalContributions,
  useSavingsGoals,
} from "@/src/modules/finance/shared/hooks/use-savings-goals"
import {
  financeErrorMessage,
  financeLoadErrorMessage,
} from "@/src/modules/finance/shared/lib/finance-error"
import {
  SAVINGS_GOAL_LIST_QUERY_KEYS,
  savingsGoalContributionsQueryKey,
} from "@/src/modules/finance/shared/lib/delete-query-keys"
import { showUndoToast } from "@/src/modules/finance/shared/components/undo-toast"
import {
  formatFinanceMoney,
  parseFinanceMoney,
} from "@/src/modules/finance/shared/lib/money"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger-form"
import { amountRatioPct } from "@/src/modules/finance/shared/lib/planning-lists"
import { RecordOptionsSheet } from "@/src/modules/finance/shared/components/record-options-sheet"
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
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/finance-query-options"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { appToast } from "@/src/shared/lib/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import {
  BanknoteIcon,
  MoreVerticalIcon,
  PencilIcon,
  PiggyBankIcon,
  PlusIcon,
  Trash2Icon,
  WalletIcon,
  XIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { useMemo, useState } from "react"

import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/accent-gradient"

type FinanceSavingsGoalDetailProps = {
  goalId: string
}

export function SavingsGoalDetailScreen({
  goalId,
}: FinanceSavingsGoalDetailProps) {
  return (
    <FinanceGate>
      <SavingsGoalDetailScreenBody goalId={goalId} />
    </FinanceGate>
  )
}

function SavingsGoalDetailScreenBody({
  goalId,
}: FinanceSavingsGoalDetailProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  const goalsQuery = useSavingsGoals(isEnabled)
  const accountsQuery = useAccounts(isEnabled)
  const contributionsQuery = useSavingsGoalContributions(isEnabled, goalId)
  const deleteContribution = useDeleteSavingsGoalContribution()
  const { open: openGoalSheet, setOpen: setOpenGoalSheet } = useSheetParam(
    FINANCE_SHEET_KEYS.savings
  )
  const { open: openContributionSheet, setOpen: setOpenContributionSheet } =
    useSheetParam(FINANCE_SHEET_KEYS.savingsContribution)

  const goal =
    (goalsQuery.data ?? []).find((item) => item.id === goalId) ?? null
  const contributions = infiniteListItems(contributionsQuery.data)
  const accounts = accountsQuery.data ?? []
  const accountFor = (id: string | null) =>
    id ? (accounts.find((account) => account.id === id) ?? null) : null
  const accountName = (id: string | null) => accountFor(id)?.name ?? null
  const goalAccount = goal ? accountFor(goal.accountId) : null
  const money = { ...display, currency: goal?.currency ?? display.currency }
  const accent = ACCENT_FALLBACK_COLOR
  const progress = Math.max(
    0,
    amountRatioPct(goal?.currentAmount, goal?.targetAmount) ?? 0
  )
  const remaining = goal
    ? (parseFinanceMoney(goal.targetAmount) ?? 0) -
      (parseFinanceMoney(goal.currentAmount) ?? 0)
    : null
  const surplus = remaining !== null && remaining < 0 ? -remaining : null
  const targetDateCaption = goal?.targetDate
    ? ` · meta al ${formatCalendarDate(goal.targetDate, display.locale)}`
    : ""
  let footnote: string | undefined
  if (surplus !== null) {
    footnote = `Excedente ${formatFinanceMoney(surplus, money)}${targetDateCaption}`
  } else if (remaining !== null && remaining > 0) {
    footnote = `Faltan ${formatFinanceMoney(remaining, money)}${targetDateCaption}`
  }
  const [pendingContributionId, setPendingContributionId] = useState<
    string | null
  >(null)
  const contributionMenuSheet = useSheetParam(
    FINANCE_SHEET_KEYS.contributionOptions
  )
  const { open: optionsOpen, setOpen: setOptionsOpen } = useSheetParam(
    FINANCE_SHEET_KEYS.savingsOptions
  )
  const { open: withdrawalOpen, setOpen: setWithdrawalOpen } = useSheetParam(
    FINANCE_SHEET_KEYS.savingsWithdrawal
  )
  const [confirmGoalOpen, setConfirmGoalOpen] = useState(false)

  const headerActions = useMemo(
    () => (
      <>
        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-full"
          aria-label="Opciones de la meta"
          onClick={() => setOptionsOpen(true)}
        >
          <MoreVerticalIcon className="size-4.5" />
        </Button>
      </>
    ),
    [setOptionsOpen]
  )

  const handleBack = useBackTo(APP_ROUTES.app.financeSavingsGoals)

  usePageHeader(
    {
      variant: "secondary",
      title: goal?.name ?? "Meta",
      onBack: handleBack,
      actions: headerActions,
      accentColor: accent,
    },
    [handleBack, goal?.name, accent, headerActions]
  )

  const deleteGoal = useDeleteSavingsGoal()
  const restoreGoal = useRestoreSavingsGoal()

  const pendingContribution =
    contributions.find((item) => item.id === pendingContributionId) ?? null

  async function onDeleteGoal() {
    if (!goal) {
      return
    }
    try {
      const deletedGoalId = goal.id
      await deleteGoal.mutateAsync(deletedGoalId)
      setConfirmGoalOpen(false)
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [savingsGoalContributionsQueryKey(deletedGoalId)],
        listKeys: SAVINGS_GOAL_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financePlanning,
      })
      showUndoToast("Meta eliminada", () =>
        restoreGoal.mutate(deletedGoalId, {
          onError: (error) =>
            appToast.error({ text1: financeErrorMessage(error) }),
        })
      )
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function removeContribution() {
    if (!goal || !pendingContributionId) {
      return
    }
    try {
      await deleteContribution.mutateAsync({
        goalId: goal.id,
        contributionId: pendingContributionId,
      })
      appToast.success({ text1: "Aporte borrado" })
      setPendingContributionId(null)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  if (goalsQuery.isPending && !goal) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (!goal) {
    return (
      <MissingRecord
        icon={PiggyBankIcon}
        title="No encontramos esta meta"
        description="Puede que se haya borrado o que ya esté completada."
        backHref={APP_ROUTES.app.financePlanning}
        backLabel="Volver a Planificación"
      />
    )
  }

  return (
    <>
      {goalsQuery.error ? (
        <div className="mb-3">
          <ErrorState
            message={financeLoadErrorMessage(goalsQuery.error)}
            onRetry={() => void goalsQuery.refetch()}
            isRetrying={goalsQuery.isFetching}
          />
        </div>
      ) : null}

      <FinanceProgressHero
        accent={accent}
        media={
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/20">
            <PiggyBankIcon className="size-6" />
          </span>
        }
        title={goal.name}
        badge={{
          label: goal.isCompleted ? "Completada" : "En curso",
          variant: goal.isCompleted ? "success" : "info",
        }}
        subtitle={goal.description ?? undefined}
        metricLabel="Ahorrado"
        metricValue={formatFinanceMoney(goal.currentAmount, money)}
        progress={progress}
        startCaption={`${Math.round(progress)}% de la meta`}
        endCaption={`Meta ${formatFinanceMoney(goal.targetAmount, money)}`}
        footnote={footnote}
      />

      <div className="mx-4 mt-3">
        <SummarySection
          title="Cuenta"
          icon={WalletIcon}
          subtitle="Donde queda apartado el dinero de la meta"
          right={<GlossaryHelpButton slug="apartado" />}
        >
          {goalAccount ? (
            <AccountProductRow
              account={goalAccount}
              display={display}
              variant="compact"
            />
          ) : (
            <Item variant="plain" className={"border-b border-border/60"}>
              <ItemMedia variant="icon">
                <WalletIcon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{"Cuenta asociada"}</ItemTitle>
              </ItemContent>
              <ItemActions>
                <span className="text-sm font-semibold tabular-nums">
                  {"Sin cuenta"}
                </span>
              </ItemActions>
            </Item>
          )}
          <Item variant="plain">
            <ItemMedia variant="icon">
              <PiggyBankIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{"Apartado"}</ItemTitle>
              <ItemDescription className="truncate text-xs">
                {"Reservado para la meta; sigue dentro del saldo de la cuenta."}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <span className="text-sm font-semibold tabular-nums">
                {formatFinanceMoney(goal.currentAmount, money)}
              </span>
            </ItemActions>
          </Item>
        </SummarySection>
      </div>

      <div className="mx-4 flex flex-col gap-3 rounded-3xl bg-background">
        <div className="flex gap-2">
          <Button
            className="flex-1"
            onClick={() => setOpenContributionSheet(true)}
          >
            <PlusIcon />
            Agregar aporte
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setWithdrawalOpen(true)}
          >
            <BanknoteIcon />
            Retirar
          </Button>
        </div>

        {contributionsQuery.isError ? (
          <ErrorState
            message={financeLoadErrorMessage(contributionsQuery.error)}
            onRetry={() => void contributionsQuery.refetch()}
            isRetrying={contributionsQuery.isFetching}
          />
        ) : null}

        <AsyncRegion
          pending={contributionsQuery.isPending}
          pendingFallback={
            <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          }
          empty={!contributionsQuery.isError && contributions.length === 0}
          emptyFallback={
            <Empty className="py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <PiggyBankIcon />
                </EmptyMedia>
                <EmptyTitle>Sin aportes</EmptyTitle>
                <EmptyDescription>
                  Registra el primero para que el avance deje de ser un número
                  escrito a mano.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          }
        >
          {contributions.length > 0 ? (
            <div className="rounded-2xl border border-border bg-card">
              {contributions.map((contribution, index) => (
                <Item
                  key={contribution.id}
                  variant="plain"
                  className={cn(
                    index !== contributions.length - 1 &&
                      "border-b border-border/60"
                  )}
                >
                  <ItemContent>
                    <ItemTitle>
                      {formatFinanceMoney(contribution.amount, money)}
                    </ItemTitle>
                    <ItemDescription className="truncate text-xs">
                      {[
                        contribution.kind === "WITHDRAWAL"
                          ? "Retiro"
                          : "Aporte",
                        formatCalendarDate(
                          contribution.contributedAt,
                          display.locale
                        ),
                        contribution.kind === "WITHDRAWAL"
                          ? accountName(contribution.destinationAccountId)
                          : null,
                        contribution.notes ?? "",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Opciones del aporte"
                      disabled={deleteContribution.isPending}
                      onClick={() =>
                        contributionMenuSheet.setOpen(true, contribution.id)
                      }
                    >
                      <MoreVerticalIcon className="size-4" />
                    </Button>
                  </ItemActions>
                </Item>
              ))}
            </div>
          ) : null}
          <InfiniteListSentinel
            hasNextPage={contributionsQuery.hasNextPage}
            isFetchingNextPage={contributionsQuery.isFetchingNextPage}
            onLoadMore={() => void contributionsQuery.fetchNextPage()}
          />
        </AsyncRegion>
      </div>

      <SavingsGoalContributionSheet
        open={openContributionSheet}
        onOpenChange={setOpenContributionSheet}
        goalId={goal.id}
        goalName={goal.name}
        currency={goal.currency}
        targetAmount={goal.targetAmount}
        currentAmount={goal.currentAmount}
        targetDate={goal.targetDate}
        goalAccountId={goal.accountId}
      />

      <SavingsGoalContributionSheet
        open={withdrawalOpen}
        onOpenChange={setWithdrawalOpen}
        goalId={goal.id}
        goalName={goal.name}
        currency={goal.currency}
        targetAmount={goal.targetAmount}
        currentAmount={goal.currentAmount}
        targetDate={goal.targetDate}
        goalAccountId={goal.accountId}
        mode="WITHDRAWAL"
      />

      <SavingsGoalSheet
        open={openGoalSheet}
        onOpenChange={setOpenGoalSheet}
        goal={goal}
        defaultCurrency={display.currency}
        pending={goalsQuery.isFetching}
      />

      <RecordOptionsSheet
        open={optionsOpen}
        onOpenChange={setOptionsOpen}
        description={goal.name}
        options={[
          {
            id: "add-contribution",
            title: "Agregar aporte",
            icon: PlusIcon,
            onPress: () => {
              setOptionsOpen(false)
              setOpenContributionSheet(true)
            },
          },
          {
            id: "withdraw",
            title: "Retirar dinero",
            icon: BanknoteIcon,
            onPress: () => {
              setOptionsOpen(false)
              setWithdrawalOpen(true)
            },
          },
          {
            id: "edit",
            title: "Editar meta",
            icon: PencilIcon,
            onPress: () => {
              setOptionsOpen(false)
              setOpenGoalSheet(true)
            },
          },
          {
            id: "delete",
            title: "Eliminar",
            icon: Trash2Icon,
            destructive: true,
            disabled: deleteGoal.isPending,
            onPress: () => setConfirmGoalOpen(true),
          },
        ]}
      />

      <RecordOptionsSheet
        open={contributionMenuSheet.open}
        onOpenChange={contributionMenuSheet.setOpen}
        title="Aporte"
        options={[
          {
            id: "delete-contribution",
            title: "Eliminar aporte",
            icon: Trash2Icon,
            destructive: true,
            disabled: deleteContribution.isPending,
            onPress: () => {
              setPendingContributionId(contributionMenuSheet.sheetId)
              contributionMenuSheet.setOpen(false)
            },
          },
        ]}
      />

      <AlertDialog
        open={confirmGoalOpen}
        onOpenChange={(open) => {
          if (!open && !deleteGoal.isPending) {
            setConfirmGoalOpen(false)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash2Icon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>¿Eliminar “{goal.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borran sus aportes. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteGoal.isPending}>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteGoal.isPending}
              onClick={() => void onDeleteGoal()}
            >
              {deleteGoal.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {deleteGoal.isPending ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={pendingContributionId !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !deleteContribution.isPending) {
            setPendingContributionId(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash2Icon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>
              ¿Eliminar “
              {pendingContribution
                ? formatFinanceMoney(pendingContribution.amount, money)
                : "el aporte"}
              ”?
            </AlertDialogTitle>
            <AlertDialogDescription>
              El saldo de la meta baja. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteContribution.isPending}>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteContribution.isPending}
              onClick={() => void removeContribution()}
            >
              {deleteContribution.isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {deleteContribution.isPending ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
