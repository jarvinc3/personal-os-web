import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const inputDoc: GalleryComponentMeta = {
  id: "input",
  name: "Input",
  category: "entradas",
  kind: "ui",
  description: "Campo de texto de una línea.",
  whenToUse:
    "Texto corto dentro de un Field con su etiqueta y, si aplica, su icono líder.",
  whenNotToUse: "Fechas u horas: van en rueda. Un monto, en FinanceMoneyField.",
  importPath: "@/src/shared/components/ui/input",
  snippet: `import { Input } from "@/src/shared/components/ui/input"

<Input placeholder="Nombre de la etiqueta" />`,
  subcomponents: [],
  anatomy: [{ name: "Input" }],
  variants: [
    { name: "type", values: "text, email, password, search, number" },
    { name: "states", values: "normal, focus, invalid, disabled" },
  ],
  props: [
    {
      name: "value / defaultValue",
      type: "string",
      description: "Valor controlado o inicial.",
    },
    {
      name: "onChange",
      type: "(event) => void",
      description: "Cambio del texto.",
    },
    {
      name: "aria-invalid",
      type: "boolean",
      description: "Marca el error; el color lo pone el tema.",
    },
  ],
}
