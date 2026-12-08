"use client"

import { HandCoinsIcon, XIcon } from "lucide-react"

import { LoanPrepaymentSection } from "@/src/modules/finance/loans/components/loan-prepayment-section"
import { useLoanPrepaymentForm } from "@/src/modules/finance/loans/hooks/use-loan-prepayment-form"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { SheetHelpAction } from "@/src/modules/help"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { usePicker } from "@/src/shared/hooks/use-picker"

type LoanPrepaymentSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  loanId: string
  lenderName: string
  currency: string
  penaltyPct: string | null
  /** «Se paga desde» del préstamo: la cuenta que se propone para el abono. */
  loanAccountId: string | null
  /** Cuotas actuales del préstamo, para explicar si el plazo cambia. */
  currentInstallments: number
}

export function LoanPrepaymentSheet({
  open,
  onOpenChange,
  loanId,
  lenderName,
  currency,
  penaltyPct,
  loanAccountId,
  currentInstallments,
}: LoanPrepaymentSheetProps) {
  const accountsQuery = useAccounts(open)
  const institutionsQuery = useInstitutions(open)
  const accounts = (accountsQuery.data ?? []).filter(
    (account) => account.isActive
  )
  const institutions = institutionsQuery.data ?? []
  const { picker, openPicker, closeHandlerFor } = usePicker<"none" | "account">(
    "none"
  )
  const form = useLoanPrepaymentForm({
    open,
    loanId,
    currency,
    penaltyPct,
    loanAccountId,
    currentInstallments,
    accounts,
    onOpenChange,
  })

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent>
          <SheetHeader
            title="Abonar a capital"
            description={`Reduce la deuda de ${lenderName}.`}
            pending={form.isPending}
            actions={
              <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.loanPrepayment} />
            }
          />
          <SheetBody pending={form.isPending}>
            <LoanPrepaymentSection
              amount={{
                value: form.amount,
                error: form.amountError,
                currency,
                onChange: form.setAmount,
              }}
              mode={form.mode}
              onModeChange={form.setMode}
              account={{
                accounts,
                effectiveAccountId: form.effectiveAccountId,
                display: form.display,
                onOpen: () => openPicker("account"),
              }}
              previewLines={form.previewLines}
              penalty={form.penalty}
              display={form.display}
            />
          </SheetBody>
          {form.isPending ? null : (
            <DrawerFooter className={SHEET_FOOTER_CLASS}>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                <XIcon className="size-4 shrink-0" aria-hidden="true" />
                Cancelar
              </Button>
              <Button
                type="button"
                className="flex-1"
                onClick={() => void form.submit()}
              >
                <HandCoinsIcon className="size-4 shrink-0" />
                Abonar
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
    </>
  )
}
