import {
  formatFinanceMoneyDemos,
  formatFinanceMoneyVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/montos/format-finance-money"
import {
  moneyDemos,
  moneyVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/montos/money"
import {
  financeMoneyFieldDemos,
  financeMoneyFieldVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/montos/finance-money-field"
import {
  financeDateFieldDemos,
  financeDateFieldVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/montos/finance-date-field"
import {
  currencyFlagDemos,
  currencyFlagVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/montos/currency-flag"
import {
  brandLogoDemos,
  brandLogoVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/montos/brand-logo"
import {
  brandLogoStackDemos,
  brandLogoStackVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/montos/brand-logo-stack"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const montosDemoMap: GalleryDemoMap = {
  "format-finance-money": formatFinanceMoneyDemos,
  money: moneyDemos,
  "finance-money-field": financeMoneyFieldDemos,
  "finance-date-field": financeDateFieldDemos,
  "currency-flag": currencyFlagDemos,
  "brand-logo": brandLogoDemos,
  "brand-logo-stack": brandLogoStackDemos,
}

export const montosVariantDemoMap: GalleryVariantDemoMap = {
  "format-finance-money": formatFinanceMoneyVariantDemos,
  money: moneyVariantDemos,
  "finance-money-field": financeMoneyFieldVariantDemos,
  "finance-date-field": financeDateFieldVariantDemos,
  "currency-flag": currencyFlagVariantDemos,
  "brand-logo": brandLogoVariantDemos,
  "brand-logo-stack": brandLogoStackVariantDemos,
}
