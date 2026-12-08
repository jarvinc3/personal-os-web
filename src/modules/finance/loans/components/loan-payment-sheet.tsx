"use client"

import { HandCoinsIcon, XIcon } from "lucide-react"

import { LoanInstallmentSummary } from "@/src/modules/finance/loans/components/loan-installment-summary"
import { LoanPaymentSection } from "@/src/modules/finance/loans/components/loan-payment-section"
import { useLoanPaymentForm } from "@/src/modules/finance/loans/hooks/use-loan-payment-form"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import type { FinanceLoanInstallment } from "@/src/modules/finance/shared/types/entities.types"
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
import { FieldDescription } from "@/src/shared/components/ui/field"
import { usePicker } from "@/src/shared/hooks/use-picker"

type LoanPaymentSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  loanId: string
  lenderName: string
  currency: string
  /** «Se paga desde» del préstamo. */
  loanAccountId: string | null
  installment: FinanceLoanInstallment | null
}

export function LoanPaymentSheet({
  open,
  onOpenChange,
  loanId,
  lenderName,
  currency,
  loanAccountId,
  installment,
}: LoanPaymentSheetProps) {
  const accountsQuery = useAccounts(open)
  const institutionsQuery = useInstitutions(open)
  const accounts = (accountsQuery.data ?? []).filter(
    (account) => account.isActive
  )
  const institutions = institutionsQuery.data ?? []
  const { picker, openPicker, closeHandlerFor } = usePicker<"none" | "account">(
    "none"
  )
  const form = useLoanPaymentForm({
    loanId,
    currency,
    loanAccountId,
    installment,
    accounts,
    onOpenChange,
  })

  return (
    <Drawer open={open} onOpenChange={form.handleOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Pagar cuota"
          description={`Paga la cuota pendiente más antigua de ${lenderName}.`}
          pending={form.isPending}
          actions={
            <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.loanPayment} />
          }
        />
        <SheetBody pending={form.isPending}>
          {installment ? (
            <>
              <LoanInstallmentSummary
                installment={installment}
                dueTotal={form.dueTotal}
                display={form.display}
              />
              <LoanPaymentSection
                amount={{
                  value: form.writtenAmount,
                  error: form.amountError,
                  currency,
                  onChange: form.changeAmount,
                }}
                excess={{
                  amount: form.excess,
                  needsChoice: form.needsExcessChoice,
                  asPrepayment: form.excessAsPrepayment,
                  parsedAmount: form.parsedAmount,
                  dueTotal: form.dueTotal,
                  onApplyToCapital: form.applyExcessToCapital,
                  onCorrect: form.correctAmount,
                }}
                account={{
                  accounts,
                  effectiveAccountId: form.effectiveAccountId,
                  display: form.display,
                  onOpen: () => openPicker("account"),
                }}
              />
            </>
          ) : (
            <FieldDescription className="text-xs">
              Este préstamo no tiene cuotas pendientes.
            </FieldDescription>
          )}
        </SheetBody>
        {form.isPending ? null : (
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
              className="flex-1"
              disabled={!form.canSubmit}
              onClick={() => void form.submit()}
            >
              <HandCoinsIcon className="size-4 shrink-0" />
              Pagar cuota
            </Button>
          </DrawerFooter>
        )}
      </DrawerContent>
      <DestinationPickerSheet
        open={picker === "account"}
        onOpenChange={closeHandlerFor("account")}
        institutions={institutions}
        accounts={accounts}
        cards={[]}
        display={form.display}
        accountsOnly
        onSelect={form.selectAccountDestination}
      />
    </Drawer>
  )
}
