import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const dropdownMenuDoc: GalleryComponentMeta = {
  id: "dropdown-menu",
  name: "DropdownMenu",
  category: "overlays",
  kind: "ui",
  description:
    "Menú de acciones anclado a un botón, con grupos, atajos y submenús.",
  whenToUse:
    "Las acciones secundarias de una fila o un encabezado, detrás de un botón de más.",
  whenNotToUse:
    "Un formulario: una hoja con Drawer. Una confirmación: AlertDialog.",
  importPath: "@/src/shared/components/ui/dropdown-menu",
  snippet: `import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/shared/components/ui/dropdown-menu"

<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="outline" />}>Más</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem>Editar</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`,
  subcomponents: [
    "DropdownMenuTrigger",
    "DropdownMenuContent",
    "DropdownMenuGroup",
    "DropdownMenuLabel",
    "DropdownMenuItem",
    "DropdownMenuCheckboxItem",
    "DropdownMenuRadioGroup",
    "DropdownMenuRadioItem",
    "DropdownMenuSeparator",
    "DropdownMenuShortcut",
    "DropdownMenuSub",
  ],
  anatomy: [
    {
      name: "DropdownMenu",
      children: [
        { name: "DropdownMenuTrigger" },
        {
          name: "DropdownMenuContent",
          children: [
            {
              name: "DropdownMenuGroup",
              children: [{ name: "DropdownMenuItem" }],
            },
          ],
        },
      ],
    },
  ],
  variants: [
    { name: "variant (Item)", values: "default, destructive" },
    { name: "estados", values: "open, closed, checked, disabled" },
  ],
  props: [
    {
      name: "open / onOpenChange",
      type: "boolean / (open: boolean) => void",
      description: "Estado del menú.",
    },
  ],
}
