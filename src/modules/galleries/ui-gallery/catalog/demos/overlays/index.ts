import {
  alertDialogDemos,
  alertDialogVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/alert-dialog"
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
  commandDemos,
  commandVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/command"
import {
  tooltipDemos,
  tooltipVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/tooltip"
import {
  sidebarDemos,
  sidebarVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/overlays/sidebar"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const overlaysDemoMap: GalleryDemoMap = {
  "alert-dialog": alertDialogDemos,
  dialog: dialogDemos,
  drawer: drawerDemos,
  popover: popoverDemos,
  "dropdown-menu": dropdownMenuDemos,
  command: commandDemos,
  tooltip: tooltipDemos,
  sidebar: sidebarDemos,
}

export const overlaysVariantDemoMap: GalleryVariantDemoMap = {
  "alert-dialog": alertDialogVariantDemos,
  dialog: dialogVariantDemos,
  drawer: drawerVariantDemos,
  popover: popoverVariantDemos,
  "dropdown-menu": dropdownMenuVariantDemos,
  command: commandVariantDemos,
  tooltip: tooltipVariantDemos,
  sidebar: sidebarVariantDemos,
}
