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

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const estadosDemoMap: GalleryDemoMap = {
  "icon-badge": iconBadgeDemos,
  empty: emptyDemos,
  skeleton: skeletonDemos,
  "error-state": errorStateDemos,
  spinner: spinnerDemos,
}

export const estadosVariantDemoMap: GalleryVariantDemoMap = {
  "icon-badge": iconBadgeVariantDemos,
  empty: emptyVariantDemos,
  skeleton: skeletonVariantDemos,
  "error-state": errorStateVariantDemos,
  spinner: spinnerVariantDemos,
}
