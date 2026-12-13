import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const contextMenuDoc: GalleryComponentMeta = {
  id: "context-menu",
  name: "ContextMenu",
  category: "overlays",
  kind: "ui",
  description:
    "Menú de acciones que se abre con clic derecho o manteniendo presionado, generado por el CLI de shadcn sobre Base UI.",
  whenToUse:
    "Las acciones de una card de lista en su sitio: editar, duplicar o eliminar sin abrir el detalle.",
  whenNotToUse:
    "Acciones de una entidad de la app: `RowContextMenu` ya envuelve la card y agrega «Seleccionar». Un menú de un botón visible: `DropdownMenu`.",
  importPath: "@/src/shared/components/ui/context-menu",
  snippet: `import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/src/shared/components/ui/context-menu"

<ContextMenu>
  <ContextMenuTrigger>…la card…</ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem onClick={edit}>Editar</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`,
  subcomponents: [
    "ContextMenuTrigger",
    "ContextMenuContent",
    "ContextMenuItem",
    "ContextMenuSeparator",
    "ContextMenuLabel",
  ],
  anatomy: [
    {
      name: "ContextMenu",
      children: [
        { name: "ContextMenuTrigger", children: [{ name: "La card" }] },
        {
          name: "ContextMenuContent",
          children: [
            { name: "ContextMenuItem" },
            { name: "ContextMenuSeparator" },
          ],
        },
      ],
    },
  ],
  variants: [
    { name: "items", values: "acciones, separador, acción destructiva" },
    { name: "states", values: "cerrado y abierto" },
  ],
  props: [
    {
      name: "ContextMenu",
      type: "Base UI Root",
      description:
        "Dueño del estado. Un clic derecho o un presionado largo sobre el trigger abren el menú.",
    },
    {
      name: "ContextMenuContent",
      type: "Base UI Popup",
      description:
        "El panel flotante. Se posiciona solo y se cierra con Escape o al elegir.",
    },
    {
      name: "ContextMenuItem",
      type: "Base UI Item",
      description:
        'Una acción. `variant="destructive"` la pinta en rojo; `disabled` la apaga.',
    },
  ],
}
