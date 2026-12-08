"use client"

import { describeFinanceSettingsSheet } from "@/src/modules/finance/settings/lib/finance-settings-sheet-description"
import {
  FINANCE_SETTINGS_SHEETS,
  type FinanceSettingsSheetId,
} from "@/src/modules/finance/settings/lib/finance-settings-sheets"
import type { FinanceModuleConfig } from "@/src/modules/settings/types/module-config.types"
import { Card } from "@/src/shared/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { getModule } from "@/src/shared/constants/module-registry"
import { ChevronRightIcon } from "lucide-react"

const MODULE_ACCENT = getModule("finance").accent

const SHEET_IDS = Object.keys(
  FINANCE_SETTINGS_SHEETS
) as FinanceSettingsSheetId[]

type FinanceSettingsConfigRowsProps = {
  config: FinanceModuleConfig
  accounts: readonly { id: string; name: string }[]
  onOpenSheet: (id: FinanceSettingsSheetId) => void
}

export function FinanceSettingsConfigRows({
  config,
  accounts,
  onOpenSheet,
}: FinanceSettingsConfigRowsProps) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Configuración
      </h2>
      <Card className="gap-0 bg-card p-1">
        <ItemGroup className="gap-0 divide-y divide-border/60">
          {SHEET_IDS.map((id) => {
            const sheet = FINANCE_SETTINGS_SHEETS[id]
            const SheetIcon = sheet.icon
            return (
              <Item
                key={id}
                variant="plain"
                className="min-h-[52px] px-3 py-3"
                render={
                  <button type="button" onClick={() => onOpenSheet(id)} />
                }
              >
                <ItemMedia
                  className="size-9 rounded-md"
                  style={{ backgroundColor: `${MODULE_ACCENT}20` }}
                >
                  <SheetIcon
                    className="size-4.5"
                    style={{ color: MODULE_ACCENT }}
                  />
                </ItemMedia>
                <ItemContent className="gap-0.5">
                  <ItemTitle className="text-sm font-normal md:text-base">
                    {sheet.title}
                  </ItemTitle>
                  <ItemDescription className="text-xs">
                    {sheet.description}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <ItemValue className="max-w-[40vw] truncate text-xs md:max-w-[14rem] md:text-right">
                    {describeFinanceSettingsSheet({ id, config, accounts })}
                  </ItemValue>
                  <ChevronRightIcon className="size-4.5 text-muted-foreground" />
                </ItemActions>
              </Item>
            )
          })}
        </ItemGroup>
      </Card>
    </section>
  )
}
