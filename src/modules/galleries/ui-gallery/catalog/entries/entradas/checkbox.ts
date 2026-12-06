import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const checkboxDoc: GalleryComponentMeta = {
  id: "checkbox",
  name: "Checkbox",
  category: "entradas",
  kind: "ui",
  description: "Casilla para una o varias opciones independientes.",
  whenToUse: "Una lista de opciones que se marcan por separado.",
  whenNotToUse:
    "Una elección exclusiva: RadioGroup. Un encendido inmediato: Switch.",
  importPath: "@/src/shared/components/ui/checkbox",
  snippet: `import { Checkbox } from "@/src/shared/components/ui/checkbox"

<Checkbox id="remember" defaultChecked />
<Label htmlFor="remember">Recordar destino</Label>`,
  subcomponents: [],
  anatomy: [{ name: "Checkbox" }],
  variants: [
    { name: "states", values: "checked, unchecked, indeterminate, disabled" },
  ],
  props: [
    {
      name: "checked / defaultChecked",
      type: "boolean",
      description: "Estado controlado o inicial.",
    },
    {
      name: "onCheckedChange",
      type: "(checked: boolean) => void",
      description: "Cambio del estado.",
    },
    {
      name: "disabled",
      type: "boolean",
      description: "Bloquea el control.",
    },
  ],
}
