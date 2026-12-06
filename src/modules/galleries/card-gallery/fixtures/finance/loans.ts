import type { FinanceLoan } from "@/src/modules/finance/shared/types/entities.types"
import { galleryInstitution } from "@/src/modules/galleries/card-gallery/fixtures/finance/institutions"
import { galleryCheckingAccount } from "@/src/modules/galleries/card-gallery/fixtures/finance/accounts"

export const galleryLoan: FinanceLoan = {
  id: "loan-ejemplo",
  institutionId: galleryInstitution.id,
  institution: { id: galleryInstitution.id, name: galleryInstitution.name },
  accountId: galleryCheckingAccount.id,
  account: { id: galleryCheckingAccount.id, name: galleryCheckingAccount.name },
  disbursementAccountId: galleryCheckingAccount.id,
  disbursementAccount: {
    id: galleryCheckingAccount.id,
    name: galleryCheckingAccount.name,
  },
  name: "Préstamo Ejemplo",
  lenderName: "Banco Ejemplo",
  originalAmount: "300000.00",
  currentBalance: "185000.00",
  currency: "DOP",
  installmentAmount: "12500.00",
  installmentFreq: "MONTHLY",
  totalInstallments: 24,
  paidInstallments: 9,
  nextDueDate: "2026-11-05",
  interestRate: "0.18",
  rateType: "FIXED",
  insuranceAmount: "350.00",
  prepaymentPenaltyPct: "0.02",
  notes: null,
  isActive: true,
}

export const galleryPaidLoan: FinanceLoan = {
  ...galleryLoan,
  id: "loan-saldado",
  name: "Préstamo saldado",
  currentBalance: "0.00",
  paidInstallments: 24,
  nextDueDate: "2026-09-05",
  isActive: false,
}
