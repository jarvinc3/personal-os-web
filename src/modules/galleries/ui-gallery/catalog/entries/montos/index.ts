import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

import { brandLogoDoc } from "./brand-logo"
import { brandLogoStackDoc } from "./brand-logo-stack"
import { currencyFlagDoc } from "./currency-flag"
import { financeDateFieldDoc } from "./finance-date-field"
import { financeMoneyFieldDoc } from "./finance-money-field"
import { formatFinanceMoneyDoc } from "./format-finance-money"
import { moneyDoc } from "./money"

/** Fichas de la categoría montos, en el orden en que se leen. */
export const montosDocs: readonly GalleryComponentMeta[] = [
  formatFinanceMoneyDoc,
  moneyDoc,
  financeMoneyFieldDoc,
  financeDateFieldDoc,
  currencyFlagDoc,
  brandLogoDoc,
  brandLogoStackDoc,
]
