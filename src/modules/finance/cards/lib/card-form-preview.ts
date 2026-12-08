import type { CardFormValues } from "@/src/modules/finance/cards/lib/card-form"
import {
  CATALOG_NONE,
  FINANCE_CARD_NETWORKS,
} from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceCardDisplayBalance } from "@/src/modules/finance/shared/lib/instruments/cards/card-balances"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCard,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

export type CardFormPreview = {
  card: FinanceCard
  balances: FinanceCardDisplayBalance[]
}

type CardFormPreviewInput = {
  card: FinanceCard | null
  type: CardFormValues["type"]
  institution: FinanceInstitution | null
  accountId: string
  name: string
  network: string
  lastFour: string
  color: string
  balances: readonly CardFormValues["balances"][number][]
  defaultCurrency: string
}

type PreviewCardInput = Omit<
  CardFormPreviewInput,
  "balances" | "defaultCurrency"
>

type PreviewBalanceInput = {
  row: CardFormValues["balances"][number]
  type: CardFormValues["type"]
  defaultCurrency: string
}

/**
 * The form asks for the debt at the closing date; the preview paints the
 * available credit of a credit card and the balance of a debit one.
 */
function previewAmount(
  row: CardFormValues["balances"][number],
  type: CardFormValues["type"]
): number {
  const debt = parseFinanceMoney(row.balance)
  if (type !== "CREDIT") {
    return debt ?? 0
  }
  const creditLimit = parseFinanceMoney(row.creditLimit)
  return Math.max(0, (creditLimit ?? 0) - (debt ?? 0))
}

function previewCard({
  card,
  type,
  institution,
  accountId,
  name,
  network,
  lastFour,
  color,
}: PreviewCardInput): FinanceCard {
  return {
    id: card?.id ?? "preview",
    institutionId: institution?.id ?? "",
    institutionName: institution?.name ?? "",
    institutionLogoUrl: institution?.logoUrl ?? null,
    accountId: accountId && accountId !== CATALOG_NONE ? accountId : null,
    accountName: null,
    name: name.trim() || "Nueva tarjeta",
    type,
    network: FINANCE_CARD_NETWORKS.find((value) => value === network) ?? null,
    lastFour: lastFour || null,
    statementClosingDay: null,
    paymentDueDay: null,
    nextStatementDate: null,
    nextPaymentDueDate: null,
    color: color || null,
    isActive: true,
    balances: [],
  }
}

function previewBalance({
  row,
  type,
  defaultCurrency,
}: PreviewBalanceInput): FinanceCardDisplayBalance {
  const amount = previewAmount(row, type)
  const creditLimit = parseFinanceMoney(row.creditLimit)
  return {
    id: "preview",
    currency: row.currency || defaultCurrency,
    balance: String(amount),
    availableCredit: type === "CREDIT" ? String(amount) : null,
    creditLimit: creditLimit === null ? null : String(creditLimit),
  }
}

export function buildCardFormPreview(
  input: CardFormPreviewInput
): CardFormPreview {
  const firstBalance = input.balances[0]
  return {
    card: previewCard(input),
    balances: firstBalance
      ? [
          previewBalance({
            row: firstBalance,
            type: input.type,
            defaultCurrency: input.defaultCurrency,
          }),
        ]
      : [],
  }
}
