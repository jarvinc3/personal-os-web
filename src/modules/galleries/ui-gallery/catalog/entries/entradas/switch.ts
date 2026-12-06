import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const switchDoc: GalleryComponentMeta = {
  id: "switch",
  name: "Switch",
  category: "entradas",
  kind: "ui",
  description: "Interruptor de encendido que aplica al instante.",
  whenToUse: "Un ajuste binario con efecto inmediato.",
  whenNotToUse:
    'Una opción que se confirma al guardar: Checkbox. Tampoco dentro de una fila con icono: `Field` con `variant="card"`.',
  importPath: "@/src/shared/components/ui/switch",
  snippet: `import { Switch } from "@/src/shared/components/ui/switch"

<Switch checked={enabled} onCheckedChange={setEnabled} />`,
  subcomponents: [],
  anatomy: [{ name: "Switch" }],
  variants: [{ name: "states", values: "on, off, disabled, focus" }],
  props: [
    {
      name: "checked / defaultChecked",
      type: "boolean",
      description: "Estado controlado o inicial.",
    },
    {
      name: "onCheckedChange",
      type: "(checked: boolean) => void",
      description: "Cambio del interruptor.",
    },
    {
      name: "disabled",
      type: "boolean",
      description: "Bloquea el control.",
    },
  ],
}
