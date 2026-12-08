"use client"

import { CalendarIcon, XIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import { ReceivableSheetAmounts } from "@/src/modules/finance/receivables/components/receivable-sheet-amounts"
import { ReceivableSheetIdentity } from "@/src/modules/finance/receivables/components/receivable-sheet-identity"
import { useReceivableForm } from "@/src/modules/finance/receivables/hooks/use-receivable-form"
import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import { FinanceCurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/finance-currency-picker-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import { SheetHelpAction } from "@/src/modules/help"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { usePicker } from "@/src/shared/hooks/use-picker"

type ReceivableSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  receivable: FinanceReceivable | null
  defaultCurrency: string
  pending?: boolean
}

export function ReceivableSheet({
  open,
  onOpenChange,
  receivable,
  defaultCurrency,
  pending = false,
}: ReceivableSheetProps) {
  const form = useReceivableForm({
    open,
    receivable,
    defaultCurrency,
    onOpenChange,
  })
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "currency"
  >("none")
  const currency = form.currency || defaultCurrency

  return (
    <>
      <Drawer open={open} onOpenChange={form.requestOpenChange}>
        <DrawerContent>
          <SheetHeader
            title={form.isEdit ? "Editar cobro" : "Nuevo cobro"}
            description="Al marcarlo Pagado se completa el monto con lo que falte."
            pending={pending}
            actions={
              <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.receivable} />
            }
          />
          <SheetBody pending={pending}>
            <ReceivableSheetIdentity
              control={form.control}
              errors={form.errors}
              isEdit={form.isEdit}
            />

            <ReceivableSheetAmounts
              control={form.control}
              errors={form.errors}
              trigger={form.trigger}
              currency={currency}
              isEdit={form.isEdit}
              onOpenCurrency={() => openPicker("currency")}
            />

            <SummarySection title="Fecha" icon={CalendarIcon}>
              <Controller
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FinanceDateField
                    label="Vencimiento"
                    value={field.value}
                    onChange={field.onChange}
                    optional
                  />
                )}
              />
            </SummarySection>
          </SheetBody>
          {pending ? null : (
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
                type="button"
                disabled={form.isPending}
                className="flex-1"
                onClick={() => void form.submit()}
              >
                {form.isPending ? <Spinner data-icon="inline-start" /> : null}
                Guardar
              </Button>
            </DrawerFooter>
          )}
        </DrawerContent>
        <FinanceCurrencyPickerSheet
          open={picker === "currency"}
          onOpenChange={closeHandlerFor("currency")}
          value={currency}
          onSelect={form.setCurrency}
        />
      </Drawer>

      {form.discardChangesDialog}
    </>
  )
}
