import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const radioGroupDoc: GalleryComponentMeta = {
  id: "radio-group",
  name: "RadioGroup",
  category: "entradas",
  kind: "ui",
  description: "Grupo de opciones exclusivas.",
  whenToUse: "Elegir una sola opción entre pocas, con el nombre de cada una.",
  whenNotToUse:
    "Un catálogo largo o con descripciones: filas de elección con `FieldLabel`, `FieldMedia` y `RadioGroupItem` en una hoja. Tampoco para un encendido: Switch.",
  importPath: "@/src/shared/components/ui/radio-group",
  snippet: `import { RadioGroup, RadioGroupItem } from "@/src/shared/components/ui/radio-group"

<RadioGroup defaultValue="ahorros">
  <RadioGroupItem value="ahorros" id="savings" />
  <Label htmlFor="savings">Tema claro</Label>
</RadioGroup>`,
  subcomponents: ["RadioGroupItem"],
  anatomy: [
    {
      name: "RadioGroup",
      children: [{ name: "RadioGroupItem" }, { name: "Label" }],
    },
  ],
  variants: [
    { name: "value", values: "controlado o defaultValue" },
    { name: "states", values: "normal, selected, disabled" },
  ],
  props: [
    {
      name: "value / defaultValue",
      type: "string",
      description: "Valor elegido.",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      description: "Cambio de la opción elegida.",
    },
    {
      name: "disabled",
      type: "boolean",
      description: "Bloquea el grupo completo.",
    },
  ],
}
