import {
  tabsDemos,
  tabsVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/tabs/tabs"
import {
  badgeDemos,
  badgeVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/tabs/badge"
import {
  categoryCardDemos,
  categoryCardVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/tabs/category-card"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const tabsDemoMap: GalleryDemoMap = {
  tabs: tabsDemos,
  badge: badgeDemos,
  "category-card": categoryCardDemos,
}

export const tabsVariantDemoMap: GalleryVariantDemoMap = {
  tabs: tabsVariantDemos,
  badge: badgeVariantDemos,
  "category-card": categoryCardVariantDemos,
}
