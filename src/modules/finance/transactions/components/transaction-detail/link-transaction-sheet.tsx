"use client"

import { FieldDescription } from "@/src/shared/components/ui/field"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"
import { SheetHelpAction } from "@/src/modules/help"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { LinkGoalsTab } from "@/src/modules/finance/transactions/components/transaction-detail/link-goals-tab"
import { LinkInstallmentsTab } from "@/src/modules/finance/transactions/components/transaction-detail/link-installments-tab"
import { LinkReceivablesTab } from "@/src/modules/finance/transactions/components/transaction-detail/link-receivables-tab"
import {
  LINK_TABS,
  useTransactionLinkTargets,
} from "@/src/modules/finance/transactions/components/transaction-detail/use-transaction-link-targets"
import { ChevronLeftIcon, XIcon } from "lucide-react"

type LinkTransactionSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  transactionId: string
  display: FinanceMoneyDisplay
  onLinked: () => void
}

export function LinkTransactionSheet({
  open,
  onOpenChange,
  transactionId,
  display,
  onLinked,
}: LinkTransactionSheetProps) {
  const { tabsBehavior, installmentTargets, receivableTargets, goalTargets } =
    useTransactionLinkTargets({
      open,
      transactionId,
      display,
      onOpenChange,
      onLinked,
    })

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Vincular movimiento"
          description="No crea dinero: enlaza el movimiento a la planificación."
          actions={
            <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.linkTransaction} />
          }
        />
        <SheetBody>
          <FieldDescription className="text-xs">
            Solo registra el efecto en la planificación; no crea dinero nuevo.
          </FieldDescription>
          <Tabs {...tabsBehavior}>
            <TabsList className="w-full">
              <TabsTrigger value={LINK_TABS.installment}>Cuota</TabsTrigger>
              <TabsTrigger value={LINK_TABS.receivable}>Cobro</TabsTrigger>
              <TabsTrigger value={LINK_TABS.goal}>Meta</TabsTrigger>
            </TabsList>
            <TabsContent
              value={LINK_TABS.installment}
              className="flex flex-col gap-2 pt-3"
            >
              <LinkInstallmentsTab targets={installmentTargets} />
            </TabsContent>
            <TabsContent
              value={LINK_TABS.receivable}
              className="flex flex-col gap-2 pt-3"
            >
              <LinkReceivablesTab targets={receivableTargets} />
            </TabsContent>
            <TabsContent
              value={LINK_TABS.goal}
              className="flex flex-col gap-2 pt-3"
            >
              <LinkGoalsTab targets={goalTargets} />
            </TabsContent>
          </Tabs>
        </SheetBody>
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
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
