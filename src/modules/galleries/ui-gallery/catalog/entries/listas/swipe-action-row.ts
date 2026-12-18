import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const swipeActionRowDoc: GalleryComponentMeta = {
  id: "swipe-action-row",
  name: "SwipeActionRow",
  category: "listas",
  kind: "ui",
  description:
    "Fila de una lista que revela una o dos acciones rápidas al deslizarla hacia la izquierda, con bloqueo de eje para no chocar con el scroll, y vuelve a su sitio si el gesto no llega.",
  whenToUse:
    "Las cards de una lista en móvil, para archivar o eliminar sin abrir el detalle.",
  whenNotToUse:
    "Una acción destructiva que no se puede revertir sin confirmación, una fila dentro de un carrusel o dentro de pestañas que cambian con swipe horizontal (ahí el gesto es de la pestaña). Las mismas acciones ya viven en el menú de acciones de la card.",
  importPath: "@/src/shared/components/lists/swipe-action-row",
  snippet: `import { SwipeActionRow } from "@/src/shared/components/lists/swipe-action-row"

<SwipeActionRow
  actions={[
    { id: "archive", label: "Archivar", icon: ArchiveIcon, onSelect: archive },
    { id: "delete", label: "Eliminar", icon: Trash2Icon, destructive: true, onSelect: remove },
  ]}
>
  <AccountCard account={account} />
</SwipeActionRow>`,
  subcomponents: [],
  anatomy: [
    {
      name: "SwipeActionRow",
      children: [
        { name: "Acciones reveladas", children: [{ name: "Button" }] },
        { name: "La card de la fila" },
      ],
    },
  ],
  variants: [
    { name: "actions", values: "una acción, dos acciones" },
    {
      name: "gesture",
      values:
        "deslizar a la izquierda, volver si no llega, tocar fuera, deslizar a la derecha",
    },
    { name: "states", values: "cerrada, abierta y con el toast de deshacer" },
  ],
  props: [
    {
      name: "actions",
      type: "readonly [SwipeAction] | readonly [SwipeAction, SwipeAction]",
      description:
        "Una o dos acciones con `id`, `label`, `icon`, `destructive` y `onSelect`. Más de dos no compila.",
    },
    {
      name: "children",
      type: "ReactNode",
      description: "La card de la fila, que se mueve con el gesto.",
    },
    {
      name: "className",
      type: "string",
      description:
        "Para el margen o el redondeo de la fila dentro de su lista.",
    },
  ],
}
