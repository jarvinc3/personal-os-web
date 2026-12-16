"use client"

import { SheetHelpAction } from "@/src/modules/help"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceBalanceDrift } from "@/src/modules/finance/shared/types/entities.types"
import { Button, buttonVariants } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import {
  ChevronRightIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"
import Link from "next/link"

function driftName(drift: FinanceBalanceDrift): string {
  return drift.name ?? (drift.accountId ? "Cuenta" : "Tarjeta")
}

function DriftCard({
  drift,
  display,
  href,
  pending,
  onRecalculate,
}: {
  drift: FinanceBalanceDrift
  display: FinanceMoneyDisplay
  href: string | null
  pending: boolean
  onRecalculate: () => void
}) {
  const driftDisplay = { ...display, currency: drift.currency }
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10">
          <TriangleAlertIcon className="size-5 text-destructive" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{driftName(drift)}</p>
          <p className="text-xs text-muted-foreground">
            {drift.currency} · Diferencia{" "}
            <span className="font-semibold text-destructive tabular-nums">
              <Money value={drift.difference} display={driftDisplay} />
            </span>
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-muted/50 px-2 py-1.5">
          <dt className="text-muted-foreground">Guardado</dt>
          <dd className="font-semibold tabular-nums">
            <Money value={drift.storedBalance} display={driftDisplay} />
          </dd>
        </div>
        <div className="rounded-xl bg-muted/50 px-2 py-1.5">
          <dt className="text-muted-foreground">Debería ser</dt>
          <dd className="font-semibold tabular-nums">
            <Money value={drift.expectedBalance} display={driftDisplay} />
          </dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className={PRESSABLE_CLASS}
          disabled={pending}
          onClick={onRecalculate}
        >
          {pending ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <RefreshCwIcon className="size-4 shrink-0" aria-hidden />
          )}
          Recalcular
        </Button>
        {href ? (
          <Link
            href={href}
            className={cn(buttonVariants({ size: "sm", variant: "ghost" }))}
          >
            <ChevronRightIcon className="size-4 shrink-0" aria-hidden />
            Revisar movimientos
          </Link>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground">
        Recalcular ajusta el saldo sin crear un movimiento.
      </p>
    </div>
  )
}

type IrregularitiesDriftsSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  drifts: readonly FinanceBalanceDrift[]
  display: FinanceMoneyDisplay
  driftHref: (drift: FinanceBalanceDrift) => string | null
  pending: boolean
  onRecalculate: (drift: FinanceBalanceDrift) => void
}

export function IrregularitiesDriftsSheet({
  open,
  onOpenChange,
  drifts,
  display,
  driftHref,
  pending,
  onRecalculate,
}: IrregularitiesDriftsSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title={`Descuadres (${drifts.length})`}
          description="Saldos que no cuadran con sus movimientos."
          actions={
            <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.balanceDrifts} />
          }
        />
        <SheetBody>
          {drifts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No queda ningún descuadre abierto.
            </p>
          ) : (
            drifts.map((drift) => (
              <DriftCard
                key={drift.id}
                drift={drift}
                display={display}
                href={driftHref(drift)}
                pending={pending}
                onRecalculate={() => onRecalculate(drift)}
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
