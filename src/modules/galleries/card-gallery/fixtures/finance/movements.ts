import type {
  FinanceCardStatementMovement,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  galleryCheckingAccount,
  galleryUsdAccount,
} from "@/src/modules/galleries/card-gallery/fixtures/finance/accounts"
import {
  gallerySuperCategory,
  galleryMerchant,
  galleryIncomeCategory,
} from "@/src/modules/galleries/card-gallery/fixtures/finance/catalog"

function galleryTransaction(
  input: Pick<FinanceTransaction, "id" | "type" | "amount"> &
    Partial<FinanceTransaction>
): FinanceTransaction {
  return {
    status: "CONFIRMED",
    editable: "FULL",
    currency: "DOP",
    ledgerAmount: input.amount,
    ledgerCurrency: "DOP",
    amountBaseCurrency: input.amount,
    exchangeRate: null,
    accountId: galleryCheckingAccount.id,
    accountName: galleryCheckingAccount.name,
    institutionLogoUrl: null,
    cardId: null,
    cardName: null,
    network: null,
    networkLogoUrl: null,
    categoryId: null,
    merchant: null,
    merchantId: null,
    merchantName: null,
    merchantLogoUrl: null,
    notes: null,
    source: null,
    transactionDate: "2026-10-20T15:30:00.000Z",
    description: null,
    transferGroupId: null,
    transferToAccountId: null,
    transferToAccountName: null,
    transferToCardId: null,
    transferToCardName: null,
    transferToAmount: null,
    transferToCurrency: null,
    transferEstimated: false,
    possibleDuplicateOfId: null,
    linkedTransactionId: null,
    aiMetadata: null,
    planningLink: null,
    ...input,
  }
}

export const galleryGroceryMovement: FinanceTransaction = galleryTransaction({
  id: "mv-super",
  type: "DEBIT",
  amount: "1250.00",
  categoryId: gallerySuperCategory.id,
  merchant: "Súper Ejemplo",
  merchantId: galleryMerchant.id,
  merchantName: "Súper Ejemplo",
  description: "Compra de la semana",
})

export const galleryIncomeMovement: FinanceTransaction = galleryTransaction({
  id: "mv-salario",
  type: "CREDIT",
  amount: "85000.00",
  categoryId: galleryIncomeCategory.id,
  merchant: "Salario Ejemplo",
  merchantName: "Salario Ejemplo",
  description: "Salario de octubre",
  transactionDate: "2026-10-01T13:00:00.000Z",
})

export const galleryTransferMovement: FinanceTransaction = galleryTransaction({
  id: "mv-transferencia",
  type: "TRANSFER",
  amount: "5900.00",
  transferGroupId: "transfer-ejemplo",
  transferToAccountId: galleryUsdAccount.id,
  transferToAccountName: galleryUsdAccount.name,
  transferToAmount: "100.00",
  transferToCurrency: "USD",
  exchangeRate: "0.016949",
  transferEstimated: true,
  description: "Compra de dólares",
})

export const galleryPendingMovement: FinanceTransaction = galleryTransaction({
  id: "mv-pendiente",
  type: "DEBIT",
  amount: "3200.00",
  status: "PENDING",
  categoryId: "cat-cafe",
  merchant: "Café Ejemplo",
  merchantName: "Café Ejemplo",
  description: "Cargo pendiente",
})

export const galleryReversedMovement: FinanceTransaction = galleryTransaction({
  id: "mv-revertido",
  type: "DEBIT",
  amount: "900.00",
  status: "REVERSED",
  linkedTransactionId: "mv-super",
  categoryId: gallerySuperCategory.id,
  merchant: "Comercio Ejemplo",
  merchantName: "Comercio Ejemplo",
  description: "Compra revertida",
})

export const galleryDuplicateMovement: FinanceTransaction = galleryTransaction({
  id: "mv-duplicado",
  type: "DEBIT",
  amount: "450.00",
  categoryId: "cat-cafe",
  merchant: "Café Ejemplo",
  merchantName: "Café Ejemplo",
  description: "Posible duplicado",
  possibleDuplicateOfId: "mv-pendiente",
})

export const galleryPartialMovement: FinanceTransaction = galleryTransaction({
  id: "mv-parcial",
  type: "DEBIT",
  amount: "1000.00",
  categoryId: gallerySuperCategory.id,
  merchant: "Comercio Ejemplo",
  merchantName: "Comercio Ejemplo",
  description: "Compra con reversa parcial",
})

export const galleryLargeMovement: FinanceTransaction = galleryTransaction({
  id: "mv-monto-grande",
  type: "DEBIT",
  amount: "1250000.00",
  categoryId: gallerySuperCategory.id,
  merchant: "Comercio Ejemplo",
  merchantName: "Comercio Ejemplo",
  description: "Compra de monto grande",
})

export const galleryStatementMovement: FinanceCardStatementMovement = {
  id: "stmt-mv-1",
  type: "DEBIT",
  status: "CONFIRMED",
  amount: "1250.00",
  currency: "DOP",
  ledgerAmount: "1250.00",
  ledgerCurrency: "DOP",
  transactionDate: "2026-10-20T15:30:00.000Z",
  merchant: "Súper Ejemplo",
  description: "Compra con tarjeta",
  transferGroupId: null,
}
