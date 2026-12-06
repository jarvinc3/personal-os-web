import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/src/shared/components/ui/combobox"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

const LABELS = ["Casa", "Trabajo", "Viaje"]

export const comboboxDemos: readonly GalleryDemoItem[] = [
  {
    label: "Búsqueda con lista",
    code: `
<Combobox items={LABELS}>
  <ComboboxInput
    placeholder="Buscar etiqueta"
    aria-label="Buscar etiqueta"
    className="w-full max-w-sm"
  />
  <ComboboxContent>
    <ComboboxEmpty>Sin resultados</ComboboxEmpty>
    <ComboboxList>
      {(item) => (
        <ComboboxItem key={item} value={item}>
          {item}
        </ComboboxItem>
      )}
    </ComboboxList>
  </ComboboxContent>
</Combobox>
`,
    node: (
      <Combobox items={LABELS}>
        <ComboboxInput
          placeholder="Buscar etiqueta"
          aria-label="Buscar etiqueta"
          className="w-full max-w-sm"
        />
        <ComboboxContent>
          <ComboboxEmpty>Sin resultados</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    ),
  },
]

export const comboboxVariantDemos: GalleryVariantGroupDemos = {
  mode: [
    {
      label: "single",
      node: (
        <Combobox items={LABELS}>
          <ComboboxInput
            placeholder="Buscar etiqueta"
            aria-label="Buscar etiqueta"
            className="w-full max-w-sm"
          />
          <ComboboxContent>
            <ComboboxEmpty>Sin resultados</ComboboxEmpty>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      ),
    },
    {
      label: "multiple con ComboboxChips",
      node: (
        <Combobox multiple defaultValue={["Casa", "Trabajo"]} items={LABELS}>
          <ComboboxChips className="w-full max-w-sm">
            <ComboboxValue>
              {(selected: string[]) =>
                selected.map((item) => (
                  <ComboboxChip key={item}>{item}</ComboboxChip>
                ))
              }
            </ComboboxValue>
            <ComboboxChipsInput placeholder="Agregar etiqueta" />
          </ComboboxChips>
          <ComboboxContent>
            <ComboboxEmpty>Sin resultados</ComboboxEmpty>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      ),
    },
  ],
  states: [
    {
      label: "closed",
      node: (
        <Combobox items={LABELS}>
          <ComboboxInput
            placeholder="Buscar etiqueta"
            aria-label="Buscar etiqueta cerrada"
            className="w-full max-w-sm"
          />
          <ComboboxContent>
            <ComboboxEmpty>Sin resultados</ComboboxEmpty>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      ),
    },
    {
      label: "disabled",
      node: (
        <Combobox disabled items={LABELS}>
          <ComboboxInput
            placeholder="Buscar etiqueta"
            aria-label="Buscar etiqueta deshabilitada"
            className="w-full max-w-sm"
            disabled
          />
          <ComboboxContent>
            <ComboboxEmpty>Sin resultados</ComboboxEmpty>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      ),
    },
  ],
}
