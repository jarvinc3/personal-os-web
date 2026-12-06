import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { galleryInstitution } from "@/src/modules/galleries/card-gallery/fixtures/finance/institutions"
import { galleryCheckingAccount } from "@/src/modules/galleries/card-gallery/fixtures/finance/accounts"

export const galleryCreditCard: FinanceCard = {
  id: "card-credito",
  institutionId: galleryInstitution.id,
  institutionName: galleryInstitution.name,
  institutionLogoUrl: null,
  networkLogoUrl: null,
  accountId: galleryCheckingAccount.id,
  accountName: galleryCheckingAccount.name,
  name: "Tarjeta Ejemplo",
  type: "CREDIT",
  network: "VISA",
  lastFour: "4242",
  statementClosingDay: 28,
  paymentDueDay: 5,
  nextStatementDate: "2026-10-28",
  nextPaymentDueDate: "2026-11-05",
  color: "#0F766E",
  isActive: true,
  balances: [
    {
      id: "card-balance-dop",
      currency: "DOP",
      balance: "18000.00",
      creditLimit: "60000.00",
      availableCredit: "42000.00",
    },
  ],
}

export const galleryDebitCard: FinanceCard = {
  ...galleryCreditCard,
  id: "card-debito",
  name: "Tarjeta de débito",
  type: "DEBIT",
  network: "MASTERCARD",
  lastFour: "8899",
  statementClosingDay: null,
  paymentDueDay: null,
  nextStatementDate: null,
  nextPaymentDueDate: null,
  color: "#7C3AED",
  balances: [
    {
      id: "card-balance-debit",
      currency: "DOP",
      balance: "125000.00",
      creditLimit: null,
      availableCredit: null,
    },
  ],
}

export const galleryMultiCurrencyCard: FinanceCard = {
  ...galleryCreditCard,
  id: "card-multimoneda",
  name: "Tarjeta viajera",
  lastFour: "1188",
  color: null,
  balances: [
    {
      id: "card-balance-multi-dop",
      currency: "DOP",
      balance: "24000.00",
      creditLimit: "80000.00",
      availableCredit: "56000.00",
    },
    {
      id: "card-balance-multi-usd",
      currency: "USD",
      balance: "600.00",
      creditLimit: "2000.00",
      availableCredit: "1400.00",
    },
  ],
}
