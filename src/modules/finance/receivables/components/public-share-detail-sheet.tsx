"use client"

import type { ReactNode } from "react"
import { NotebookPenIcon, WalletIcon, XIcon } from "lucide-react"

import { PublicShareHero } from "@/src/modules/finance/receivables/components/public-share-hero"
import { PublicSharePayments } from "@/src/modules/finance/receivables/components/public-share-payments"
import {
  publicShareDetailDescription,
  type PublicReceivableShareItem,
} from "@/src/modules/finance/receivables/lib/public-receivable-share"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { Money } from "@/src/modules/finance/shared/components/money"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { SheetHelpAction } from "@/src/modules/help"
import { SummarySection } from "@/src/shared/components/data-display/summary"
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
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"

type PublicShareDetailSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: PublicReceivableShareItem | null
  ownerFirstName: string
  display: FinanceMoneyDisplay
}

export function PublicShareDetailSheet({
  open,
  onOpenChange,
  item,
  ownerFirstName,
  display,
}: PublicShareDetailSheetProps) {
  if (!item) {
    return null
  }

  const money = { ...display, currency: item.currency }
  const rows: Array<{
    label: string
    value: ReactNode
    tone?: "success"
  }> = [
    {
      label: "Monto total",
      value: <Money value={item.amount} display={money} />,
    },
    {
      label: "Pagado",
      value: <Money value={item.paid} display={money} />,
      tone: "success",
    },
    {
      label: "Pendiente",
      value: <Money value={item.pending} display={money} />,
    },
    {
      label: "Creado",
      value: formatCalendarDate(item.createdAt, display.locale),
    },
  ]
  if (item.dueDate) {
    rows.push({
      label: "Vence",
      value: formatCalendarDate(item.dueDate, display.locale),
    })
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title={item.concept}
          description={publicShareDetailDescription(ownerFirstName)}
          actions={
            <SheetHelpAction
              sheetKey={FINANCE_SHEET_KEYS.publicReceivableDetail}
            />
          }
        />
        <SheetBody>
          <PublicShareHero item={item} display={display} />

          <SummarySection title="Resumen" icon={WalletIcon}>
            {rows.map((row, index) => (
              <Item
                key={row.label}
                variant="plain"
                className={cn(
                  !(index === rows.length - 1) && "border-b border-border/60"
                )}
              >
                <ItemContent>
                  <ItemTitle>{row.label}</ItemTitle>
                </ItemContent>
                <ItemActions>
                  <span className="text-sm font-semibold tabular-nums">
                    {row.tone === "success" ? (
                      <span className="text-success">{row.value}</span>
                    ) : (
                      row.value
                    )}
                  </span>
                </ItemActions>
              </Item>
            ))}
          </SummarySection>

          {item.note ? (
            <SummarySection title="Nota" icon={NotebookPenIcon}>
              <p className="px-2 text-sm">{item.note}</p>
            </SummarySection>
          ) : null}

          <PublicSharePayments item={item} display={display} />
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
