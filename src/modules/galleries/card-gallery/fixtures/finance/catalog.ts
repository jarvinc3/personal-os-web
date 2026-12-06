import type {
  FinanceCategory,
  FinanceMerchant,
} from "@/src/modules/finance/shared/types/entities.types"

import { CREATED_AT } from "@/src/modules/galleries/card-gallery/fixtures/finance/timestamps"

export const galleryCategories: readonly FinanceCategory[] = [
  {
    id: "cat-super",
    name: "Súper",
    icon: "\u{1F6D2}",
    color: "#16A34A",
    parentId: null,
    isSystem: false,
    type: "EXPENSE",
    createdAt: CREATED_AT,
  },
  {
    id: "cat-cafe",
    name: "Café",
    icon: "\u{2615}",
    color: "#B45309",
    parentId: null,
    isSystem: false,
    type: "EXPENSE",
    createdAt: CREATED_AT,
  },
  {
    id: "cat-casa",
    name: "Casa",
    icon: "\u{1F3E0}",
    color: "#0EA5E9",
    parentId: null,
    isSystem: false,
    type: "EXPENSE",
    createdAt: CREATED_AT,
  },
  {
    id: "cat-luz",
    name: "Luz",
    icon: "\u{1F4A1}",
    color: "#F59E0B",
    parentId: "cat-casa",
    isSystem: false,
    type: "EXPENSE",
    createdAt: CREATED_AT,
  },
  {
    id: "cat-suscripciones",
    name: "Suscripciones",
    icon: "\u{1F501}",
    color: "#7C3AED",
    parentId: null,
    isSystem: false,
    type: "EXPENSE",
    createdAt: CREATED_AT,
  },
  {
    id: "cat-salario",
    name: "Salario",
    icon: "\u{1F4BC}",
    color: "#059669",
    parentId: null,
    isSystem: false,
    type: "INCOME",
    createdAt: CREATED_AT,
  },
]

export const gallerySuperCategory = galleryCategories[0]!

export const galleryHomeCategory = galleryCategories[2]!

export const galleryIncomeCategory = galleryCategories[5]!

export const galleryMerchant: FinanceMerchant = {
  id: "merchant-comercio-ejemplo",
  name: "Comercio Ejemplo",
  normalizedKey: "comercio ejemplo",
  aliases: ["Comercio Ej."],
  categoryId: gallerySuperCategory.id,
  logoUrl: null,
  createdAt: CREATED_AT,
  monthSpend: "3200.00",
  monthMovements: 7,
}

export const galleryMerchantWithoutCategory: FinanceMerchant = {
  ...galleryMerchant,
  id: "merchant-sin-categoria",
  name: "Comercio sin categoría",
  normalizedKey: "comercio sin categoria",
  aliases: [],
  categoryId: null,
  monthSpend: "750.00",
  monthMovements: 2,
}
