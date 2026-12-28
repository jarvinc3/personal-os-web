import { z } from "zod"

import {
  CATALOG_NONE,
  FINANCE_ACCOUNT_TYPES,
} from "@/src/modules/finance/shared/constants/catalog"
import { accountNumberPolicy } from "@/src/modules/finance/shared/lib/accounts/account-number-policy"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"

/**
 * On edit the number is optional: empty keeps the stored one, because the API
 * never returns the full number (only `accountNumberLast4`). On create the
 * institution type decides whether a bank-style number is required.
 */
export function accountSchemaFor(options: {
  isEdit: boolean
  institutions?: readonly FinanceInstitution[]
}) {
  return z
    .object({
      name: z.string().trim().min(1, "Nombre obligatorio").max(120),
      type: z.enum(FINANCE_ACCOUNT_TYPES),
      currency: z.string().trim().min(3, "Moneda obligatoria").max(3),
      institutionId: z.string(),
      accountNumber: z.string(),
      color: z.string().trim().max(20),
      initialBalance: z.string(),
      isDefaultForInstitution: z.boolean(),
    })
    .superRefine((values, ctx) => {
      if (
        values.type !== "CASH" &&
        (!values.institutionId || values.institutionId === CATALOG_NONE)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["institutionId"],
          message: "La cuenta necesita una institución",
        })
      }
      if (values.type === "CASH") {
        return
      }
      const institution = options.institutions?.find(
        (candidate) => candidate.id === values.institutionId
      )
      const policy = accountNumberPolicy({
        accountType: values.type,
        institutionType: institution?.type,
      })
      const digits = values.accountNumber.replace(/\D/g, "")
      if (digits.length === 0) {
        if (!options.isEdit && policy.requiredOnCreate) {
          ctx.addIssue({
            code: "custom",
            path: ["accountNumber"],
            message: policy.requiredMessage,
          })
        }
        return
      }
      if (digits.length < 4 || digits.length > 34) {
        ctx.addIssue({
          code: "custom",
          path: ["accountNumber"],
          message: policy.invalidMessage,
        })
      }
    })
}

export type AccountFormValues = z.infer<ReturnType<typeof accountSchemaFor>>
