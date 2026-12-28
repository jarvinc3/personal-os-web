"use client"

import { LinkGoalsTab } from "@/src/modules/finance/transactions/components/transaction-detail/link-goals-tab"
import type { LinkGoalTargets } from "@/src/modules/finance/transactions/components/transaction-detail/use-transaction-link-targets"
import { PickerCancelFooter } from "@/src/modules/finance/shared/components/pickers/picker-cancel-footer"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"

type TransferGoalChoiceSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  goals: readonly FinanceSavingsGoal[]
  display: FinanceMoneyDisplay
  pending?: boolean
  onSelect: (goalId: string) => void
}

export function TransferGoalChoiceSheet({
  open,
  onOpenChange,
  goals,
  display,
  pending = false,
  onSelect,
}: TransferGoalChoiceSheetProps) {
  const targets: LinkGoalTargets = {
    goals,
    display,
    onSelect: (body) => {
      if (body.kind !== "SAVINGS_CONTRIBUTION") {
        throw new Error(
          `Tipo de vínculo inesperado para una meta: ${body.kind}`
        )
      }
      onSelect(body.goalId)
    },
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Elegir meta"
          description="Elige la meta a la que quieres contar este movimiento como aporte."
        />
        <SheetBody pending={pending}>
          <LinkGoalsTab targets={targets} />
        </SheetBody>
        <PickerCancelFooter onCancel={() => onOpenChange(false)} />
      </DrawerContent>
    </Drawer>
  )
}
