"use client"

import { useRouter } from "next/navigation"

import { CategorySheet } from "@/src/modules/finance/catalog"
import { IrregularitiesSheets } from "@/src/modules/finance/integrity"
import { MerchantEditSheet } from "@/src/modules/finance/merchants"
import { FinanceHeroSection } from "@/src/modules/finance/products/components/hero/hero-section"
import { ProductsHeroShortcuts } from "@/src/modules/finance/products/components/hero/products-hero-shortcuts"
import { InstitutionsStack } from "@/src/modules/finance/products/components/institutions-stack"
import { ProductsFab } from "@/src/modules/finance/products/components/products-fab"
import { ProductsShortcuts } from "@/src/modules/finance/products/components/products-shortcuts"
import { useInstitutionStackItems } from "@/src/modules/finance/products/hooks/use-institution-stack-items"
import { useProductsOverview } from "@/src/modules/finance/products/hooks/use-products-overview"
import { useProductsSheets } from "@/src/modules/finance/products/hooks/use-products-sheets"
import {
  balanceDriftHref,
  reconciliationStatusHref,
} from "@/src/modules/finance/products/lib/products-hrefs"
import { MissingBreakdownNotice } from "@/src/modules/finance/shared/components/layout/missing-breakdown-notice"
import { useRecalculateBalance } from "@/src/modules/finance/shared/hooks/accounts/use-integrity"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { recalculationPayload } from "@/src/modules/finance/shared/lib/reconciliation/integrity"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type FinanceProductsListProps = {
  enabled: boolean
  display: FinanceMoneyDisplay
}

export function FinanceProductsList({
  enabled,
  display,
}: FinanceProductsListProps) {
  const router = useRouter()
  const overview = useProductsOverview(enabled)
  const { integrityQuery, stackItems } = useInstitutionStackItems(
    overview,
    enabled
  )
  const recalculateBalance = useRecalculateBalance()
  const sheets = useProductsSheets(
    overview.categoriesQuery.data,
    overview.categoriesQuery.isPending
  )
  const moneyDisplay = {
    ...display,
    currency: overview.balanceSheetQuery.data?.baseCurrency ?? display.currency,
  }
  const global = overview.balanceSheetQuery.data?.global
  const drifts = integrityQuery.data?.drifts ?? []
  const reconciliationItems = overview.reconciliationItems ?? []
  const targets = {
    accounts: overview.accountsQuery.data ?? [],
    cards: overview.cardsQuery.data ?? [],
  }

  function recalculate(drift: Parameters<typeof recalculationPayload>[0]) {
    recalculateBalance.mutate(recalculationPayload(drift), {
      onSuccess: () => appToast.success({ text1: "Saldo corregido" }),
      onError: (error) => appToast.error({ text1: financeErrorMessage(error) }),
    })
  }

  return (
    <div className="flex flex-col gap-4">
      {overview.errorMessage ? (
        <ErrorState
          message={overview.errorMessage}
          onRetry={overview.refetch}
          isRetrying={overview.isRetrying}
        />
      ) : null}

      <FinanceHeroSection
        display={moneyDisplay}
        isPending={overview.balanceSheetQuery.isPending}
        hasData={Boolean(overview.balanceSheetQuery.data)}
        netWorth={global?.netWorth ?? null}
        netWorthComplete={global?.status === "COMPLETE"}
        netWorthHref={APP_ROUTES.app.financeWealth}
        currencyTotals={
          overview.balanceSheetQuery.data?.breakdown?.byCurrency ?? []
        }
      >
        <ProductsHeroShortcuts
          isEnabled={enabled}
          drifts={drifts}
          reconciliationItems={reconciliationItems}
        />
      </FinanceHeroSection>

      <IrregularitiesSheets
        drifts={drifts}
        reconciliationItems={reconciliationItems}
        display={moneyDisplay}
        driftHref={(drift) => balanceDriftHref(drift, targets)}
        reconciliationHref={(item) => reconciliationStatusHref(item, targets)}
        recalculatePending={recalculateBalance.isPending}
        onRecalculate={recalculate}
      />

      {overview.balanceSheetQuery.data &&
      !overview.balanceSheetQuery.data.breakdown ? (
        <MissingBreakdownNotice />
      ) : null}

      <div>
        <InstitutionsStack
          items={stackItems}
          display={moneyDisplay}
          isPending={overview.stackPending}
          trend={overview.trend}
          onCreate={() => router.push(APP_ROUTES.app.financeInstitutionNew)}
          onSelect={(item) => {
            if (item.kind === "institution") {
              router.push(APP_ROUTES.app.financeInstitution(item.id))
              return
            }
            router.push(APP_ROUTES.app.financeCashAccount(item.id))
          }}
        />
      </div>

      <ProductsShortcuts />

      <ProductsFab
        enabled={enabled}
        onInstitution={() => router.push(APP_ROUTES.app.financeInstitutionNew)}
        onMerchant={() => sheets.merchant.setOpen(true)}
        onCategory={sheets.category.create}
      />

      <MerchantEditSheet
        mode="create"
        open={sheets.merchant.open}
        onOpenChange={sheets.merchant.setOpen}
        merchant={null}
      />

      <CategorySheet
        open={sheets.category.open}
        onOpenChange={sheets.category.setOpen}
        pending={sheets.category.isLoading}
        category={sheets.category.editing}
        categories={overview.categoriesQuery.data ?? []}
      />
    </div>
  )
}
