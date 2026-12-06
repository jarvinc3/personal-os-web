import {
  cardDemos,
  cardVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estructura/card"
import {
  separatorDemos,
  separatorVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estructura/separator"
import {
  scrollAreaDemos,
  scrollAreaVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estructura/scroll-area"
import {
  codeBlockDemos,
  codeBlockVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estructura/code-block"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const estructuraDemoMap: GalleryDemoMap = {
  card: cardDemos,
  separator: separatorDemos,
  "scroll-area": scrollAreaDemos,
  "code-block": codeBlockDemos,
}

export const estructuraVariantDemoMap: GalleryVariantDemoMap = {
  card: cardVariantDemos,
  separator: separatorVariantDemos,
  "scroll-area": scrollAreaVariantDemos,
  "code-block": codeBlockVariantDemos,
}
