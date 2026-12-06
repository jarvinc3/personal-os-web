import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const labelDoc: GalleryComponentMeta = {
  id: "label",
  name: "Label",
  category: "entradas",
  kind: "ui",
  description: "Etiqueta accesible asociada a un control por htmlFor.",
  whenToUse:
    "El nombre de un control cuando no hay FieldLabel a mano; FieldLabel ya la usa.",
  whenNotToUse: "Como texto decorativo: no es un párrafo ni un título.",
  importPath: "@/src/shared/components/ui/label",
  snippet: `import { Input } from "@/src/shared/components/ui/input"
import { Label } from "@/src/shared/components/ui/label"

<Label htmlFor="name">Comercio</Label>
<Input id="name" />`,
  subcomponents: [],
  anatomy: [{ name: "Label" }],
  variants: [{ name: "states", values: "normal, disabled por el control" }],
  props: [
    {
      name: "htmlFor",
      type: "string",
      description: "Id del control que nombra.",
    },
  ],
}
