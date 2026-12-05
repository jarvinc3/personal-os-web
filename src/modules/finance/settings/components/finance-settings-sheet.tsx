"use client"

import { SheetHelpAction } from "@/src/modules/help"
import {
  FINANCE_SETTINGS_SHEET_KEYS,
  FINANCE_SETTINGS_SHEETS,
  type FinanceSettingsSheetId,
} from "@/src/modules/finance/settings/lib/finance-settings-sheets"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { XIcon } from "lucide-react"
import type { ReactNode } from "react"

type FinanceSettingsSheetProps = {
  id: FinanceSettingsSheetId
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}

export function FinanceSettingsSheet({
  id,
  open,
  onOpenChange,
  children,
}: FinanceSettingsSheetProps) {
  const sheet = FINANCE_SETTINGS_SHEETS[id]

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title={sheet.title}
          description={sheet.description}
          actions={
            <SheetHelpAction sheetKey={FINANCE_SETTINGS_SHEET_KEYS[id]} />
          }
        />
        <SheetBody>{children}</SheetBody>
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
