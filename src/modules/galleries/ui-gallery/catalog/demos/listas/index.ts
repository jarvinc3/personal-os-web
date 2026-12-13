import { itemDemos } from "@/src/modules/galleries/ui-gallery/catalog/demos/listas/item"
import { itemVariantDemos } from "@/src/modules/galleries/ui-gallery/catalog/demos/listas/item.variants"
import {
  markerDemos,
  markerVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/listas/marker"
import {
  accordionDemos,
  accordionVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/listas/accordion"
import {
  avatarDemos,
  avatarVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/listas/avatar"

import {
  rowContextMenuDemos,
  rowContextMenuVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/listas/row-context-menu"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const listasDemoMap: GalleryDemoMap = {
  item: itemDemos,
  marker: markerDemos,
  accordion: accordionDemos,
  avatar: avatarDemos,
  "row-context-menu": rowContextMenuDemos,
}

export const listasVariantDemoMap: GalleryVariantDemoMap = {
  item: itemVariantDemos,
  marker: markerVariantDemos,
  accordion: accordionVariantDemos,
  avatar: avatarVariantDemos,
  "row-context-menu": rowContextMenuVariantDemos,
}
