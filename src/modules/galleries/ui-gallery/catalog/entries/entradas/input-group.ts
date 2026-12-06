import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const inputGroupDoc: GalleryComponentMeta = {
  id: "input-group",
  name: "InputGroup",
  category: "entradas",
  kind: "ui",
  description:
    "Envuelve un campo con iconos, texto o botones dentro del mismo control.",
  whenToUse:
    "Un campo de dato: `Field` + `FieldLabel` + `InputGroup` con el icono líder, y `FieldError` debajo. También un campo que necesita un sufijo o una acción pegada.",
  whenNotToUse: "Un campo simple sin adornos: Input directo dentro de Field.",
  importPath: "@/src/shared/components/ui/input-group",
  snippet: `import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

<InputGroup>
  <InputGroupAddon align="inline-start">
    <SearchIcon />
  </InputGroupAddon>
  <InputGroupInput placeholder="Buscar" aria-label="Buscar" />
</InputGroup>`,
  subcomponents: [
    "InputGroupAddon",
    "InputGroupButton",
    "InputGroupText",
    "InputGroupInput",
    "InputGroupTextarea",
  ],
  anatomy: [
    {
      name: "InputGroup",
      children: [
        { name: "InputGroupAddon" },
        { name: "InputGroupInput" },
        { name: "InputGroupButton" },
      ],
    },
  ],
  variants: [
    {
      name: "align",
      values: "inline-start, inline-end, block-start, block-end",
    },
    { name: "size (Button)", values: "xs, sm, icon-xs, icon-sm" },
    { name: "states", values: "normal, focus, invalid, disabled" },
  ],
  props: [
    {
      name: "align",
      type: "InputGroupAddon alignment",
      description: "Posición del adorno dentro del grupo.",
    },
    {
      name: "className",
      type: "string",
      description: "Alto y ancho del grupo.",
    },
    {
      name: "size (InputGroupButton)",
      type: '"xs" | "sm" | "icon-xs" | "icon-sm"',
      description: "Alto del botón que vive dentro del grupo.",
    },
  ],
}
