import { z } from "zod"

import { FINANCE_CATEGORY_TYPES } from "@/src/modules/finance/shared/types/entities.types"
import { isSingleEmoji } from "@/src/shared/lib/format/single-emoji"

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Nombre obligatorio").max(80),
  icon: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || isSingleEmoji(value),
      "El icono debe ser un emoji"
    ),
  color: z.string().trim().max(20),
  parentId: z.string(),
  type: z.enum(FINANCE_CATEGORY_TYPES),
})

export type CategoryFormValues = z.infer<typeof categorySchema>
