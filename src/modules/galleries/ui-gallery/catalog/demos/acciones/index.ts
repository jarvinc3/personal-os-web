import { buttonDemos } from "@/src/modules/galleries/ui-gallery/catalog/demos/acciones/button"
import { buttonVariantDemos } from "@/src/modules/galleries/ui-gallery/catalog/demos/acciones/button.variants"
import {
  buttonGroupDemos,
  buttonGroupVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/acciones/button-group"
import {
  selectionActionBarDemos,
  selectionActionBarVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/acciones/selection-action-bar"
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
  "selection-action-bar": selectionActionBarDemos,
  toggle: toggleDemos,
  "toggle-group": toggleGroupDemos,
  "pending-surface": pendingSurfaceDemos,
}

export const accionesVariantDemoMap: GalleryVariantDemoMap = {
  button: buttonVariantDemos,
  "button-group": buttonGroupVariantDemos,
  "selection-action-bar": selectionActionBarVariantDemos,
  toggle: toggleVariantDemos,
  "toggle-group": toggleGroupVariantDemos,
  "pending-surface": pendingSurfaceVariantDemos,
}
