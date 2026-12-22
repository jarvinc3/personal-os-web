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
import type { TransactionProduct } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type TransactionDetailsFactsProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
  accounts: readonly FinanceAccount[]
  product: TransactionProduct | null
  merchant: FinanceMerchant | null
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

const CATEGORY_CARD_CLASS =
  "rounded-2xl border border-border bg-muted/60 shadow-xs"

function CategoryFieldValue({
  category,
}: {
  category: FinanceCategory | null
}) {
  if (!category) {
    return (
      <CategoryCard
        name="Sin categoría"
        icon={null}
        isSystem={false}
        className={CATEGORY_CARD_CLASS}
      />
    )
  }
  return (
    <CategoryCard
      name={category.name}
      icon={category.icon}
      color={category.color}
      isSystem={category.isSystem}
      className={CATEGORY_CARD_CLASS}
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
}: TransactionDetailsFactsProps) {
  const category = transaction.categoryId
    ? (categories.find((item) => item.id === transaction.categoryId) ?? null)
    : null
  const merchantCategory = merchant?.categoryId
    ? (categories.find((item) => item.id === merchant.categoryId) ?? null)
    : null
  const merchantLabel = transaction.type === "CREDIT" ? "Origen" : "Comercio"
  const productIsCard = product?.kind === "card" || product?.kind === "account"

  return (
    <>
      <DetailField
        label="Tarjeta o cuenta"
        variant={productIsCard ? "plain" : "boxed"}
      >
        <ProductFieldValue
          product={product}
          accounts={accounts}
          display={display}
        />
      </DetailField>

      <DetailField label={merchantLabel} variant={merchant ? "plain" : "boxed"}>
        <MerchantFieldValue
          transaction={transaction}
          merchant={merchant}
          merchantCategory={merchantCategory}
          display={display}
        />
      </DetailField>

      <DetailField label="Categoría">
        <CategoryFieldValue category={category} />
      </DetailField>
    </>
  )
}
