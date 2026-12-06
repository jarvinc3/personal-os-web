import {
  alertDemos,
  alertVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/avisos/alert"
import {
  appToastDemos,
  appToastVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/avisos/app-toast"
import {
  sonnerDemos,
  sonnerVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/avisos/sonner"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const avisosDemoMap: GalleryDemoMap = {
  alert: alertDemos,
  "app-toast": appToastDemos,
  sonner: sonnerDemos,
}

export const avisosVariantDemoMap: GalleryVariantDemoMap = {
  alert: alertVariantDemos,
  "app-toast": appToastVariantDemos,
  sonner: sonnerVariantDemos,
}
