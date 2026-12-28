"use client"

import { XIcon } from "lucide-react"

import { AccountSheet } from "@/src/modules/finance/catalog"
import { FinanceCurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/finance-currency-picker-sheet"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"
import { SavingsGoalIdentitySection } from "@/src/modules/finance/savings-goals/components/savings-goal-identity-section"
import { SavingsGoalOptionalSection } from "@/src/modules/finance/savings-goals/components/savings-goal-optional-section"
import { SavingsGoalProgressSection } from "@/src/modules/finance/savings-goals/components/savings-goal-progress-section"
import { useSavingsGoalSheet } from "@/src/modules/finance/savings-goals/hooks/use-savings-goal-sheet"
import { DEDICATED_GOAL_ACCOUNT_TYPES } from "@/src/modules/finance/savings-goals/lib/savings-goal-accounts"
import { SheetHelpAction } from "@/src/modules/help"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { Spinner } from "@/src/shared/components/ui/spinner"

type SavingsGoalSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  goal: FinanceSavingsGoal | null
  defaultCurrency: string
  pending?: boolean
}

export function SavingsGoalSheet({
  open,
  onOpenChange,
  goal,
  defaultCurrency,
  pending = false,
}: SavingsGoalSheetProps) {
  const state = useSavingsGoalSheet({
    open,
    onOpenChange,
    goal,
    defaultCurrency,
  })

  return (
    <>
      <Drawer open={open} onOpenChange={state.requestOpenChange}>
        <DrawerContent>
          <SheetHeader
            title={state.isEdit ? "Editar meta" : "Nueva meta"}
            description="Objetivo, fecha y cuenta de la meta."
            pending={pending}
            actions={<SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.savings} />}
          />
          <SheetBody pending={pending}>
            <SavingsGoalIdentitySection state={state} />
            <SavingsGoalProgressSection state={state} />
            <SavingsGoalOptionalSection state={state} />
          </SheetBody>
          {!pending ? (
            <DrawerFooter className={SHEET_FOOTER_CLASS}>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => state.requestOpenChange(false)}
              >
                <XIcon className="size-4 shrink-0" aria-hidden="true" />
                Cancelar
              </Button>
              <Button
                type="button"
                disabled={state.isPending}
                className="flex-1"
                onClick={state.onSubmit}
              >
                {state.isPending ? <Spinner data-icon="inline-start" /> : null}
                Guardar
              </Button>
            </DrawerFooter>
          ) : null}
        </DrawerContent>
        <FinanceCurrencyPickerSheet
          open={state.picker === "currency"}
          onOpenChange={state.closeHandlerFor("currency")}
          value={state.currency || defaultCurrency}
          onSelect={(next) =>
            state.setValue("currency", next, { shouldValidate: true })
          }
        />

        <DestinationPickerSheet
          open={state.picker === "account"}
          onOpenChange={state.closeHandlerFor("account")}
          institutions={state.institutions}
          accounts={state.eligibleAccounts}
          cards={[]}
          display={state.display}
          accountsOnly
          onSelect={(next) =>
            state.setValue(
              "accountId",
              splitLedgerTarget(next).accountId ?? "",
              {
                shouldValidate: true,
              }
            )
          }
        />

        <AccountSheet
          open={state.picker === "accountCreate"}
          onOpenChange={state.closeHandlerFor("accountCreate")}
          account={null}
          institutions={state.institutions}
          defaultCurrency={state.currency || defaultCurrency}
          defaultType={state.isDedicated ? "INVESTMENT" : "SAVINGS"}
          allowedTypes={
            state.isDedicated ? DEDICATED_GOAL_ACCOUNT_TYPES : undefined
          }
          pickerMode="local"
          onCreated={state.selectCreatedAccount}
        />
      </Drawer>

      {state.discardChangesDialog}
    </>
  )
}
