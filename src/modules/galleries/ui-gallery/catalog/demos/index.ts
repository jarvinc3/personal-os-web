import {
  accionesDemoMap,
  accionesVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/acciones"
import {
  avisosDemoMap,
  avisosVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/avisos"
import {
  encabezadosDemoMap,
  encabezadosVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/encabezados"
import {
  entradasDemoMap,
  entradasVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas"
import {
  estadosDemoMap,
  estadosVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estados"
import {
  estructuraDemoMap,
  estructuraVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/estructura"
import {
  graficosDemoMap,
  graficosVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/graficos"
import {
  listasDemoMap,
  listasVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/listas"
import {
  montosDemoMap,
  montosVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/montos"
import {
  overlaysDemoMap,
  overlaysVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays"
import {
  selectoresDemoMap,
  selectoresVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/selectores"
import {
  tabsDemoMap,
  tabsVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/tabs"
import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

/** Todos los demos, indexados por el id del componente. */
export const GALLERY_DEMOS: GalleryDemoMap = {
  ...entradasDemoMap,
  ...selectoresDemoMap,
  ...accionesDemoMap,
  ...overlaysDemoMap,
  ...tabsDemoMap,
  ...listasDemoMap,
  ...encabezadosDemoMap,
  ...estadosDemoMap,
  ...avisosDemoMap,
  ...montosDemoMap,
  ...graficosDemoMap,
  ...estructuraDemoMap,
}

/** Ejemplos pintados de variantes y estados, por ficha y por grupo. */
export const GALLERY_VARIANT_DEMOS: GalleryVariantDemoMap = {
  ...entradasVariantDemoMap,
  ...selectoresVariantDemoMap,
  ...accionesVariantDemoMap,
  ...overlaysVariantDemoMap,
  ...tabsVariantDemoMap,
  ...listasVariantDemoMap,
  ...encabezadosVariantDemoMap,
  ...estadosVariantDemoMap,
  ...avisosVariantDemoMap,
  ...montosVariantDemoMap,
  ...graficosVariantDemoMap,
  ...estructuraVariantDemoMap,
}
