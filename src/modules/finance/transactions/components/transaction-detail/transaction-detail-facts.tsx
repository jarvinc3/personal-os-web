"use client"

import {
  AccountProductRow,
  CardProductRow,
} from "@/src/modules/finance/shared/components/product-rows"
import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import { MerchantCard } from "@/src/modules/finance/merchants"
import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions-query"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceMerchant,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { TransactionTransferDetails } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-transfer-details"
import { transactionTypeLabel } from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { ArrowLeftRightIcon, ReceiptIcon } from "lucide-react"

type TransactionDetailFactsProps = {
  transaction: FinanceTransaction
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  account: FinanceAccount | null
  card: FinanceCard | null
  merchant: FinanceMerchant | null
}

export function TransactionDetailFacts({
  transaction: tx,
  display,
  categories,
  accounts,
  cards,
  account,
  card,
  merchant,
}: TransactionDetailFactsProps) {
  const category = tx.categoryId
    ? (categories.find((item) => item.id === tx.categoryId) ?? null)
    : null
  const merchantCategory = merchant?.categoryId
    ? (categories.find((item) => item.id === merchant.categoryId) ?? null)
    : null
  const isTransfer = isTransferTransaction(tx)

  return (
    <div className="flex flex-col gap-4">
      <SummarySection
        title={isTransfer ? "Transferencia" : "Movimiento"}
        icon={isTransfer ? ArrowLeftRightIcon : ReceiptIcon}
      >
        <Item variant="plain" className="border-b border-border/60">
          <ItemContent>
            <ItemTitle>Tipo</ItemTitle>
          </ItemContent>
          <ItemActions>
            <span className="text-sm font-semibold tabular-nums">
              {transactionTypeLabel(tx.type)}
            </span>
          </ItemActions>
        </Item>
        {isTransfer && tx.transferToAmount ? (
          <Item variant="plain" className="border-b border-border/60">
            <ItemContent>
              <ItemTitle>Monto recibido</ItemTitle>
            </ItemContent>
            <ItemActions>
              <span className="text-sm font-semibold tabular-nums">
                {formatFinanceMoney(tx.transferToAmount, {
                  ...display,
                  currency: tx.transferToCurrency ?? tx.currency,
                })}
              </span>
            </ItemActions>
          </Item>
        ) : null}
        <Item variant="plain" className="border-b border-border/60">
          <ItemContent>
            <ItemTitle>En moneda base</ItemTitle>
          </ItemContent>
          <ItemActions>
            <span className="text-sm font-semibold tabular-nums">
              {formatFinanceMoney(tx.amountBaseCurrency, display)}
            </span>
          </ItemActions>
        </Item>
        {isTransfer ? (
          <TransactionTransferDetails
            transaction={tx}
            accounts={accounts}
            cards={cards}
            display={display}
          />
        ) : null}
        <Item variant="plain">
          <ItemContent>
            <ItemTitle>Descripción</ItemTitle>
            <ItemDescription className="line-clamp-none text-xs break-words whitespace-normal">
              {tx.description ?? "—"}
            </ItemDescription>
          </ItemContent>
        </Item>
      </SummarySection>

      {!isTransfer ? (
        <SummarySection title="Detalles" icon={ReceiptIcon} collapsible>
          <Item variant="plain" className="border-b border-border/60">
            <ItemContent>
              <ItemTitle>Categoría</ItemTitle>
            </ItemContent>
            <ItemActions>
              <span className="text-sm font-semibold tabular-nums">
                {category ? (
                  <CategoryCard
                    name={category.name}
                    icon={category.icon}
                    color={category.color}
                    isSystem={category.isSystem}
                    variant="chip"
                  />
                ) : (
                  "Sin categoría"
                )}
              </span>
            </ItemActions>
          </Item>
          {account ? (
            <AccountProductRow
              account={account}
              display={display}
              variant="compact"
            />
          ) : tx.accountName ? (
            <Item variant="plain" className="border-b border-border/60">
              <ItemContent>
                <ItemTitle>Cuenta</ItemTitle>
              </ItemContent>
              <ItemActions>
                <span className="text-sm font-semibold tabular-nums">
                  {tx.accountName}
                </span>
              </ItemActions>
            </Item>
          ) : null}
          {card ? (
            <CardProductRow
              card={card}
              accounts={accounts}
              display={display}
              variant="compact"
            />
          ) : tx.cardName ? (
            <Item variant="plain" className="border-b border-border/60">
              <ItemContent>
                <ItemTitle>Tarjeta</ItemTitle>
              </ItemContent>
              <ItemActions>
                <span className="text-sm font-semibold tabular-nums">
                  {tx.cardName}
                </span>
              </ItemActions>
            </Item>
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
            <Item variant="plain">
              <ItemContent>
                <ItemTitle>Comercio</ItemTitle>
              </ItemContent>
              <ItemActions>
                <span className="text-sm font-semibold tabular-nums">
                  {tx.merchant ?? tx.merchantName ?? "Sin comercio"}
                </span>
              </ItemActions>
            </Item>
          )}
        </SummarySection>
      ) : null}
    </div>
  )
}
