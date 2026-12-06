import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const textareaDoc: GalleryComponentMeta = {
  id: "textarea",
  name: "Textarea",
  category: "entradas",
  kind: "ui",
  description: "Campo de texto de varias líneas.",
  whenToUse: "Notas, descripciones y motivos que no caben en una línea.",
  whenNotToUse: "Texto corto; usa Input.",
  importPath: "@/src/shared/components/ui/textarea",
  snippet: `import { Textarea } from "@/src/shared/components/ui/textarea"

<Textarea placeholder="Notas del movimiento" rows={3} />`,
  subcomponents: [],
  anatomy: [{ name: "Textarea" }],
  variants: [
    { name: "rows", values: "2, 3, 4" },
    { name: "states", values: "normal, focus, invalid, disabled" },
  ],
  props: [
    {
      name: "rows",
      type: "number",
      description: "Alto inicial en líneas.",
    },
    {
      name: "value / onChange",
      type: "string / (event) => void",
      description: "Valor controlado y su cambio.",
    },
  ],
}
