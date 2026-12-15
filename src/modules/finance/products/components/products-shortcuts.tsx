"use client"

import { useQueryClient } from "@tanstack/react-query"
import { LandmarkIcon, StoreIcon, TagsIcon, Trash2Icon } from "lucide-react"

import { ProductsShortcut } from "@/src/modules/finance/products/components/products-shortcut"
import { FINANCE_SECTION_LABEL_CLASS } from "@/src/modules/finance/shared/components/layout/section-label"
import { bankChargesQuery } from "@/src/modules/finance/shared/hooks/transactions/use-reconciliations"
import { todayDateInput } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { prefetchFinanceCategories } from "@/src/modules/finance/shared/lib/query/finance-prefetch"
import { bankChargesRange } from "@/src/modules/finance/shared/lib/reconciliation/reconciliation"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

export function ProductsShortcuts() {
  const queryClient = useQueryClient()

  return (
    <div className="flex flex-col gap-2">
      <p className={FINANCE_SECTION_LABEL_CLASS}>Atajos</p>
      <ProductsShortcut
        href={APP_ROUTES.app.financeBankCharges}
        title="Cargos bancarios"
        description="Ajustes al conciliar cuentas y tarjetas"
        icon={LandmarkIcon}
        prefetch={() => {
          void queryClient.prefetchQuery(
            bankChargesQuery(bankChargesRange(todayDateInput()))
          )
        }}
      />
      <ProductsShortcut
        href={APP_ROUTES.app.financeCategories}
        title="Categorías"
        description="Organiza gastos e ingresos"
        icon={TagsIcon}
        prefetch={() => {
          void prefetchFinanceCategories(queryClient)
        }}
      />
      <ProductsShortcut
        href={APP_ROUTES.app.financeMerchants}
        title="Comercios"
        description="Quién recibe tu dinero y cuánto"
        icon={StoreIcon}
      />
      <ProductsShortcut
        href={APP_ROUTES.app.financeRecycleBin}
        title="Papelera de reciclaje"
        description="Restaura lo archivado o eliminado"
        icon={Trash2Icon}
      />
    </div>
  )
}
