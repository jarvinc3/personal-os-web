"use client"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SheetHeaderMenu } from "@/src/shared/components/sheets/sheet-header-menu"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  CheckIcon,
  EraserIcon,
  LayersIcon,
  XIcon,
} from "lucide-react"

const FLOW_FILTERS = [
  { value: "ALL", label: "Todos", icon: LayersIcon },
  { value: "CREDIT", label: "Ingresos", icon: ArrowUpRightIcon },
  { value: "DEBIT", label: "Egresos", icon: ArrowDownLeftIcon },
] as const

export type FlowFilter = (typeof FLOW_FILTERS)[number]["value"]

type InstrumentMovementsFilterSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  flow: FlowFilter
  onFlowChange: (flow: FlowFilter) => void
  dateFrom: string
  onDateFromChange: (value: string) => void
  dateTo: string
  onDateToChange: (value: string) => void
}

export function InstrumentMovementsFilterSheet({
  open,
  onOpenChange,
  flow,
  onFlowChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
}: InstrumentMovementsFilterSheetProps) {
  function clearFilters() {
    onFlowChange("ALL")
    onDateFromChange("")
    onDateToChange("")
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Filtros"
          description="Tipo de movimiento y rango de fechas"
          actions={
            <SheetHeaderMenu
              label="Opciones de los filtros"
              actions={[
                {
                  id: "clear",
                  label: "Limpiar",
                  icon: EraserIcon,
                  onSelect: clearFilters,
                },
              ]}
            />
          }
        />
        <SheetBody>
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {FLOW_FILTERS.map((option) => {
                const Icon = option.icon
                return (
                  <Button
                    key={option.value}
                    type="button"
                    size="sm"
                    variant={flow === option.value ? "default" : "outline"}
                    className={cn("rounded-full", PRESSABLE_CLASS)}
                    onClick={() => onFlowChange(option.value)}
                  >
                    <Icon className="size-4 shrink-0" />
                    {option.label}
                  </Button>
                )
              })}
            </div>
            <FinanceDateField
              label="Desde"
              value={dateFrom}
              onChange={onDateFromChange}
              optional
            />
            <FinanceDateField
              label="Hasta"
              value={dateTo}
              onChange={onDateToChange}
              optional
            />
          </div>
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
          <Button
            type="button"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            <CheckIcon className="size-4 shrink-0" aria-hidden="true" />
            Aplicar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
