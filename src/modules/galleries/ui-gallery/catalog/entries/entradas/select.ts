import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const selectDoc: GalleryComponentMeta = {
  id: "select",
  name: "Select",
  category: "entradas",
  kind: "ui",
  description: "Catálogo corto en un menú desplegable.",
  whenToUse:
    "Una lista corta y conocida donde el usuario ve todas las opciones de un vistazo.",
  whenNotToUse:
    "Un catálogo largo o una entidad (Categoría, Comercio/Origen, Cuenta/Tarjeta): se elige en el drawer de su entidad, también en filtros.",
  importPath: "@/src/shared/components/ui/select",
  snippet: `import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select"

<Select defaultValue="comfortable">
  <SelectTrigger icon={SlidersHorizontalIcon}>
    <SelectValue placeholder="Elige" />
  </SelectTrigger>
  <SelectContent>
    <SelectGroup>
      <SelectItem value="comfortable">Cómoda</SelectItem>
    </SelectGroup>
  </SelectContent>
</Select>`,
  subcomponents: [
    "SelectTrigger",
    "SelectValue",
    "SelectContent",
    "SelectGroup",
    "SelectLabel",
    "SelectItem",
    "SelectSeparator",
    "SelectScrollUpButton",
    "SelectScrollDownButton",
  ],
  anatomy: [
    {
      name: "Select",
      children: [
        { name: "SelectTrigger", children: [{ name: "SelectValue" }] },
        { name: "SelectContent", children: [{ name: "SelectItem" }] },
      ],
    },
  ],
  variants: [
    { name: "size", values: "sm, default" },
    { name: "states", values: "normal, open, invalid, disabled" },
  ],
  props: [
    {
      name: "value / defaultValue",
      type: "string",
      description: "Opción elegida.",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      description: "Cambio de la opción.",
    },
    {
      name: "items",
      type: "{ value, label }[]",
      description: "Etiquetas que muestra el disparador.",
    },
    {
      name: "icon (trigger)",
      type: "LucideIcon",
      description:
        "Icono líder obligatorio del dato dentro del SelectTrigger; en filtros, cada opción puede llevar el suyo.",
    },
    {
      name: "disabled",
      type: "boolean",
      description: "Bloquea el select.",
    },
  ],
}
