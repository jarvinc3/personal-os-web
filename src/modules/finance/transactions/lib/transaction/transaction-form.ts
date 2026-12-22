import { z } from "zod"

import {
  isDateTimeInput,
  isLedgerTargetInput,
} from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/form/ledger-target"
import {
  FINANCE_LEDGER_ENTRY_STATUSES,
  FINANCE_LEDGER_ENTRY_TYPES,
} from "@/src/modules/finance/shared/types/entities.types"
import { moneyAmountField } from "./money-amount-field.ts"

export const transactionSchema = z
  .object({
    type: z.enum(FINANCE_LEDGER_ENTRY_TYPES),
    amount: moneyAmountField(),
    currency: z.string().trim().min(3, "Moneda obligatoria").max(3),
    transactionDate: z
      .string()
      .trim()
      .refine(isDateTimeInput, "Elige fecha y hora"),
    destination: z
      .string()
      .refine(isLedgerTargetInput, "Elige una cuenta o una tarjeta"),
    categoryId: z.string(),
    status: z.enum(FINANCE_LEDGER_ENTRY_STATUSES),
    merchant: z.string().max(200),
    description: z.string(),
    notes: z.string(),
  })
  .refine(
    (values) =>
      values.type !== "CREDIT" || !splitLedgerTarget(values.destination).cardId,
    {
      path: ["destination"],
      message: "Los ingresos se asignan a una cuenta, no a una tarjeta",
    }
  )

export type TransactionFormValues = z.infer<typeof transactionSchema>
