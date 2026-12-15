import {
  formatStackItemBalance,
  findInstitutionStackItem,
  institutionBalanceLines,
  buildInstitutionStackItems,
  stackItemBalance,
  type InstitutionBalance,
  type InstitutionStackCounts,
  type InstitutionStackItem,
} from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import { isCashInstitution } from "@/src/modules/finance/shared/lib/instruments/cash"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceBalanceDrift,
  FinanceBalanceSheet,
  FinanceIntegrityCheck,
  FinanceCard,
  FinanceInstitution,
  FinanceLoan,
  FinanceReconciliationStatus,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities.types"

const INCOMPLETE_BALANCE_TEXT = "Balance incompleto"
const EMPTY_COUNTS: InstitutionStackCounts = { accounts: 0, cards: 0, loans: 0 }

type InstitutionProductList = {
  accounts: FinanceAccount[]
  cards: FinanceCard[]
  loans: FinanceLoan[]
}

type InstitutionItem = Extract<InstitutionStackItem, { kind: "institution" }>

type InstitutionDetailViewInput = {
  institutionId: string
  institutions: readonly FinanceInstitution[] | undefined
  accounts: readonly FinanceAccount[] | undefined
  cards: readonly FinanceCard[] | undefined
  loans: readonly FinanceLoan[] | undefined
  balanceSheet: FinanceBalanceSheet | undefined
  integrity: FinanceIntegrityCheck | undefined
  reconciliationStatus: FinanceReconciliationStatus | undefined
  display: FinanceMoneyDisplay
}

export type InstitutionDetailView = {
  institution: FinanceInstitution | null
  accent: string
  isCash: boolean
  moneyDisplay: FinanceMoneyDisplay
  counts: InstitutionStackCounts
  products: InstitutionProductList
  cashLoans: FinanceLoan[]
  heroCounts: InstitutionStackCounts
  incompleteCard: FinanceCard | null
  balanceText: string
  balance: InstitutionBalance | null
  balanceLines: ReturnType<typeof institutionBalanceLines>
  drifts: FinanceBalanceDrift[]
  reconciliations: FinanceReconciliationStatusItem[]
}

type InstitutionStackSummary = {
  institution: FinanceInstitution | null
  stackItem: InstitutionItem | null
  cards: readonly FinanceCard[]
  loans: readonly FinanceLoan[]
}

function institutionStackItems(
  input: InstitutionDetailViewInput
): InstitutionStackItem[] {
  return buildInstitutionStackItems({
    institutions: [...(input.institutions ?? [])],
    accounts: [...(input.accounts ?? [])],
    cards: [...(input.cards ?? [])],
    loans: [...(input.loans ?? [])],
    positions: input.balanceSheet?.institutions,
    cash: input.balanceSheet?.cash,
    drifts: input.integrity?.drifts ?? [],
    reconciliationItems: input.reconciliationStatus?.items ?? [],
  })
}

function resolveInstitution(
  stackItem: InstitutionItem | null,
  institutions: readonly FinanceInstitution[] | undefined,
  institutionId: string
): FinanceInstitution | null {
  if (stackItem) {
    return stackItem.institution
  }
  return (institutions ?? []).find((item) => item.id === institutionId) ?? null
}

function institutionStack(
  input: InstitutionDetailViewInput
): InstitutionStackSummary {
  const stackItem = findInstitutionStackItem(
    institutionStackItems(input),
    input.institutionId
  )

  return {
    institution: resolveInstitution(
      stackItem,
      input.institutions,
      input.institutionId
    ),
    stackItem,
    cards: input.cards ?? [],
    loans: input.loans ?? [],
  }
}

type InstitutionProducts = {
  counts: InstitutionStackCounts
  products: InstitutionProductList
  cashLoans: FinanceLoan[]
  heroCounts: InstitutionStackCounts
  incompleteCard: FinanceCard | null
}

