"use client"

import { useQueryClient } from "@tanstack/react-query"
import {
  ChevronRightIcon,
  LandmarkIcon,
  StoreIcon,
  TagsIcon,
  Trash2Icon,
} from "lucide-react"
import Link from "next/link"

import { bankChargesQuery } from "@/src/modules/finance/shared/hooks/transactions/use-reconciliations"
import { todayDateInput } from "@/src/modules/finance/shared/lib/ledger/ledger-form"
import { prefetchFinanceCategories } from "@/src/modules/finance/shared/lib/query/finance-prefetch"
import { bankChargesRange } from "@/src/modules/finance/shared/lib/reconciliation/reconciliation"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"

/** Prefetch on hover and on keyboard focus for the shortcut the user is about to open. */
function prefetchBankCharges(queryClient: ReturnType<typeof useQueryClient>) {
  return () => {
    void queryClient.prefetchQuery(
      bankChargesQuery(bankChargesRange(todayDateInput()))
    )
  }
}

function prefetchCategories(queryClient: ReturnType<typeof useQueryClient>) {
  return () => {
    void prefetchFinanceCategories(queryClient)
  }
}

export function ProductsShortcuts() {
  const queryClient = useQueryClient()
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm text-muted-foreground">Atajos</span>
      <div
        onPointerEnter={prefetchBankCharges(queryClient)}
        onFocusCapture={prefetchBankCharges(queryClient)}
      >
        <Item
          variant="default"
          className={"px-3"}
          render={<Link href={APP_ROUTES.app.financeBankCharges} />}
        >
          <ItemMedia variant="icon">
            <LandmarkIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{"Cargos bancarios"}</ItemTitle>
            <ItemDescription className="truncate text-xs">
              {"Ajustes al conciliar cuentas y tarjetas"}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
            <LinkPendingOverlay />
          </ItemActions>
        </Item>
      </div>

      <div
        onPointerEnter={prefetchCategories(queryClient)}
        onFocusCapture={prefetchCategories(queryClient)}
      >
        <Item
          variant="default"
          className={"px-3"}
          render={<Link href={APP_ROUTES.app.financeCategories} />}
        >
          <ItemMedia variant="icon">
            <TagsIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{"Categorías"}</ItemTitle>
            <ItemDescription className="truncate text-xs">
              {"Organiza gastos e ingresos"}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
            <LinkPendingOverlay />
          </ItemActions>
        </Item>
      </div>

      <Item
        variant="default"
        className={"px-3"}
        render={<Link href={APP_ROUTES.app.financeMerchants} />}
      >
        <ItemMedia variant="icon">
          <StoreIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{"Comercios"}</ItemTitle>
          <ItemDescription className="truncate text-xs">
            {"Quién recibe tu dinero y cuánto"}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
          <LinkPendingOverlay />
        </ItemActions>
      </Item>

      <Item
        variant="default"
        className={"px-3"}
        render={<Link href={APP_ROUTES.app.financeRecycleBin} />}
      >
        <ItemMedia variant="icon">
          <Trash2Icon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{"Papelera de reciclaje"}</ItemTitle>
          <ItemDescription className="truncate text-xs">
            {"Restaura lo archivado o eliminado"}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
          <LinkPendingOverlay />
        </ItemActions>
      </Item>
    </div>
  )
}
