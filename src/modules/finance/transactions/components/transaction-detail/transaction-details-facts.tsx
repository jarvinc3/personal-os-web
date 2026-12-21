"use client"

import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import { CardProductRow } from "@/src/modules/finance/shared/components/product-rows/card-product-row"
import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import { MerchantCard } from "@/src/modules/finance/merchants"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCategory,
  FinanceMerchant,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { DetailField } from "@/src/modules/finance/transactions/components/transaction-detail/detail-field"
import { TransactionPlanningField } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-links"
import type { TransactionProduct } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type TransactionDetailsFactsProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
  accounts: readonly FinanceAccount[]
  product: TransactionProduct | null
  merchant: FinanceMerchant | null
  unlinking: boolean
  onOpenLink: () => void
  onOpenUnlink: () => void
}

function ProductFieldValue({
  product,
  accounts,
  display,
}: {
  product: TransactionProduct | null
  accounts: readonly FinanceAccount[]
  display: FinanceMoneyDisplay
}) {
  if (!product) {
    return <span className="text-sm text-muted-foreground">—</span>
  }
  if (product.kind === "card") {
    return (
      <CardProductRow
        card={product.card}
        accounts={accounts}
        display={display}
        variant="compact"
        href={product.href}
      />
    )
  }
  if (product.kind === "account") {
    return (
      <AccountProductRow
        account={product.account}
        display={display}
        variant="compact"
        href={product.href}
      />
    )
  }
  return <span className="text-sm font-medium">{product.name}</span>
}

function CategoryFieldValue({
  category,
}: {
  category: FinanceCategory | null
}) {
  if (!category) {
    return <span className="text-sm text-muted-foreground">Sin categoría</span>
  }
  return (
    <CategoryCard
      name={category.name}
      icon={category.icon}
      color={category.color}
      isSystem={category.isSystem}
      variant="chip"
    />
  )
}

function MerchantFieldValue({
  transaction,
  merchant,
  merchantCategory,
  display,
}: {
  transaction: FinanceTransaction
  merchant: FinanceMerchant | null
  merchantCategory: FinanceCategory | null
  display: FinanceMoneyDisplay
}) {
  if (!merchant) {
    return (
      <span className="text-sm">
        {transaction.merchantName ?? transaction.merchant ?? "Sin comercio"}
      </span>
    )
  }
  return (
    <MerchantCard
      merchant={merchant}
      category={merchantCategory}
      display={display}
      variant="compact"
      href={APP_ROUTES.app.financeMerchant(merchant.id)}
    />
  )
}

export function TransactionDetailsFacts({
  transaction,
  display,
  categories,
  accounts,
  product,
  merchant,
  unlinking,
  onOpenLink,
  onOpenUnlink,
}: TransactionDetailsFactsProps) {
  const category = transaction.categoryId
    ? (categories.find((item) => item.id === transaction.categoryId) ?? null)
    : null
  const merchantCategory = merchant?.categoryId
    ? (categories.find((item) => item.id === merchant.categoryId) ?? null)
    : null
  const merchantLabel = transaction.type === "CREDIT" ? "Origen" : "Comercio"

  return (
    <>
      <DetailField label="Tarjeta o cuenta">
        <ProductFieldValue
          product={product}
          accounts={accounts}
          display={display}
        />
      </DetailField>

      <DetailField label="Categoría">
        <CategoryFieldValue category={category} />
      </DetailField>

      <DetailField label={merchantLabel}>
        <MerchantFieldValue
          transaction={transaction}
          merchant={merchant}
          merchantCategory={merchantCategory}
          display={display}
        />
      </DetailField>

      <TransactionPlanningField
        transaction={transaction}
        unlinking={unlinking}
        onOpenLink={onOpenLink}
        onOpenUnlink={onOpenUnlink}
      />
    </>
  )
}
