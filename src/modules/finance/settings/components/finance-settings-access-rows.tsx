"use client"

import { Card } from "@/src/shared/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { getModule } from "@/src/shared/constants/module-registry"
import {
  ChevronRightIcon,
  Coins,
  Scale,
  Tags,
  type LucideIcon,
} from "lucide-react"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import Link from "next/link"

const MODULE_ACCENT = getModule("finance").accent

type AccessRow = {
  key: string
  label: string
  description: string
  icon: LucideIcon
  href: string
}

const ACCESS_ROWS: readonly AccessRow[] = [
  {
    key: "categories",
    label: "Categorías",
    description: "Gestiona las categorías de movimientos.",
    icon: Tags,
    href: APP_ROUTES.app.financeCategories,
  },
  {
    key: "currencies",
    label: "Monedas",
    description: "Monedas y tasas del ledger.",
    icon: Coins,
    href: APP_ROUTES.app.settingsFinanceCurrencies,
  },
  {
    key: "reconciliation",
    label: "Conciliación",
    description: "Cierres y cargos bancarios.",
    icon: Scale,
    href: APP_ROUTES.app.financeBankCharges,
  },
]

export function FinanceSettingsAccessRows() {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Accesos
      </h2>
      <Card className="gap-0 bg-card p-1">
        <ItemGroup className="gap-0 divide-y divide-border/60">
          {ACCESS_ROWS.map(({ key, label, description, icon: Icon, href }) => (
            <Item
              key={key}
              variant="plain"
              className="min-h-[52px] px-3 py-3"
              render={<Link href={href} className="relative" />}
            >
              <ItemMedia
                className="size-9 rounded-md"
                style={{ backgroundColor: `${MODULE_ACCENT}20` }}
              >
                <Icon className="size-4.5" style={{ color: MODULE_ACCENT }} />
              </ItemMedia>
              <ItemContent className="gap-0.5">
                <ItemTitle className="text-sm font-normal md:text-base">
                  {label}
                </ItemTitle>
                <ItemDescription className="text-xs">
                  {description}
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <ChevronRightIcon className="size-4.5 text-muted-foreground" />
                <LinkPendingOverlay />
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </Card>
    </section>
  )
}
