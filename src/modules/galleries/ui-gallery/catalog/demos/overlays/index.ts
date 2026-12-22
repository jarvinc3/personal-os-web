import {
  alertDialogDemos,
  alertDialogVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/alert-dialog"
import {
  commandDemos,
  commandVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/command"
import {
  dialogDemos,
  dialogVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/dialog"
import {
  drawerDemos,
  drawerVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/drawer"
import {
  popoverDemos,
  popoverVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/popover"
import {
  dropdownMenuDemos,
  dropdownMenuVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/dropdown-menu"
import {
  tooltipDemos,
  tooltipVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/tooltip"
import {
  sidebarDemos,
  sidebarVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/sidebar"

import {
  contextMenuDemos,
  contextMenuVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/context-menu"
import {
  fileLightboxDemos,
  fileLightboxVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/file-lightbox"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const overlaysDemoMap: GalleryDemoMap = {
  "alert-dialog": alertDialogDemos,
  command: commandDemos,
  dialog: dialogDemos,
  drawer: drawerDemos,
  popover: popoverDemos,
  "dropdown-menu": dropdownMenuDemos,
  tooltip: tooltipDemos,
  sidebar: sidebarDemos,
  "context-menu": contextMenuDemos,
  "file-lightbox": fileLightboxDemos,
}

export const overlaysVariantDemoMap: GalleryVariantDemoMap = {
  "alert-dialog": alertDialogVariantDemos,
  command: commandVariantDemos,
  dialog: dialogVariantDemos,
  drawer: drawerVariantDemos,
  popover: popoverVariantDemos,
  "dropdown-menu": dropdownMenuVariantDemos,
  tooltip: tooltipVariantDemos,
  sidebar: sidebarVariantDemos,
  "context-menu": contextMenuVariantDemos,
  "file-lightbox": fileLightboxVariantDemos,
}
