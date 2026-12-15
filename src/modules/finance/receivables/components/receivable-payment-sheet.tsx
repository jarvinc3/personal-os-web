"use client"

import type { ReactNode } from "react"
import { XIcon } from "lucide-react"

import { ReceivablePaymentFields } from "@/src/modules/finance/receivables/components/receivable-payment-fields"
import { useReceivablePaymentForm } from "@/src/modules/finance/receivables/hooks/use-receivable-payment-form"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useReceivables } from "@/src/modules/finance/shared/hooks/planning/use-receivables"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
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
import { usePicker } from "@/src/shared/hooks/use-picker"

type ReceivablePaymentSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  receivableId: string | null
  debtorName?: string
  outstandingLabel?: ReactNode
  outstanding?: number
  currency?: string
  display: FinanceMoneyDisplay
  pending?: boolean
}

export function ReceivablePaymentSheet({
  open,
  onOpenChange,
  receivableId,
  debtorName,
  outstandingLabel,
  outstanding,
  currency,
  display,
  pending = false,
}: ReceivablePaymentSheetProps) {
  const accountsQuery = useAccounts(open)
  const institutionsQuery = useInstitutions(open)
  const receivablesQuery = useReceivables(open)
  const activeAccounts = (accountsQuery.data ?? []).filter(
    (account) => account.isActive
  )
  const institutions = institutionsQuery.data ?? []
  const { picker, openPicker, closeHandlerFor } = usePicker<"none" | "account">(
    "none"
  )
  const form = useReceivablePaymentForm({
    open,
    receivableId,
    outstanding,
    currency,
    receivables: receivablesQuery.data ?? [],
    onOpenChange,
  })

  return (
    <>
      <Drawer open={open} onOpenChange={form.handleOpenChange}>
        <DrawerContent>
          <SheetHeader
            title="Registrar cobro"
            description={
              debtorName
                ? `Entra dinero de ${debtorName} a la cuenta.`
                : undefined
            }
            pending={pending}
            actions={
              <SheetHelpAction
                sheetKey={FINANCE_SHEET_KEYS.receivablePayment}
              />
            }
          />
          <SheetBody pending={pending}>
            <ReceivablePaymentFields
              form={form}
              accounts={activeAccounts}
              receivable={{ outstanding, outstandingLabel, currency }}
              display={display}
              onOpenAccount={() => openPicker("account")}
            />
          </SheetBody>
          {pending ? null : (
            <DrawerFooter className={SHEET_FOOTER_CLASS}>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => form.handleOpenChange(false)}
              >
                <XIcon className="size-4 shrink-0" aria-hidden="true" />
                Cancelar
              </Button>
              <Button
                type="button"
                disabled={
                  form.isPending ||
                  (form.excess.isExceeding && form.excess.handling === null) ||
                  form.excess.needsTarget
                }
                className="flex-1"
                onClick={() => void form.submit()}
              >
                {form.isPending ? <Spinner data-icon="inline-start" /> : null}
                Registrar
              </Button>
            </DrawerFooter>
          )}
        </DrawerContent>
        <DestinationPickerSheet
          open={picker === "account"}
          onOpenChange={closeHandlerFor("account")}
          institutions={institutions}
          accounts={activeAccounts}
          cards={[]}
          display={display}
          accountsOnly
          onSelect={(next) =>
            form.setAccount(splitLedgerTarget(next).accountId ?? "")
          }
        />
      </Drawer>

      {form.discardChangesDialog}
    </>
  )
}