function institutionProducts({
  stackItem,
  cards,
  loans,
  isCash,
}: {
  stackItem: InstitutionItem | null
  cards: readonly FinanceCard[]
  loans: readonly FinanceLoan[]
  isCash: boolean
}): InstitutionProducts {
  const counts = stackItem ? stackItem.counts : EMPTY_COUNTS
  const cashLoans = loans.filter((loan) => loan.institutionId === null)

  return {
    counts,
    products: {
      accounts: stackItem ? stackItem.accounts : [],
      cards: stackItem ? stackItem.cards : [],
      loans: stackItem ? stackItem.loans : [],
    },
    cashLoans,
    heroCounts: isCash ? { ...counts, loans: cashLoans.length } : counts,
    incompleteCard: incompleteCardFor(stackItem, cards),
  }
}

function incompleteCardFor(
  stackItem: InstitutionItem | null,
  cards: readonly FinanceCard[]
): FinanceCard | null {
  if (!stackItem) {
    return null
  }
  const issue = stackItem.issues.find(
    (candidate) => candidate.code === "MISSING_CREDIT_LIMIT"
  )
  if (!issue) {
    return null
  }
  return cards.find((card) => card.id === issue.cardId) ?? null
}

type InstitutionBalances = {
  moneyDisplay: FinanceMoneyDisplay
  balanceText: string
  balance: InstitutionBalance | null
  balanceLines: ReturnType<typeof institutionBalanceLines>
}

function institutionBalances({
  stackItem,
  display,
  balanceSheetBaseCurrency,
}: {
  stackItem: InstitutionItem | null
  display: FinanceMoneyDisplay
  balanceSheetBaseCurrency: string | undefined
}): InstitutionBalances {
  const moneyDisplay = {
    ...display,
    currency: balanceSheetBaseCurrency ?? display.currency,
  }

  return {
    moneyDisplay,
    balanceText: stackItem
      ? formatStackItemBalance(stackItem, moneyDisplay)
      : INCOMPLETE_BALANCE_TEXT,
    balance: stackItem ? stackItemBalance(stackItem, moneyDisplay) : null,
    balanceLines: stackItem
      ? institutionBalanceLines({ item: stackItem, display: moneyDisplay })
      : [],
  }
}

export function buildInstitutionDetailView(
  input: InstitutionDetailViewInput
): InstitutionDetailView {
  const { institution, stackItem, cards, loans } = institutionStack(input)
  const isCash = institution ? isCashInstitution(institution) : false
  const products = institutionProducts({ stackItem, cards, loans, isCash })
  const balances = institutionBalances({
    stackItem,
    display: input.display,
    balanceSheetBaseCurrency: input.balanceSheet?.baseCurrency,
  })

  return {
    institution,
    accent: institution
      ? (institution.color ?? ACCENT_FALLBACK_COLOR)
      : ACCENT_FALLBACK_COLOR,
    isCash,
    ...balances,
    ...products,
    drifts: productDrifts({
      products: products.products,
      drifts: input.integrity?.drifts,
    }),
    reconciliations: productReconciliations({
      products: products.products,
      reconciliationItems: input.reconciliationStatus?.items,
    }),
  }
}

type ProductDriftsInput = {
  products: InstitutionProductList
  drifts: readonly FinanceBalanceDrift[] | undefined
}

type ProductReconciliationsInput = {
  products: InstitutionProductList
  reconciliationItems: readonly FinanceReconciliationStatusItem[] | undefined
}

function productDrifts({
  products,
  drifts,
}: ProductDriftsInput): FinanceBalanceDrift[] {
  const accountIds = new Set(products.accounts.map((account) => account.id))
  const cardIds = new Set(products.cards.map((card) => card.id))
  return (drifts ?? []).filter(
    (drift) =>
      (drift.accountId !== null && accountIds.has(drift.accountId)) ||
      (drift.cardId !== null && cardIds.has(drift.cardId))
  )
}

function productReconciliations({
  products,
  reconciliationItems,
}: ProductReconciliationsInput): FinanceReconciliationStatusItem[] {
  const accountIds = new Set(products.accounts.map((account) => account.id))
  const cardIds = new Set(products.cards.map((card) => card.id))
  return (reconciliationItems ?? []).filter(
    (item) =>
      (item.accountId !== null && accountIds.has(item.accountId)) ||
      (item.cardId !== null && cardIds.has(item.cardId))
  )
}
