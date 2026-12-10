import { z } from "zod"

import { FINANCE_SAVINGS_CONTRIBUTION_KINDS } from "@/src/modules/finance/shared/types/entities.types"

export const savingsGoalContributionSchema = z.object({
  amount: z.string().trim().min(1, "Monto obligatorio"),
  accountId: z.string().trim().min(1, "Cuenta obligatoria"),
  kind: z.enum(FINANCE_SAVINGS_CONTRIBUTION_KINDS),
  contributedAt: z.string(),
  notes: z.string().max(200),
})

export type SavingsGoalContributionFormValues = z.infer<
  typeof savingsGoalContributionSchema
>
