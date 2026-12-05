"use client"

import { GlossaryHelpButton } from "@/src/modules/help"
import { IrregularitiesDriftsSheet } from "@/src/modules/finance/integrity/components/irregularities-drifts-sheet"
import { IrregularitiesReconciliationSheet } from "@/src/modules/finance/integrity/components/irregularities-reconciliation-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { pendingReconciliationItems } from "@/src/modules/finance/shared/lib/reconciliation/reconciliation-pending"
import type {
  FinanceBalanceDrift,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { CircleAlertIcon, RefreshCwIcon, ScaleIcon, XIcon } from "lucide-react"
import { useState } from "react"

type IrregularitiesSectionProps = {
  drifts: readonly FinanceBalanceDrift[]
  reconciliationItems: readonly FinanceReconciliationStatusItem[]
  display: FinanceMoneyDisplay
  /** Product detail where the movement history can be reviewed. */
  driftHref: (drift: FinanceBalanceDrift) => string | null
  /** Product detail with its reconciliation sheet already open. */
  reconciliationHref: (item: FinanceReconciliationStatusItem) => string | null
  onRecalculate: (drift: FinanceBalanceDrift) => void
  recalculatePending: boolean
  className?: string
}

const INDICATOR_CLASS =
  "inline-flex items-center gap-1 rounded-full border border-border bg-card p-1"

/** The two irregularity indicators with their sheets and glossary help. */
export function IrregularitiesSection({
  drifts,
  reconciliationItems,
  display,
  driftHref,
  reconciliationHref,
  onRecalculate,
  recalculatePending,
  className,
}: IrregularitiesSectionProps) {
  const driftSheet = useSheetParam(FINANCE_SHEET_KEYS.balanceDrifts)
  const reconciliationSheet = useSheetParam(
    FINANCE_SHEET_KEYS.pendingReconciliations
  )
  const [confirmDrift, setConfirmDrift] = useState<FinanceBalanceDrift | null>(
    null
  )
  const pendingReconciliations = pendingReconciliationItems(reconciliationItems)

  if (drifts.length === 0 && pendingReconciliations.length === 0) {
    return null
  }

  return (
    <>
      <div className={cn("flex flex-wrap items-center gap-2", className)}>
        {drifts.length > 0 ? (
          <div className={INDICATOR_CLASS}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={cn(
                PRESSABLE_CLASS,
                "rounded-full text-destructive hover:text-destructive"
              )}
              onClick={() => driftSheet.setOpen(true)}
            >
              <CircleAlertIcon className="size-4" aria-hidden />
              Descuadres ({drifts.length})
            </Button>
            <GlossaryHelpButton slug="descuadre" label="Qué es un descuadre" />
          </div>
        ) : null}

        {pendingReconciliations.length > 0 ? (
          <div className={INDICATOR_CLASS}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={cn(
                PRESSABLE_CLASS,
                "rounded-full text-warning hover:text-warning"
              )}
              onClick={() => reconciliationSheet.setOpen(true)}
            >
              <ScaleIcon className="size-4" aria-hidden />
              Sin conciliar ({pendingReconciliations.length})
            </Button>
            <GlossaryHelpButton
              slug="sin-conciliar"
              label="Qué significa sin conciliar"
            />
          </div>
        ) : null}
      </div>

      <IrregularitiesDriftsSheet
        open={driftSheet.open}
        onOpenChange={driftSheet.setOpen}
        drifts={drifts}
        display={display}
        driftHref={driftHref}
        pending={recalculatePending}
        onRecalculate={setConfirmDrift}
      />

      <IrregularitiesReconciliationSheet
        open={reconciliationSheet.open}
        onOpenChange={reconciliationSheet.setOpen}
        items={pendingReconciliations}
        display={display}
        reconciliationHref={reconciliationHref}
      />

      <AlertDialog
        open={confirmDrift !== null}
        onOpenChange={(open) => {
          if (!open && !recalculatePending) {
            setConfirmDrift(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-muted text-muted-foreground">
              <RefreshCwIcon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>¿Recalcular el saldo?</AlertDialogTitle>
            <AlertDialogDescription>
              El saldo guardado se corrige a la suma de los movimientos
              confirmados. No se crea ningún movimiento.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={recalculatePending}>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={recalculatePending}
              onClick={() => {
                if (confirmDrift) {
                  onRecalculate(confirmDrift)
                  setConfirmDrift(null)
                }
              }}
            >
              {recalculatePending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <RefreshCwIcon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {recalculatePending ? "Recalculando..." : "Recalcular"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
