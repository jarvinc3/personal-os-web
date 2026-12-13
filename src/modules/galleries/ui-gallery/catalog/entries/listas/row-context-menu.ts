import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const rowContextMenuDoc: GalleryComponentMeta = {
  id: "row-context-menu",
  name: "RowContextMenu",
  category: "listas",
  kind: "ui",
  description:
    "Envuelve la card de una lista y abre su menú de acciones al mantenerla presionada en móvil o con clic derecho en escritorio, con «Seleccionar» para empezar una selección.",
  whenToUse:
    "Las cards de una lista donde se actúa sin abrir el detalle y desde donde se puede empezar una selección múltiple.",
  whenNotToUse:
    "Una acción suelta sobre un solo dato, o una card sin acciones: el menú de tres puntos de su detalle.",
  importPath: "@/src/shared/components/lists/row-context-menu",
  snippet: `import { RowContextMenu } from "@/src/shared/components/lists/row-context-menu"

<RowContextMenu
  actions={options}
  onSelectRow={() => selectOnly(receivable.id)}
>
  <ReceivableCard receivable={receivable} />
</RowContextMenu>`,
  subcomponents: [],
  anatomy: [
    {
      name: "RowContextMenu",
      children: [
        { name: "La card", children: [{ name: "ContextMenuTrigger" }] },
        {
          name: "Menú",
          children: [
            { name: "Acciones de la card" },
            { name: "Separador" },
            { name: "Seleccionar" },
          ],
        },
      ],
    },
  ],
  variants: [
    {
      name: "actions",
      values: "las mismas de la vista de detalle de la entidad",
    },
    {
      name: "states",
      values: "cerrado, presionado, abierto y con la card resaltada",
    },
  ],
  props: [
    {
      name: "actions",
      type: "readonly RowContextAction[]",
      description:
        "Las acciones de la card, con `id`, `label`, `icon`, `destructive`, `disabled` y `onSelect`. Salen de la misma lista que el detalle y el deslizar.",
    },
    {
      name: "onSelectRow",
      type: "() => void",
      description:
        "Agrega «Seleccionar» al final del menú y empieza la selección con esta card marcada.",
    },
    {
      name: "children",
      type: "ReactNode",
      description:
        "La card. Se resalta mientras el menú está abierto y se hunde un poco mientras se presiona.",
    },
  ],
}
