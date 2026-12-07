"use client"

import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import { CardProductRow } from "@/src/modules/finance/shared/components/product-rows/card-product-row"
import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import { MerchantCard } from "@/src/modules/finance/merchants"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceMerchant,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { FactRow } from "@/src/modules/finance/transactions/components/transaction-detail/fact-row"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { ReceiptIcon } from "lucide-react"

type TransactionDetailsFactsProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  account: FinanceAccount | null
  card: FinanceCard | null
  merchant: FinanceMerchant | null
}

export function TransactionDetailsFacts({
  transaction,
  display,
  categories,
  accounts,
  cards,
  account,
  card,
  merchant,
}: TransactionDetailsFactsProps) {
  const category = transaction.categoryId
    ? (categories.find((item) => item.id === transaction.categoryId) ?? null)
    : null
  const merchantCategory = merchant?.categoryId
    ? (categories.find((item) => item.id === merchant.categoryId) ?? null)
    : null

  return (
    <SummarySection title="Detalles" icon={ReceiptIcon} collapsible>
      <FactRow
        label="Categoría"
        value={
          category ? (
            <CategoryCard
              name={category.name}
              icon={category.icon}
              color={category.color}
              isSystem={category.isSystem}
              variant="chip"
            />
          ) : (
            "Sin categoría"
          )
        }
      />
      {account ? (
        <AccountProductRow
          account={account}
          display={display}
          variant="compact"
        />
      ) : transaction.accountName ? (
        <FactRow label="Cuenta" value={transaction.accountName} />
      ) : null}
      {card ? (
        <CardProductRow
          card={card}
          accounts={accounts}
          display={display}
          variant="compact"
        />
      ) : transaction.cardName ? (
        <FactRow label="Tarjeta" value={transaction.cardName} />
      ) : null}
      {merchant ? (
        <MerchantCard
          merchant={merchant}
          category={merchantCategory}
          display={display}
          variant="compact"
          href={APP_ROUTES.app.financeMerchant(merchant.id)}
        />
      ) : (
        <FactRow
          label="Comercio"
          value={
            transaction.merchant ?? transaction.merchantName ?? "Sin comercio"
          }
          isLast
        />
      )}
    </SummarySection>
  )
}
