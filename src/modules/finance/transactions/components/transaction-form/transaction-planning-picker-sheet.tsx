"use client"

import { ChevronRightIcon } from "lucide-react"

import { ReceivableCard } from "@/src/modules/finance/receivables"
import { GoalCard } from "@/src/modules/finance/savings-goals"
import { Money } from "@/src/modules/finance/shared/components/money"
import { PickerCancelFooter } from "@/src/modules/finance/shared/components/pickers/picker-cancel-footer"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  FINANCE_LOAN_INSTALLMENT_STATUS_LABEL,
  type FinanceLoanInstallmentStatus,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  planningSelectionFromTarget,
  planningTargetMatchesSelection,
  type PlanningTarget,
} from "@/src/modules/finance/transactions/lib/transaction/planning/planning-link-compatibility"
import { SummaryGroup } from "@/src/shared/components/data-display/summary"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/src/shared/components/ui/item"

type PlanningInstallmentTarget = Extract<
  PlanningTarget,
  { kind: "LOAN_INSTALLMENT" }
>

function isInstallment(
  target: PlanningTarget
): target is PlanningInstallmentTarget {
  return target.kind === "LOAN_INSTALLMENT"
}

function isGoal(
  target: PlanningTarget
): target is Extract<PlanningTarget, { kind: "SAVINGS_CONTRIBUTION" }> {
  return target.kind === "SAVINGS_CONTRIBUTION"
}

function isReceivable(
  target: PlanningTarget
): target is Extract<PlanningTarget, { kind: "RECEIVABLE_PAYMENT" }> {
  return target.kind === "RECEIVABLE_PAYMENT"
}

type TransactionPlanningPickerSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  targets: readonly PlanningTarget[]
  selected: PlanningTarget | null
  display: FinanceMoneyDisplay
  onSelect: (target: PlanningTarget) => void
}

export function TransactionPlanningPickerSheet({
  open,
  onOpenChange,
  targets,
  selected,
  display,
  onSelect,
}: TransactionPlanningPickerSheetProps) {
  const installments = targets.filter(isInstallment)
  const goals = targets.filter(isGoal)
  const receivables = targets.filter(isReceivable)
  const selectedLink = selected ? planningSelectionFromTarget(selected) : null
  const isSelected = (target: PlanningTarget): boolean =>
    selectedLink !== null &&
    planningTargetMatchesSelection(target, selectedLink)

  function choose(target: PlanningTarget) {
    onSelect(target)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Vincular planificación"
          description="Elige la cuota, meta o cobro al que se vincula este movimiento."
        />
        <SheetBody>
          {targets.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No hay destinos compatibles.
            </p>
          ) : null}

          {installments.length > 0 ? (
            <SummaryGroup title="Cuota">
              {installments.map((target) => (
                <InstallmentRow
                  key={target.installmentId}
                  target={target}
                  selected={isSelected(target)}
                  display={display}
                  onChoose={() => choose(target)}
                />
              ))}
            </SummaryGroup>
          ) : null}

          {goals.length > 0 ? (
            <SummaryGroup title="Meta">
              {goals.map((target) => (
                <GoalCard
                  key={target.goalId}
                  goal={target.goal}
                  display={display}
                  variant="compact"
                  selected={isSelected(target)}
                  onPress={() => choose(target)}
                />
              ))}
            </SummaryGroup>
          ) : null}

          {receivables.length > 0 ? (
            <SummaryGroup title="Cobro">
              {receivables.map((target) => (
                <ReceivableCard
                  key={target.receivableId}
                  source={{ kind: "receivable", receivable: target.receivable }}
                  display={display}
                  variant="compact"
                  selected={isSelected(target)}
                  onPress={() => choose(target)}
                />
              ))}
            </SummaryGroup>
          ) : null}
        </SheetBody>
        <PickerCancelFooter onCancel={() => onOpenChange(false)} />
      </DrawerContent>
    </Drawer>
  )
}

function InstallmentRow({
  target,
  selected,
  display,
  onChoose,
}: {
  target: PlanningInstallmentTarget
  selected: boolean
  display: FinanceMoneyDisplay
  onChoose: () => void
}) {
  const statusLabel =
    FINANCE_LOAN_INSTALLMENT_STATUS_LABEL[
      target.status as FinanceLoanInstallmentStatus
    ] ?? ""
  return (
    <Item
      variant="default"
      render={
        <button type="button" aria-pressed={selected} onClick={onChoose} />
      }
    >
      <ItemContent>
        <ItemTitle>{target.label}</ItemTitle>
        <ItemDescription className="truncate text-xs">
          {`Vence ${formatCalendarDate(target.dueDate, display.locale)} · ${statusLabel}`}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <span className="text-sm font-semibold tabular-nums">
          <Money
            value={target.amount}
            display={{ ...display, currency: target.currency }}
          />
        </span>
        <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
      </ItemActions>
    </Item>
  )
}
