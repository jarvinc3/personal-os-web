"use client"

import { SheetHelpAction } from "@/src/modules/help"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceReconciliationStatusItem } from "@/src/modules/finance/shared/types/entities.types"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { ChevronRightIcon, ScaleIcon, XIcon } from "lucide-react"
import Link from "next/link"

function ReconciliationCard({
  item,
  display,
  href,
}: {
  item: FinanceReconciliationStatusItem
  display: FinanceMoneyDisplay
  href: string | null
}) {
  const institution = item.institutionName?.trim() ?? ""
  const showsInstitution =
    institution.length > 0 &&
    institution.toLowerCase() !== item.name.trim().toLowerCase()
  const content = (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-warning/15">
        <ScaleIcon className="size-5 text-warning" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{item.name}</span>
        <span className="block truncate text-xs text-muted-foreground tabular-nums">
          {showsInstitution ? `${institution} · ` : null}
          <Money
            value={item.balance}
            display={{ ...display, currency: item.currency }}
          />
        </span>
      </span>
      {href ? (
        <ChevronRightIcon
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
      ) : null}
    </>
  )
  const className =
    "flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left"

  if (!href) {
    return <div className={className}>{content}</div>
  }

  return (
    <Link
      href={href}
      className={cn(className, PRESSABLE_CLASS)}
      aria-label={`Conciliar ${item.name}`}
    >
      {content}
    </Link>
  )
}

type IrregularitiesReconciliationSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: readonly FinanceReconciliationStatusItem[]
  display: FinanceMoneyDisplay
  reconciliationHref: (item: FinanceReconciliationStatusItem) => string | null
}

export function IrregularitiesReconciliationSheet({
  open,
  onOpenChange,
  items,
  display,
  reconciliationHref,
}: IrregularitiesReconciliationSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title={`Sin conciliar (${items.length})`}
          description="Productos que todavía no cerraste contra el banco este mes."
          actions={
            <SheetHelpAction
              sheetKey={FINANCE_SHEET_KEYS.pendingReconciliations}
            />
          }
        />
        <SheetBody>
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Todos los productos están conciliados este mes.
            </p>
          ) : (
            items.map((item) => (
              <ReconciliationCard
                key={item.key}
                item={item}
                display={display}
                href={reconciliationHref(item)}
              />
            ))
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
            Cancelar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
