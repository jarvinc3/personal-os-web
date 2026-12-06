import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const drawerDoc: GalleryComponentMeta = {
  id: "drawer",
  name: "Drawer",
  category: "overlays",
  kind: "ui",
  description:
    "Panel deslizante con swipe. Cada hoja de producto compone Drawer, SheetHeader, SheetBody y su pie; los selectores se abren como drawers anidados.",
  whenToUse:
    "Toda hoja de producto: edición, selección o aviso, siempre por ruta. La cabecera y el cuerpo viven en SheetHeader y SheetBody.",
  whenNotToUse:
    "Una confirmación: AlertDialog. Una vista que merece ruta propia: pantalla.",
  importPath: "@/src/shared/components/ui/drawer",
  snippet: `import { Drawer, DrawerContent, DrawerFooter } from "@/src/shared/components/ui/drawer"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"

const sheet = useSheetParam(FINANCE_SHEET_KEYS.category)

<Drawer open={sheet.open} onOpenChange={(next) => sheet.setOpen(next)}>
  <DrawerContent>
    <SheetHeader title="Editar comercio" description="Los cambios se guardan al confirmar." />
    <SheetBody>{children}</SheetBody>
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
      <Button type="button" variant="outline" className="flex-1" onClick={() => sheet.setOpen(false)}>
        <XIcon aria-hidden="true" />
        Cancelar
      </Button>
      <Button type="button" className="flex-1" onClick={onSave}>
        <SaveIcon aria-hidden="true" />
        Guardar
      </Button>
    </DrawerFooter>
  </DrawerContent>
</Drawer>`,
  subcomponents: [
    "DrawerTrigger",
    "DrawerContent",
    "DrawerHeader",
    "DrawerTitle",
    "DrawerDescription",
    "DrawerFooter",
    "DrawerClose",
    "DrawerSwipeHandle",
  ],
  anatomy: [
    {
      name: "Drawer",
      children: [
        {
          name: "DrawerContent",
          children: [
            { name: "SheetHeader" },
            { name: "SheetBody" },
            { name: "DrawerFooter" },
          ],
        },
      ],
    },
  ],
  variants: [
    { name: "swipeDirection", values: "down, up, left, right" },
    { name: "modal", values: "true, false" },
    { name: "anidado", values: "un drawer sobre otro" },
    { name: "showSwipeHandle / snapPoints", values: "opcionales" },
  ],
  props: [
    {
      name: "open / onOpenChange",
      type: "boolean / (open: boolean) => void",
      description: "Estado controlado del panel.",
    },
    {
      name: "swipeDirection",
      type: '"down" | "up" | "left" | "right"',
      description:
        "Lado del que entra y gesto que lo cierra. Por defecto, derecha en escritorio y abajo en móvil.",
    },
    {
      name: "modal",
      type: 'boolean | "trap-focus"',
      description: "Con false, la página sigue interactiva detrás del panel.",
    },
    {
      name: "snapPoints",
      type: "(number | string)[]",
      description:
        "Alturas donde se detiene el panel: fracciones de 0 a 1 o medidas en px/rem.",
    },
    {
      name: "showSwipeHandle",
      type: "boolean",
      description:
        "Muestra el tirador que permite arrastrar entre puntos de anclaje.",
    },
    {
      name: "composición de producto",
      type: "SheetHeader + SheetBody + DrawerFooter",
      description:
        "La cabecera, el cuerpo desplazable y el pie que repite cada hoja. Un selector dentro de otra hoja se monta dentro de su Drawer y se apila como drawer anidado.",
    },
  ],
}
