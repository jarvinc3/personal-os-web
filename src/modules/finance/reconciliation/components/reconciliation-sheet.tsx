"use client"

import { SaveIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { ReconciliationBalanceSection } from "@/src/modules/finance/reconciliation/components/reconciliation-balance-section"
import { ReconciliationCurrenciesSection } from "@/src/modules/finance/reconciliation/components/reconciliation-currencies-section"
import { ReconciliationLinesSection } from "@/src/modules/finance/reconciliation/components/reconciliation-lines-section"
import { useReconciliationLines } from "@/src/modules/finance/reconciliation/hooks/use-reconciliation-lines"
import { useReconciliationValues } from "@/src/modules/finance/reconciliation/hooks/use-reconciliation-values"
import {
  reconciliationTargetForCurrency,
  type ReconciliationBalance,
  type ReconciliationSheetTarget,
} from "@/src/modules/finance/reconciliation/lib/reconciliation-target"
import { useCreateReconciliation } from "@/src/modules/finance/shared/hooks/transactions/use-reconciliations"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { SheetHelpAction, type SheetGlossaryKey } from "@/src/modules/help"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type ReconciliationSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  target: ReconciliationSheetTarget
  balances?: readonly ReconciliationBalance[]
  display: FinanceMoneyDisplay
  helpSheetKey: SheetGlossaryKey
}

export function ReconciliationSheet(props: ReconciliationSheetProps) {
  const { open, target } = props

  return (
    <ReconciliationSheetForm
      key={`${open}:${target.kind}:${target.id}:${target.currency}`}
      {...props}
    />
  )
}

type ReconciliationSheetFooterProps = {
  canSubmit: boolean
  onCancel: () => void
  onSubmit: () => void
}

function ReconciliationSheetFooter({
  canSubmit,
  onCancel,
  onSubmit,
}: ReconciliationSheetFooterProps) {
  return (
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
      <Button
        type="button"
        variant="outline"
        className="flex-1"
        onClick={onCancel}
      >
        <XIcon className="size-4 shrink-0" aria-hidden="true" />
        Cancelar
      </Button>
      <Button className="flex-1" disabled={!canSubmit} onClick={onSubmit}>
        <SaveIcon className="size-4 shrink-0" />
        Conciliar
      </Button>
    </DrawerFooter>
  )
}

function ReconciliationSheetForm({
  open,
  onOpenChange,
  target,
  balances,
  display,
  helpSheetKey,
}: ReconciliationSheetProps) {
  const createMutation = useCreateReconciliation()
  const [selectedCurrency, setSelectedCurrency] = useState(target.currency)
  const balanceOptions = balances ?? []
  const canChooseCurrency = target.kind === "card" && balanceOptions.length > 1
  const activeTarget = reconciliationTargetForCurrency({
    target,
    balances: balanceOptions,
    currency: selectedCurrency,
  })
  const values = useReconciliationValues({ open, target: activeTarget })
  const moneyDisplay = { ...display, currency: activeTarget.currency }
  const lines = useReconciliationLines({
    suggestion: values.previewQuery.data?.suggestedAdjustments,
    difference: values.difference,
    resetKey: `${activeTarget.kind}:${activeTarget.id}:${activeTarget.currency}`,
  })
  const canSubmit =
    values.previewBody !== null &&
    values.difference !== null &&
    (!lines.needsLines || lines.matches) &&
    !createMutation.isPending

  async function onSubmit(): Promise<void> {
    if (!values.previewBody) {
      appToast.error({ text1: "Escribe el saldo real del banco" })
      return
    }
    if (!canSubmit) {
      appToast.error({ text1: "Los ajustes deben sumar la diferencia" })
      return
    }
    try {
      await createMutation.mutateAsync({
        ...values.previewBody,
        adjustments: lines.payloads(),
      })
      appToast.success({ text1: "Cuenta conciliada" })
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title={`Conciliar · ${target.name}`}
          description="Escribe el saldo que ves en el banco."
          pending={createMutation.isPending}
          actions={<SheetHelpAction sheetKey={helpSheetKey} />}
        />
        <SheetBody pending={createMutation.isPending}>
          {canChooseCurrency ? (
            <ReconciliationCurrenciesSection
              balances={balanceOptions}
              selectedCurrency={activeTarget.currency}
              display={display}
              onSelect={setSelectedCurrency}
            />
          ) : null}

          <ReconciliationBalanceSection
            appBalance={values.appBalance}
            realBalance={values.realBalance}
            asOfDate={values.asOfDate}
            difference={values.difference}
            currency={activeTarget.currency}
            display={moneyDisplay}
            onRealBalanceChange={values.setRealBalance}
            onAsOfDateChange={values.setAsOfDate}
          />

          {lines.needsLines && values.difference !== null ? (
            <ReconciliationLinesSection
              lines={lines.lines}
              linesTotal={lines.total}
              difference={values.difference}
              matches={lines.matches}
              currency={activeTarget.currency}
              display={moneyDisplay}
              onUpdate={lines.update}
              onAdd={lines.add}
              onRemove={lines.remove}
            />
          ) : null}
        </SheetBody>
        {createMutation.isPending ? null : (
          <ReconciliationSheetFooter
            canSubmit={canSubmit}
            onCancel={() => onOpenChange(false)}
            onSubmit={() => void onSubmit()}
          />
        )}
      </DrawerContent>
    </Drawer>
  )
}
