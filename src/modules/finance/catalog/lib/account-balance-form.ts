import { z } from "zod"

import type { FinanceAccountType } from "@/src/modules/finance/shared/constants/catalog"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceInvestmentAdjustmentKind } from "@/src/modules/finance/shared/types/entities.types"

export const accountBalanceSchema = z.object({
  balance: z
    .string()
    .trim()
    .min(1, "Saldo obligatorio")
    .refine((value) => parseFinanceMoney(value) !== null, "Saldo inválido"),
  isReturnOrLoss: z.boolean().optional(),
})

export type AccountBalanceFormValues = z.infer<typeof accountBalanceSchema>

export type AccountBalanceInvestmentOption = {
  kind: FinanceInvestmentAdjustmentKind
  label: string
  description: string
}

const INVESTMENT_ADJUSTMENT_COPY: Record<
  FinanceInvestmentAdjustmentKind,
  Omit<AccountBalanceInvestmentOption, "kind">
> = {
  RETURN: {
    label: "Es un rendimiento",
    description:
      "La diferencia suma al saldo como rendimiento, no como ingreso.",
  },
  LOSS: {
    label: "Es una pérdida",
    description: "La diferencia resta del saldo como pérdida, no como gasto.",
  },
}

export function accountBalanceInvestmentOption(
  accountType: FinanceAccountType | null | undefined,
  difference: number | null
): AccountBalanceInvestmentOption | null {
  if (
    accountType !== "INVESTMENT" ||
    difference === null ||
    !Number.isFinite(difference) ||
    difference === 0
  ) {
    return null
  }
  const kind: FinanceInvestmentAdjustmentKind =
    difference > 0 ? "RETURN" : "LOSS"
  return { kind, ...INVESTMENT_ADJUSTMENT_COPY[kind] }
}

export function accountBalanceAdjustmentKind(input: {
  accountType: FinanceAccountType | null | undefined
  difference: number | null
  isReturnOrLoss: boolean
}): FinanceInvestmentAdjustmentKind | undefined {
  if (!input.isReturnOrLoss) {
    return undefined
  }
  return accountBalanceInvestmentOption(input.accountType, input.difference)
    ?.kind
}

export function accountBalanceSuccessMessage(input: {
  adjusted: boolean
  kind: FinanceInvestmentAdjustmentKind | null | undefined
}): string {
  if (!input.adjusted) {
    return "El saldo no cambió"
  }
  if (input.kind === "RETURN") {
    return "Rendimiento registrado"
  }
  if (input.kind === "LOSS") {
    return "Pérdida registrada"
  }
  return "Saldo reajustado"
}
