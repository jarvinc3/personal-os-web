import { buttonDemos } from "@/src/modules/galleries/ui-gallery/catalog/demos/acciones/button"
import { buttonVariantDemos } from "@/src/modules/galleries/ui-gallery/catalog/demos/acciones/button.variants"
import {
  buttonGroupDemos,
  buttonGroupVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/acciones/button-group"
import {
  receivableShareBarDemos,
  receivableShareBarVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/acciones/receivable-share-bar"
import {
  toggleDemos,
  toggleVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/acciones/toggle"
import {
  toggleGroupDemos,
  toggleGroupVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/acciones/toggle-group"
import {
  pendingSurfaceDemos,
  pendingSurfaceVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/acciones/pending-surface"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const accionesDemoMap: GalleryDemoMap = {
  button: buttonDemos,
  "button-group": buttonGroupDemos,
  "receivable-share-bar": receivableShareBarDemos,
  toggle: toggleDemos,
  "toggle-group": toggleGroupDemos,
  "pending-surface": pendingSurfaceDemos,
}

export const accionesVariantDemoMap: GalleryVariantDemoMap = {
  button: buttonVariantDemos,
  "button-group": buttonGroupVariantDemos,
  "receivable-share-bar": receivableShareBarVariantDemos,
  toggle: toggleVariantDemos,
  "toggle-group": toggleGroupVariantDemos,
  "pending-surface": pendingSurfaceVariantDemos,
}
