"use client"

import { SaveIcon, XIcon } from "lucide-react"

import { AccountBalanceSection } from "@/src/modules/finance/catalog/components/balances/account-balance-section"
import { useAccountBalanceForm } from "@/src/modules/finance/catalog/hooks/use-account-balance-form"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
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

type AccountBalanceSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  account: FinanceAccount | null
  display: FinanceMoneyDisplay
}

export function AccountBalanceSheet({
  open,
  onOpenChange,
  account,
  display,
}: AccountBalanceSheetProps) {
  const form = useAccountBalanceForm({ open, account, onOpenChange })

  return (
    <>
      <Drawer open={open} onOpenChange={form.requestOpenChange}>
        <DrawerContent>
          <SheetHeader
            title={
              account ? `Ajustar saldo · ${account.name}` : "Ajustar saldo"
            }
            description="El cambio queda como un reajuste. No cuenta como ingreso ni gasto."
            pending={form.isPending}
            actions={
              <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.accountBalance} />
            }
          />
          <SheetBody pending={form.isPending}>
            <AccountBalanceSection
              control={form.control}
              errors={form.errors}
              trigger={form.trigger}
              account={account}
              difference={form.difference}
              display={display}
            />
          </SheetBody>
          {form.isPending ? null : (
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
                disabled={form.isPending || !account}
                onClick={() => void form.submit()}
              >
                {form.isPending ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <SaveIcon className="size-4 shrink-0" />
                )}
                {form.isPending ? "Guardando..." : "Guardar"}
              </Button>
            </DrawerFooter>
          )}
        </DrawerContent>
      </Drawer>

      {form.discardChangesDialog}
    </>
  )
}
