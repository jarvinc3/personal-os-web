import { z } from "zod"

import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type {
  FinanceCategoryType,
  FinanceMerchant,
  FinanceMerchantKind,
} from "@/src/modules/finance/shared/types/entities.types"

export const merchantSchema = z.object({
  name: z.string().trim().min(1, "Nombre obligatorio").max(120),
  categoryId: z.string(),
  aliases: z.array(z.string()),
  /** Brand domain behind the logo: undefined keeps it, null clears it. */
  domain: z.string().nullish(),
  removeLogo: z.boolean(),
})

export type MerchantFormValues = z.infer<typeof merchantSchema>

export const CATEGORY_TYPE_OPTIONS = [
  { value: "EXPENSE" as const, label: "Gasto" },
  { value: "INCOME" as const, label: "Ingreso" },
]

export function formValuesFrom(
  merchant: FinanceMerchant | null
): MerchantFormValues {
  return {
    name: merchant?.name ?? "",
    categoryId: merchant?.categoryId ?? CATALOG_NONE,
    aliases: merchant?.aliases ?? [],
    domain: undefined,
    removeLogo: false,
  }
}

export function defaultCategoryTypeForMerchantKind(
  kind: FinanceMerchantKind
): FinanceCategoryType {
  return kind === "ORIGIN" ? "INCOME" : "EXPENSE"
}

export function categoryTypeFrom(
  pickedType: FinanceCategoryType | null,
  selectedType: FinanceCategoryType | undefined,
  fallback: FinanceCategoryType = "EXPENSE"
): FinanceCategoryType {
  return pickedType ?? selectedType ?? fallback
}
