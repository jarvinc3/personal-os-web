"use client"

import { buildAmortizationPlan } from "@/src/modules/finance/loans/lib/amortization-plan"
import { Money } from "@/src/modules/finance/shared/components/money"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import {
  parseFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import {
  FINANCE_LOAN_INSTALLMENT_STATUS_LABEL,
  type FinanceLoanInstallment,
} from "@/src/modules/finance/shared/types/entities.types"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { SheetHelpAction } from "@/src/modules/help"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import type { VariantProps } from "class-variance-authority"
import { badgeVariants } from "@/src/shared/components/ui/badge"
import { CalendarClockIcon, XIcon } from "lucide-react"

type BadgeVariant = VariantProps<typeof badgeVariants>["variant"]

const INSTALLMENT_STATUS_VARIANT: Record<
  FinanceLoanInstallment["status"],
  BadgeVariant
> = {
  PENDING: "warning",
  PARTIAL: "warning",
  PAID: "success",
  OVERDUE: "destructive",
}

type LoanAmortizationSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  installments: readonly FinanceLoanInstallment[]
  currentBalance: string
  display: FinanceMoneyDisplay
}

export function LoanAmortizationSheet({
  open,
  onOpenChange,
  installments,
  currentBalance,
  display,
}: LoanAmortizationSheetProps) {
  const plan = buildAmortizationPlan(
    installments,
    parseFinanceMoney(currentBalance) ?? 0
  )

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Plan de amortización"
          description="Capital, interés y saldo restante de cada cuota"
          actions={
            <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.loanAmortization} />
          }
        />
        <SheetBody>
          {plan.length === 0 ? (
            <Empty className="py-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CalendarClockIcon />
                </EmptyMedia>
                <EmptyTitle>Sin cuotas para proyectar</EmptyTitle>
                <EmptyDescription>
                  Todavía no hay cuotas para proyectar.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <>
              {plan.some((row) => row.remainingBalance === null) ? (
                <p className="mb-3 rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
                  Una cuota no trae un capital legible, así que el saldo
                  restante queda en blanco. Revisa esa cuota con el banco.
                </p>
              ) : null}
              <div className="overflow-x-auto">
                <table className="w-full min-w-96 text-sm">
                  <thead>
                    <tr className="text-left text-xs text-muted-foreground uppercase">
                      <th className="py-2 pr-3 font-medium">Cuota</th>
                      <th className="py-2 pr-3 font-medium">Vence</th>
                      <th className="py-2 pr-3 text-right font-medium">
                        Capital
                      </th>
                      <th className="py-2 pr-3 text-right font-medium">
                        Interés
                      </th>
                      <th className="py-2 text-right font-medium">Saldo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plan.map((row) => (
                      <tr
                        key={row.installmentNo}
                        className="border-t border-border"
                      >
                        <td className="py-2 pr-3">
                          <span className="flex items-center gap-2">
                            {row.installmentNo}
                            <Badge
                              variant={INSTALLMENT_STATUS_VARIANT[row.status]}
                              className="shrink-0"
                            >
                              {
                                FINANCE_LOAN_INSTALLMENT_STATUS_LABEL[
                                  row.status
                                ]
                              }
                            </Badge>
                          </span>
                        </td>
                        <td className="py-2 pr-3 whitespace-nowrap text-muted-foreground">
                          {formatCalendarDate(row.dueDate, display.locale)}
                        </td>
                        <td className="py-2 pr-3 text-right tabular-nums">
                          <Money value={row.principal} display={display} />
                        </td>
                        <td className="py-2 pr-3 text-right tabular-nums">
                          <Money value={row.interest} display={display} />
                        </td>
                        <td className="py-2 text-right tabular-nums">
                          <Money
                            value={row.remainingBalance}
                            display={display}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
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
