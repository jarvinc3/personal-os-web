import type {
  FinanceBudget,
  FinanceReceivable,
  FinanceRecurringPattern,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  gallerySuperCategory,
  galleryMerchant,
} from "@/src/modules/galleries/card-gallery/fixtures/finance/catalog"
import { galleryCheckingAccount } from "@/src/modules/galleries/card-gallery/fixtures/finance/accounts"

export const galleryRecurringPattern: FinanceRecurringPattern = {
  id: "recurring-comercio",
  merchantId: galleryMerchant.id,
  merchant: galleryMerchant.name,
  merchantName: galleryMerchant.name,
  logoUrl: null,
  categoryId: gallerySuperCategory.id,
  avgAmount: "1250.00",
  currency: "DOP",
  frequency: 30,
  nextExpectedDate: "2026-11-15",
  lastSeenAt: "2026-10-15T12:00:00.000Z",
  status: "SUGGESTED",
  kind: "BILL",
  confidenceScore: 0.86,
  amountTolerancePct: 0.1,
  monthlyEquivalent: "1250.00",
  annualEquivalent: "15000.00",
  daysUntil: 23,
}

export const gallerySavingsGoal: FinanceSavingsGoal = {
  id: "goal-ejemplo",
  name: "Meta Ejemplo",
  description: "Fondo para imprevistos",
  targetAmount: "50000.00",
  currentAmount: "20000.00",
  currency: "DOP",
  targetDate: "2026-12-31",
  accountId: galleryCheckingAccount.id,
  mode: "EARMARK",
  spendReducesProgress: false,
  isCompleted: false,
  completedAt: null,
}

export const galleryCompletedGoal: FinanceSavingsGoal = {
  ...gallerySavingsGoal,
  id: "goal-superada",
  name: "Meta superada",
  currentAmount: "62000.00",
  isCompleted: true,
  completedAt: "2026-10-01T12:00:00.000Z",
}

export const galleryReceivable: FinanceReceivable = {
  id: "receivable-ejemplo",
  debtorName: "Deudor Ejemplo",
  description: "Préstamo personal",
  amount: "15000.00",
  paidAmount: "5000.00",
  creditBalance: "0.00",
  writtenOffAmount: "0.00",
  writtenOffAt: null,
  currency: "DOP",
  dueDate: "2026-11-15",
  status: "PARTIAL",
}

export const galleryBudget: FinanceBudget = {
  id: "budget-ejemplo",
  name: null,
  categoryId: gallerySuperCategory.id,
  category: {
    id: gallerySuperCategory.id,
    name: gallerySuperCategory.name,
    icon: gallerySuperCategory.icon,
    color: gallerySuperCategory.color,
  },
  categories: [
    {
      id: gallerySuperCategory.id,
      name: gallerySuperCategory.name,
      icon: gallerySuperCategory.icon,
      color: gallerySuperCategory.color,
    },
  ],
  includeChildren: false,
  rollover: "NONE",
  carriedOver: "0.00",
  effectiveLimit: "12000.00",
  recurring: true,
  periodType: "MONTHLY",
  periodStart: "2026-10-01",
  periodEnd: "2026-10-31",
  amountLimit: "12000.00",
  amountSpent: "7500.00",
  alertThresholdPct: 80,
}

export const galleryRiskyBudget: FinanceBudget = {
  ...galleryBudget,
  id: "budget-riesgo",
  amountSpent: "10200.00",
}

export const galleryExceededBudget: FinanceBudget = {
  ...galleryBudget,
  id: "budget-excedido",
  amountSpent: "14000.00",
}
