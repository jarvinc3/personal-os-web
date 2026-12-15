"use client"

import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  FINANCE_LOAN_INSTALLMENT_STATUS_LABEL,
  type FinanceLoanInstallment,
} from "@/src/modules/finance/shared/types/entities.types"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { SheetHelpAction } from "@/src/modules/help"
import { Button, buttonVariants } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { cn } from "@/src/shared/lib/utils"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { HandCoinsIcon, ReceiptIcon, XIcon } from "lucide-react"
import Link from "next/link"

type InstallmentDetailSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  installment: FinanceLoanInstallment | null
  display: FinanceMoneyDisplay
  /** Only the oldest unpaid installment can be paid. */
  canPay?: boolean
  onPay?: () => void
}

export function InstallmentDetailSheet({
  open,
  onOpenChange,
  installment,
  display,
  canPay = false,
  onPay,
}: InstallmentDetailSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title={
            installment
              ? `Cuota ${installment.installmentNo}`
              : "Detalle de cuota"
          }
          description={
            installment
              ? `Vence ${formatCalendarDate(installment.dueDate, display.locale)} · ${FINANCE_LOAN_INSTALLMENT_STATUS_LABEL[installment.status]}`
              : undefined
          }
          actions={
            <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.installmentDetail} />
          }
        />
        <SheetBody>
          {installment ? (
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-border bg-card">
                {[
                  { title: "Cuota", value: installment.amount },
                  { title: "Capital", value: installment.principal },
                  { title: "Interés", value: installment.interest },
                  { title: "Seguro", value: installment.insurance },
                  { title: "Cargos", value: installment.fees },
                  { title: "Mora", value: installment.lateFee },
                  { title: "Pagado", value: installment.paidAmount },
                ].map((row, index, rows) => (
                  <Item
                    key={row.title}
                    variant="plain"
                    className={cn(
                      index !== rows.length - 1 && "border-b border-border/60"
                    )}
                  >
                    <ItemContent>
                      <ItemTitle>{row.title}</ItemTitle>
                    </ItemContent>
                    <ItemActions>
                      <span className="text-sm font-semibold tabular-nums">
                        <Money value={row.value} display={display} />
                      </span>
                    </ItemActions>
                  </Item>
                ))}
              </div>

              {canPay && onPay ? (
                <Button type="button" className="w-full" onClick={onPay}>
                  <HandCoinsIcon className="size-4 shrink-0" />
                  Pagar cuota
                </Button>
              ) : null}

              {installment.transactionId ? (
                <Link
                  href={APP_ROUTES.app.financeTransaction(
                    installment.transactionId
                  )}
                  className={cn(
                    buttonVariants({
                      variant: "outline",
                      className: "relative w-full",
                    })
                  )}
                >
                  <ReceiptIcon className="size-4 shrink-0" />
                  Ver movimiento
                  <LinkPendingOverlay spinnerClassName="size-4" />
                </Link>
              ) : null}
            </div>
          ) : null}
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cerrar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
