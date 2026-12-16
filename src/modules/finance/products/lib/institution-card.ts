import { isCashInstitution } from "@/src/modules/finance/shared/lib/instruments/cash"
import { FINANCE_ACCOUNT_ACCENT_FALLBACK } from "@/src/modules/finance/shared/constants/colors"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import {
  formatProductCounts,
  formatStackItemBalance,
  institutionBalanceLines,
  institutionInitials,
  stackItemBalance,
  type InstitutionBalance,
  type InstitutionBalanceLine,
  type InstitutionIrregularities,
  type InstitutionStackCounts,
  type InstitutionStackItem,
} from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

const NO_IRREGULARITIES: InstitutionIrregularities = {
  drift: false,
  reconciliation: false,
}

/** Counts a compact card can show; missing counts stay out of the row. */
export type InstitutionCardCounts = {
  accounts: number
  cards?: number
  loans?: number
}

/** Everything a card paints, with no reference to how the stack is arranged. */
export type InstitutionCardModel = {
  kind: "institution" | "cash"
  name: string
  monogram: string
  logoUrl: string | null
  color: string
  isCash: boolean
  productSummary: string
  counts: InstitutionCardCounts | null
  balanceLabel: string
  balanceAmount: string
  /** Raw balance used to animate the displayed amount. */
  balance?: InstitutionBalance
  /** Native balance per currency; multiple lines are never converted. */
  balanceLines: InstitutionBalanceLine[]
  irregularities: InstitutionIrregularities
}

export function institutionCardName(item: InstitutionStackItem): string {
  return item.kind === "institution" ? item.institution.name : item.account.name
}

export function buildInstitutionCard(
  item: InstitutionStackItem,
  display: FinanceMoneyDisplay
): InstitutionCardModel {
  const balanceLines = institutionBalanceLines({ item, display })

  if (item.kind === "institution") {
    return {
      kind: "institution",
      name: institutionCardName(item),
      monogram: institutionInitials(item.institution.name),
      logoUrl: item.institution.logoUrl,
      color: item.institution.color ?? ACCENT_FALLBACK_COLOR,
      isCash: isCashInstitution(item.institution),
      productSummary: formatProductCounts(item.counts),
      counts: item.counts,
      balanceLabel:
        balanceLines.length > 1 ? "Patrimonio por moneda" : "Patrimonio",
      balanceAmount: formatStackItemBalance(item, display),
      balance: stackItemBalance(item, display),
      balanceLines,
      irregularities: item.irregularities,
    }
  }

  return {
    kind: "cash",
    name: institutionCardName(item),
    monogram: institutionInitials(item.account.name),
    logoUrl: item.account.institutionLogoUrl ?? null,
    color: item.account.color ?? FINANCE_ACCOUNT_ACCENT_FALLBACK,
    isCash: true,
    productSummary: "Cuenta de dinero en efectivo",
    counts: null,
    balanceLabel: "Saldo",
    balanceAmount: formatStackItemBalance(item, display),
    balance: stackItemBalance(item, display),
    balanceLines,
    irregularities: item.irregularities,
  }
}

type CatalogInstitutionCardInput = {
  institution: FinanceInstitution
  counts?: InstitutionCardCounts | null
  balanceLabel?: string
  balanceAmount?: string
  balance?: InstitutionBalance
  balanceLines?: InstitutionCardModel["balanceLines"]
}

/**
 * Card for a catalog institution that carries no products or balances, as in
 * the selectors; the caller opts in to counts and balance lines.
 */
export function buildInstitutionCardFromCatalog({
  institution,
  counts = null,
  balanceLabel = "Balance",
  balanceAmount = "",
  balance,
  balanceLines = [],
}: CatalogInstitutionCardInput): InstitutionCardModel {
  return {
    kind: "institution",
    name: institution.name,
    monogram: institutionInitials(institution.name),
    logoUrl: institution.logoUrl,
    color: institution.color ?? ACCENT_FALLBACK_COLOR,
    isCash: isCashInstitution(institution),
    productSummary: "",
    counts,
    balanceLabel,
    balanceAmount,
    balance,
    balanceLines,
    irregularities: NO_IRREGULARITIES,
  }
}

/** Loose cash account as a destination: same card, banknote badge. */
export function buildCashCardFromAccount(
  account: FinanceAccount
): InstitutionCardModel {
  return {
    kind: "cash",
    name: account.name,
    monogram: institutionInitials(account.name),
    logoUrl: null,
    color: account.color ?? FINANCE_ACCOUNT_ACCENT_FALLBACK,
    isCash: true,
    productSummary: "",
    counts: null,
    balanceLabel: "Saldo",
    balanceAmount: "",
    balanceLines: [],
    irregularities: NO_IRREGULARITIES,
  }
}

export type { InstitutionStackCounts }

/** Card for an aggregate or placeholder option that is not a catalog institution. */
export function buildPlainInstitutionCard({
  name,
  color,
  logoUrl = null,
  balanceLabel = "Balance",
  balanceAmount = "",
  balance,
  balanceLines = [],
}: {
  name: string
  color: string
  logoUrl?: string | null
  balanceLabel?: string
  balanceAmount?: string
  balance?: InstitutionBalance
  balanceLines?: InstitutionCardModel["balanceLines"]
}): InstitutionCardModel {
  return {
    kind: "institution",
    name,
    monogram: institutionInitials(name),
    logoUrl,
    color,
    isCash: false,
    productSummary: "",
    counts: null,
    balanceLabel,
    balanceAmount,
    balance,
    balanceLines,
    irregularities: NO_IRREGULARITIES,
  }
}
