"use client"

import { SheetHelpAction } from "@/src/modules/help"
import {
  FINANCE_SETTINGS_SHEET_KEYS,
  FINANCE_SETTINGS_SHEETS,
  type FinanceSettingsSheetId,
} from "@/src/modules/finance/settings/lib/finance-settings-sheets"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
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
      </DrawerContent>
    </Drawer>
  )
}
