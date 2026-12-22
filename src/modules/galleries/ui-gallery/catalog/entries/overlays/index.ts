import { alertDialogDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/overlays/alert-dialog"
import { commandDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/overlays/command"
import { dialogDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/overlays/dialog"
import { drawerDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/overlays/drawer"
import { popoverDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/overlays/popover"
import { dropdownMenuDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/overlays/dropdown-menu"
import { tooltipDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/overlays/tooltip"
import { sidebarDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/overlays/sidebar"
import { contextMenuDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/overlays/context-menu"
import { fileLightboxDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/overlays/file-lightbox"

import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const overlaysDocs: readonly GalleryComponentMeta[] = [
  alertDialogDoc,
  commandDoc,
  dialogDoc,
  drawerDoc,
  popoverDoc,
  dropdownMenuDoc,
  tooltipDoc,
  sidebarDoc,
  contextMenuDoc,
  fileLightboxDoc,
]
