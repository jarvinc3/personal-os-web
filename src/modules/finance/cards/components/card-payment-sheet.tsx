"use client"

import { XIcon } from "lucide-react"

import { CardPaymentDuplicateDialog } from "@/src/modules/finance/cards/components/card-payment-duplicate-dialog"
import { CardPaymentSection } from "@/src/modules/finance/cards/components/card-payment-section"
import { useCardPaymentForm } from "@/src/modules/finance/cards/hooks/use-card-payment-form"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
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
import { usePicker } from "@/src/shared/hooks/use-picker"

type CardPaymentSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  card: FinanceCard
  currencies: readonly string[]
  defaultCurrency: string
  minimumPayment?: string
  closingBalance?: string
}

export function CardPaymentSheet({
  open,
  onOpenChange,
  card,
  currencies,
  defaultCurrency,
  minimumPayment,
  closingBalance,
}: CardPaymentSheetProps) {
  const accountsQuery = useAccounts(open)
  const institutionsQuery = useInstitutions(open)
  const accounts = (accountsQuery.data ?? []).filter(
    (account) => account.isActive
  )
  const institutions = institutionsQuery.data ?? []
  const form = useCardPaymentForm({
    card,
    accounts,
    initialCurrency: currencies[0] ?? defaultCurrency,
    minimumPayment,
    closingBalance,
    onDone: () => onOpenChange(false),
  })
  const { picker, openPicker, closeHandlerFor } = usePicker<"none" | "account">(
    "none"
  )

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent>
          <SheetHeader
            title="Pagar tarjeta"
            description={`Sale de tu cuenta y sube el disponible de ${card.name}.`}
            pending={form.isPending}
            actions={
              <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.cardPayment} />
            }
          />
          <SheetBody pending={form.isPending}>
            <CardPaymentSection
              amount={{
                value: form.amount,
                error: form.amountError,
                currency: form.currency,
                currencies,
                minimum: form.minimum,
                closing: form.closing,
                onValueChange: form.setAmount,
                onCurrencyChange: form.setCurrency,
              }}
              account={{
                accounts,
                effectiveAccountId: form.effectiveAccountId,
                display: form.display,
                onOpen: () => openPicker("account"),
              }}
              date={{
                value: form.transactionDate,
                onChange: form.setTransactionDate,
              }}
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
                Pagar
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
          onSelect={(next) =>
            form.setAccountId(splitLedgerTarget(next).accountId ?? "")
          }
        />
      </Drawer>

      <CardPaymentDuplicateDialog
        duplicate={form.pendingDuplicate}
        record={{ card, accounts, sourceAccount: form.sourceAccount }}
        presentation={{ display: form.display, timeZone: form.timeZone }}
        actions={{
          isPending: form.isPending,
          onCancel: form.cancelDuplicate,
          onConfirm: () => void form.confirmDuplicate(),
        }}
      />
    </>
  )
}
