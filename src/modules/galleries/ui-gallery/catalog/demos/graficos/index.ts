import {
  progressRingDemos,
  progressRingVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/graficos/progress-ring"
import {
  subscriptionProgressRingDemos,
  subscriptionProgressRingVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/graficos/subscription-progress-ring"
import {
  contextDemos,
  contextVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/graficos/context"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const graficosDemoMap: GalleryDemoMap = {
  context: contextDemos,
  "progress-ring": progressRingDemos,
  "subscription-progress-ring": subscriptionProgressRingDemos,
}

export const graficosVariantDemoMap: GalleryVariantDemoMap = {
  context: contextVariantDemos,
  "progress-ring": progressRingVariantDemos,
  "subscription-progress-ring": subscriptionProgressRingVariantDemos,
}
