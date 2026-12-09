import {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
} from "@/src/shared/components/ai-elements/chain-of-thought"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const chainOfThoughtDemos: readonly GalleryDemoItem[] = [
  {
    label: "Razonamiento abierto con dos pasos",
    code: `
<ChainOfThought defaultOpen>
  <ChainOfThoughtHeader>Cómo lo pensé</ChainOfThoughtHeader>
  <ChainOfThoughtContent>
    <ChainOfThoughtStep label="Revisé los presupuestos de diciembre" />
    <ChainOfThoughtStep
      label="Sumé lo gastado en Comida"
      description="5,000 de 6,000 del tope"
    />
  </ChainOfThoughtContent>
</ChainOfThought>
`,
    node: (
      <ChainOfThought defaultOpen>
        <ChainOfThoughtHeader>Cómo lo pensé</ChainOfThoughtHeader>
        <ChainOfThoughtContent>
          <ChainOfThoughtStep label="Revisé los presupuestos de diciembre" />
          <ChainOfThoughtStep
            label="Sumé lo gastado en Comida"
            description="5,000 de 6,000 del tope"
          />
        </ChainOfThoughtContent>
      </ChainOfThought>
    ),
  },
]

export const chainOfThoughtVariantDemos: GalleryVariantGroupDemos = {
  status: [
    {
      label: "complete",
      node: (
        <ChainOfThoughtStep label="Revisé los presupuestos" status="complete" />
      ),
    },
    {
      label: "active",
      node: <ChainOfThoughtStep label="Sumando los gastos" status="active" />,
    },
    {
      label: "pending",
      node: (
        <ChainOfThoughtStep label="Comparando con el tope" status="pending" />
      ),
    },
  ],
  open: [
    {
      label: "cerrado",
      node: (
        <ChainOfThought>
          <ChainOfThoughtHeader>Consulté 2 fuentes</ChainOfThoughtHeader>
          <ChainOfThoughtContent>
            <ChainOfThoughtStep label="Revisé los presupuestos" />
          </ChainOfThoughtContent>
        </ChainOfThought>
      ),
    },
    {
      label: "abierto",
      node: (
        <ChainOfThought defaultOpen>
          <ChainOfThoughtHeader>Consulté 2 fuentes</ChainOfThoughtHeader>
          <ChainOfThoughtContent>
            <ChainOfThoughtStep label="Revisé los presupuestos" />
            <ChainOfThoughtSearchResults>
              <ChainOfThoughtSearchResult>Finanzas</ChainOfThoughtSearchResult>
            </ChainOfThoughtSearchResults>
          </ChainOfThoughtContent>
        </ChainOfThought>
      ),
    },
  ],
}
