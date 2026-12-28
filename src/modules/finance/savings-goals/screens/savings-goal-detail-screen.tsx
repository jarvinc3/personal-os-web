"use client"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { SavingsGoalAccountSummary } from "@/src/modules/finance/savings-goals/components/savings-goal-account-summary"
import { SavingsGoalContributions } from "@/src/modules/finance/savings-goals/components/savings-goal-contributions"
import { SavingsGoalDetailHero } from "@/src/modules/finance/savings-goals/components/savings-goal-detail-hero"
import { SavingsGoalDetailOverlays } from "@/src/modules/finance/savings-goals/components/savings-goal-detail-overlays"
import { useSavingsGoalActions } from "@/src/modules/finance/savings-goals/hooks/use-savings-goal-actions"
import { useSavingsGoalDetail } from "@/src/modules/finance/savings-goals/hooks/use-savings-goal-detail"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import { MoreVerticalIcon, PiggyBankIcon } from "lucide-react"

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
  const detail = useSavingsGoalDetail(goalId)
  const goalSheet = useSheetParam(FINANCE_SHEET_KEYS.savings)
  const contributionSheet = useSheetParam(
    FINANCE_SHEET_KEYS.savingsContribution
  )
  const withdrawalSheet = useSheetParam(FINANCE_SHEET_KEYS.savingsWithdrawal)
  const optionsSheet = useSheetParam(FINANCE_SHEET_KEYS.savingsOptions)
  const actions = useSavingsGoalActions({
    goal: detail.goal,
    contributions: detail.contributions.items,
    closeOptions: () => optionsSheet.setOpen(false),
  })
  const handleBack = useBackTo(detail.backHref)

  usePageHeader(
    {
      variant: "secondary",
      title: detail.title,
      onBack: handleBack,
      actions: (
        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-full"
          aria-label="Opciones de la meta"
          onClick={() => optionsSheet.setOpen(true)}
        >
          <MoreVerticalIcon className="size-4.5" />
        </Button>
      ),
      accentColor: ACCENT_FALLBACK_COLOR,
    },
    [handleBack, detail.title, optionsSheet.setOpen]
  )

  if (detail.isPending && !detail.goal) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  const goal = detail.goal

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
      {detail.loadErrorMessage ? (
        <div className="mb-3">
          <ErrorState
            message={detail.loadErrorMessage}
            onRetry={detail.retry}
            isRetrying={detail.isRetrying}
          />
        </div>
      ) : null}

      <SavingsGoalDetailHero
        goal={goal}
        money={detail.money}
        progress={detail.progress}
        remaining={detail.remaining}
        surplus={detail.surplus}
        targetDateCaption={detail.targetDateCaption}
      />
      <SavingsGoalAccountSummary
        goal={goal}
        account={detail.goalAccount}
        display={detail.display}
        money={detail.money}
      />
      <SavingsGoalContributions
        mode={goal.mode}
        money={detail.money}
        locale={detail.display.locale}
        accounts={detail.accounts}
        contributions={detail.contributions}
        onAddContribution={() => contributionSheet.setOpen(true)}
        onWithdraw={() => withdrawalSheet.setOpen(true)}
        onOpenContributionMenu={(contributionId) =>
          actions.contributionMenu.onSelect(contributionId)
        }
        menuPending={actions.contributionDelete.pending}
      />
      <SavingsGoalDetailOverlays
        goal={goal}
        money={detail.money}
        baseCurrency={detail.display.currency}
        formPending={detail.isRetrying}
        sheets={{
          goal: goalSheet,
          contribution: contributionSheet,
          withdrawal: withdrawalSheet,
          options: optionsSheet,
        }}
        actions={actions}
        dialogs={actions.dialogs}
      />
    </>
  )
}
