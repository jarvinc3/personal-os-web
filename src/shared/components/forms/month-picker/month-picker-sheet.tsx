import { CalendarDaysIcon, CheckIcon, XIcon } from "lucide-react"

import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import { ButtonGroup } from "@/src/shared/components/ui/button-group"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"

import type { MonthPickerLabels } from "./month-picker.types"
import { MonthPickerWheelColumns } from "./month-picker-wheel-columns"

type MonthPickerSheetProps = {
  id: string
  open: boolean
  draft: Date
  min?: Date
  max?: Date
  locale: string
  labels: MonthPickerLabels
  onDraftChange: (date: Date) => void
  onCancel: () => void
  onConfirm: () => void
  onSelectMonth?: () => void
}

/** Hoja con las ruedas de día, mes y año; confirma o revierte la fecha. */
export function MonthPickerSheet({
  id,
  open,
  draft,
  min,
  max,
  locale,
  labels,
  onDraftChange,
  onCancel,
  onConfirm,
  onSelectMonth,
}: MonthPickerSheetProps) {
  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          onCancel()
        }
      }}
    >
      <DrawerContent id={id}>
        <SheetHeader title={labels.title} />
        <SheetBody>
          <MonthPickerWheelColumns
            draft={draft}
            min={min}
            max={max}
            locale={locale}
            labels={labels}
            onDraftChange={onDraftChange}
          />
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <div className="flex w-full flex-col gap-2">
            {onSelectMonth ? (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={onSelectMonth}
              >
                <CalendarDaysIcon aria-hidden="true" />
                {labels.selectMonth}
              </Button>
            ) : null}
            <ButtonGroup className="w-full">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={onCancel}
              >
                <XIcon aria-hidden="true" />
                {labels.cancel}
              </Button>
              <Button type="button" className="flex-1" onClick={onConfirm}>
                <CheckIcon aria-hidden="true" />
                {labels.confirm}
              </Button>
            </ButtonGroup>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
