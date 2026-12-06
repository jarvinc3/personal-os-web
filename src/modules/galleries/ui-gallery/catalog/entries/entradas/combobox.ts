import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const comboboxDoc: GalleryComponentMeta = {
  id: "combobox",
  name: "Combobox",
  category: "entradas",
  kind: "ui",
  description:
    "Campo con búsqueda y lista de opciones para un catálogo medio o largo.",
  whenToUse:
    "Elegir un valor de una lista que se filtra al escribir, sin abrir una hoja.",
  whenNotToUse:
    "Un catálogo largo de una pantalla de producto: la regla del proyecto manda una hoja de selección por ruta.",
  importPath: "@/src/shared/components/ui/combobox",
  snippet: `import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/src/shared/components/ui/combobox"

<Combobox items={items}>
  <ComboboxInput placeholder="Buscar" aria-label="Buscar" />
  <ComboboxContent>
    <ComboboxEmpty>Sin resultados</ComboboxEmpty>
    <ComboboxList>
      {(item) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}
    </ComboboxList>
  </ComboboxContent>
</Combobox>`,
  subcomponents: [
    "ComboboxInput",
    "ComboboxContent",
    "ComboboxList",
    "ComboboxItem",
    "ComboboxGroup",
    "ComboboxLabel",
    "ComboboxCollection",
    "ComboboxEmpty",
    "ComboboxSeparator",
    "ComboboxChips",
    "ComboboxChip",
    "ComboboxChipsInput",
    "ComboboxTrigger",
    "ComboboxValue",
  ],
  anatomy: [
    {
      name: "Combobox",
      children: [
        { name: "ComboboxInput" },
        {
          name: "ComboboxContent",
          children: [
            { name: "ComboboxList", children: [{ name: "ComboboxItem" }] },
          ],
        },
      ],
    },
  ],
  variants: [
    { name: "mode", values: "single, multiple con ComboboxChips" },
    { name: "states", values: "closed, open, empty, disabled" },
  ],
  props: [
    {
      name: "items",
      type: "readonly T[]",
      description: "Opciones que filtra y recorre la lista.",
    },
    {
      name: "value / onValueChange",
      type: "controlled value",
      description: "Selección controlada.",
    },
    {
      name: "disabled",
      type: "boolean",
      description: "Bloquea la búsqueda y la lista.",
    },
  ],
}
