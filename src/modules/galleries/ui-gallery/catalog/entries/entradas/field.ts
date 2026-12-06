import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const fieldDoc: GalleryComponentMeta = {
  id: "field",
  name: "Field",
  category: "entradas",
  kind: "ui",
  description:
    "Anatomía de un campo: etiqueta arriba, control, descripción y error pegados.",
  whenToUse:
    "Cualquier control con etiqueta, en formularios, ajustes y filtros.",
  whenNotToUse:
    "Una casilla o un radio con su propio label al lado; ahí no aporta.",
  importPath: "@/src/shared/components/ui/field",
  snippet: `import {
  Field,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/ui/field"

<Field className="gap-1">
  <FieldLabel>Destino</FieldLabel>
  <Input />
  <FieldError>{error}</FieldError>
</Field>`,
  subcomponents: [
    "FieldLabel",
    "FieldDescription",
    "FieldError",
    "FieldGroup",
    "FieldSet",
    "FieldLegend",
    "FieldSeparator",
    "FieldContent",
    "FieldTitle",
    "FieldMedia",
  ],
  anatomy: [
    {
      name: "Field",
      children: [
        { name: "FieldLabel" },
        { name: "Input" },
        { name: "FieldDescription" },
        { name: "FieldError" },
      ],
    },
  ],
  variants: [
    { name: "orientation", values: "vertical, horizontal, responsive" },
    { name: "variant", values: "plain, card" },
    { name: "states", values: "normal, invalid, disabled" },
  ],
  props: [
    {
      name: "orientation",
      type: '"vertical" | "horizontal" | "responsive"',
      description: "Etiqueta arriba o al lado del control.",
    },
    {
      name: "variant",
      type: '"plain" | "card"',
      description: "Sin fondo o como tarjeta con borde, relleno y radio.",
    },
    {
      name: "data-invalid",
      type: "boolean",
      description: "Pinta el campo y su error en destructive.",
    },
  ],
}
