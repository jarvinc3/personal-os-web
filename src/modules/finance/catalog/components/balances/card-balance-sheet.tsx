"use client"

import { SaveIcon, XIcon } from "lucide-react"

import { CardBalanceCurrencies } from "@/src/modules/finance/catalog/components/balances/card-balance-currencies"
import { CardBalanceDeleteDialog } from "@/src/modules/finance/catalog/components/balances/card-balance-delete-dialog"
import { CardBalanceEditSection } from "@/src/modules/finance/catalog/components/balances/card-balance-edit-section"
import { useCardBalanceForm } from "@/src/modules/finance/catalog/hooks/use-card-balance-form"
import { useCardBalanceSave } from "@/src/modules/finance/catalog/hooks/use-card-balance-save"
import { FinanceCurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/finance-currency-picker-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { canManageCardBalances } from "@/src/modules/finance/shared/lib/instruments/cards/card-balances"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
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

type CardBalanceSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  card: FinanceCard | null
  defaultCurrency: string
  display?: FinanceMoneyDisplay
  pending?: boolean
}

export function CardBalanceSheet({
  open,
  onOpenChange,
  card,
  defaultCurrency,
  display,
  pending = false,
}: CardBalanceSheetProps) {
  if (card && !canManageCardBalances(card)) {
    return null
  }

  return (
    <CardBalanceSheetForm
      key={`${open ? "open" : "closed"}:${card?.id ?? "none"}`}
      open={open}
      onOpenChange={onOpenChange}
      card={card}
      defaultCurrency={defaultCurrency}
      display={display}
      pending={pending}
    />
  )
}

function CardBalanceSheetForm({
  open,
  onOpenChange,
  card,
  defaultCurrency,
  display,
  pending = false,
}: CardBalanceSheetProps) {
  const form = useCardBalanceForm({ card, defaultCurrency, onOpenChange })
  const save = useCardBalanceSave({
    card,
    mode: form.mode,
    existingCurrencies: form.existingCurrencies,
    handleSubmit: form.handleSubmit,
    onDone: () => onOpenChange(false),
  })
  const currency = form.selectedCurrency || defaultCurrency
  const busy = pending || save.saving

  return (
    <>
      <Drawer open={open} onOpenChange={form.requestOpenChange}>
        <DrawerContent>
          <SheetHeader
            title={card ? `Saldos · ${card.name}` : "Saldos de tarjeta"}
            description="El saldo nuevo queda como un reajuste. El límite de crédito se guarda aparte."
            pending={busy}
            actions={
              <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.cardBalance} />
            }
          />
          <SheetBody pending={busy}>
            <CardBalanceCurrencies
              balances={card?.balances ?? []}
              selectedCurrency={form.selectedCurrency}
              isAdding={form.isAdding}
              canAddCurrency={form.canAddCurrency}
              display={display}
              locale={form.formatLocale}
              onSelect={form.selectExisting}
              onAdd={form.startAdd}
            />

            <CardBalanceEditSection
              form={{
                control: form.control,
                errors: form.errors,
                trigger: form.trigger,
              }}
              cardType={card?.type}
              title={
                form.isAdding ? "Nueva moneda" : `Editar ${form.mode.currency}`
              }
              currency={currency}
              difference={form.difference}
              display={display}
              locale={form.formatLocale}
              saving={save.saving}
              isAdding={form.isAdding}
              onOpenCurrency={
                form.isAdding ? () => form.openPicker("currency") : undefined
              }
              onAskDelete={save.askDelete}
            />
          </SheetBody>
          {busy ? null : (
            <DrawerFooter className={SHEET_FOOTER_CLASS}>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => form.requestOpenChange(false)}
              >
                <XIcon className="size-4 shrink-0" aria-hidden="true" />
                Cancelar
              </Button>
              <Button
                className="flex-1"
                disabled={save.saving || !card}
                onClick={() => void save.submit()}
              >
                {save.saving ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <SaveIcon className="size-4 shrink-0" />
                )}
                {save.saving ? "Guardando..." : "Guardar"}
              </Button>
            </DrawerFooter>
          )}
        </DrawerContent>
        {form.discardChangesDialog}

        <CardBalanceDeleteDialog
          open={save.confirmDeleteOpen}
          currency={form.mode.currency}
          isDeleting={save.isDeleting}
          onOpenChange={save.setConfirmDeleteOpen}
          onConfirm={() => void save.deleteCurrency()}
        />

        <FinanceCurrencyPickerSheet
          open={form.picker === "currency"}
          onOpenChange={form.closeHandlerFor("currency")}
          value={currency}
          onSelect={(next) =>
            form.setValue("currency", next, { shouldValidate: true })
          }
        />
      </Drawer>
    </>
  )
}
