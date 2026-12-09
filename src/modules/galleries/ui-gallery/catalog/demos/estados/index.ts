import {
  iconBadgeDemos,
  iconBadgeVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estados/icon-badge"
import {
  emptyDemos,
  emptyVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estados/empty"
import {
  skeletonDemos,
  skeletonVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estados/skeleton"
import {
  errorStateDemos,
  errorStateVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estados/error-state"
import {
  spinnerDemos,
  spinnerVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estados/spinner"
import {
  shimmerDemos,
  shimmerVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estados/shimmer"
import {
  traceDemos,
  traceVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estados/trace"
import {
  toolDemos,
  toolVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estados/tool"
import {
  chainOfThoughtDemos,
  chainOfThoughtVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estados/chain-of-thought"
import {
  sourcesDemos,
  sourcesVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estados/sources"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const estadosDemoMap: GalleryDemoMap = {
  shimmer: shimmerDemos,
  trace: traceDemos,
  tool: toolDemos,
  "chain-of-thought": chainOfThoughtDemos,
  sources: sourcesDemos,
  "icon-badge": iconBadgeDemos,
  empty: emptyDemos,
  skeleton: skeletonDemos,
  "error-state": errorStateDemos,
  spinner: spinnerDemos,
}

export const estadosVariantDemoMap: GalleryVariantDemoMap = {
  shimmer: shimmerVariantDemos,
  trace: traceVariantDemos,
  tool: toolVariantDemos,
  "chain-of-thought": chainOfThoughtVariantDemos,
  sources: sourcesVariantDemos,
  "icon-badge": iconBadgeVariantDemos,
  empty: emptyVariantDemos,
  skeleton: skeletonVariantDemos,
  "error-state": errorStateVariantDemos,
  spinner: spinnerVariantDemos,
}
