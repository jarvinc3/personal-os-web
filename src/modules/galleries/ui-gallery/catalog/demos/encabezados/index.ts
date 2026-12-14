import {
  summarySectionDemos,
  summarySectionVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/encabezados/summary-section"
import {
  summaryGroupDemos,
  summaryGroupVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/encabezados/summary-group"
import {
  detailHeaderDemos,
  detailHeaderVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/encabezados/detail-header"
import {
  financeHeroDemos,
  financeHeroVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/encabezados/finance-hero"
import {
  collapsibleDemos,
  collapsibleVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/encabezados/collapsible"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const encabezadosDemoMap: GalleryDemoMap = {
  "summary-section": summarySectionDemos,
  "summary-group": summaryGroupDemos,
  "detail-header": detailHeaderDemos,
  "finance-hero": financeHeroDemos,
  collapsible: collapsibleDemos,
}

export const encabezadosVariantDemoMap: GalleryVariantDemoMap = {
  "summary-section": summarySectionVariantDemos,
  "summary-group": summaryGroupVariantDemos,
  "detail-header": detailHeaderVariantDemos,
  "finance-hero": financeHeroVariantDemos,
  collapsible: collapsibleVariantDemos,
}
