"use client"

import {
  CopyIcon,
  GitMergeIcon,
  LinkIcon,
  UnlinkIcon,
  XIcon,
} from "lucide-react"

import { LoanProgressCard } from "@/src/modules/finance/loans"
import { ReceivableCard } from "@/src/modules/finance/receivables"
import { GoalCard } from "@/src/modules/finance/savings-goals"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import type { TransactionLinkedPlanning } from "@/src/modules/finance/transactions/hooks/use-transaction-detail"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  ALERT_SOFT_TONE_CLASS_NAME,
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type TransactionDuplicateAlertProps = {
  transaction: FinanceTransaction
  merging: boolean
  markingNotDuplicate: boolean
  onOpenMerge: () => void
  onMarkNotDuplicate: () => void
}

export function TransactionDuplicateAlert({
  transaction,
  merging,
  markingNotDuplicate,
  onOpenMerge,
  onMarkNotDuplicate,
}: TransactionDuplicateAlertProps) {
  if (!transaction.possibleDuplicateOfId) {
    return null
  }

  return (
    <Alert className={ALERT_SOFT_TONE_CLASS_NAME.warning}>
      <CopyIcon />
      <AlertTitle>¿Duplicado?</AlertTitle>
      <AlertDescription>
        Puede ser el mismo hecho que otro movimiento.
      </AlertDescription>
      <div className="col-start-2 mt-2 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={merging}
          onClick={onOpenMerge}
        >
          <GitMergeIcon className="size-4 shrink-0" />
          Unir
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={markingNotDuplicate}
          onClick={onMarkNotDuplicate}
        >
          <XIcon className="size-4 shrink-0" />
          No es duplicado
        </Button>
      </div>
    </Alert>
  )
}

type TransactionPlanningFieldProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  linkedPlanning: TransactionLinkedPlanning | null
  unlinking: boolean
  onOpenLink: () => void
  onOpenUnlink: () => void
}

function LinkedPlanningCard({
  transaction,
  display,
  linkedPlanning,
}: {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  linkedPlanning: TransactionLinkedPlanning
}) {
  if (linkedPlanning.pending) {
    return <Skeleton className="h-16 w-full rounded-2xl" aria-hidden />
  }
  if (linkedPlanning.goal) {
    return (
      <GoalCard
        goal={linkedPlanning.goal}
        display={display}
        variant="compact"
        href={APP_ROUTES.app.financeSavingsGoal(linkedPlanning.goal.id)}
      />
    )
  }
  if (linkedPlanning.receivable) {
    return (
      <ReceivableCard
        source={{ kind: "receivable", receivable: linkedPlanning.receivable }}
        display={display}
        variant="compact"
        href={APP_ROUTES.app.financeReceivable(linkedPlanning.receivable.id)}
      />
    )
  }
  if (linkedPlanning.loan) {
    return (
      <LoanProgressCard
        loan={linkedPlanning.loan}
        display={display}
        institution={linkedPlanning.institution}
        variant="compact"
        href={APP_ROUTES.app.financeLoan(linkedPlanning.loan.id)}
      />
    )
  }
  return (
    <p className="px-1 text-sm font-medium">
      {transaction.planningLink?.label}
    </p>
  )
}

export function TransactionPlanningField({
  transaction,
  display,
  linkedPlanning,
  unlinking,
  onOpenLink,
  onOpenUnlink,
}: TransactionPlanningFieldProps) {
  if (transaction.planningLink) {
    const unlinkLabel = `Quitar vínculo de ${transaction.planningLink.label}`
    return (
      <SummarySection
        title="Planificación"
        icon={LinkIcon}
        right={
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={unlinking}
            aria-label={unlinkLabel}
            title={unlinkLabel}
            onClick={onOpenUnlink}
          >
            <UnlinkIcon className="size-3 shrink-0" aria-hidden />
            Quitar vínculo
          </Button>
        }
      >
        {linkedPlanning ? (
          <LinkedPlanningCard
            transaction={transaction}
            display={display}
            linkedPlanning={linkedPlanning}
          />
        ) : (
          <p className="px-1 text-sm font-medium">
            {transaction.planningLink.label}
          </p>
        )}
      </SummarySection>
    )
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="h-10 w-full sm:w-fit"
      onClick={onOpenLink}
    >
      <LinkIcon className="size-4 shrink-0" aria-hidden />
      Vincular a cuota, cobro o meta
    </Button>
  )
}
