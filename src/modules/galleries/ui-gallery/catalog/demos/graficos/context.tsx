import {
  Context,
  ContextContent,
  ContextTrigger,
} from "@/src/shared/components/ai-elements/context"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const contextDemos: readonly GalleryDemoItem[] = [
  {
    label: "Medidor cerrado y su detalle abierto",
    code: `
<div className="flex items-center gap-3">
  <Context used={74} max={100} label="Uso diario de IA">
    <ContextTrigger />
    <ContextContent />
  </Context>
  <Context used={74} max={100} label="Uso diario de IA" defaultOpen>
    <ContextTrigger />
    <ContextContent />
  </Context>
</div>
`,
    node: (
      <div className="flex items-center gap-3">
        <Context used={74} max={100} label="Uso diario de IA">
          <ContextTrigger />
          <ContextContent />
        </Context>
        <Context used={74} max={100} label="Uso diario de IA" defaultOpen>
          <ContextTrigger />
          <ContextContent />
        </Context>
      </div>
    ),
  },
]

export const contextVariantDemos: GalleryVariantGroupDemos = {
  estado: [
    {
      label: "normal",
      node: (
        <Context used={74} max={100} label="Uso diario de IA">
          <ContextTrigger />
          <ContextContent />
        </Context>
      ),
    },
    {
      label: "cerca del tope",
      node: (
        <Context used={94} max={100} label="Uso diario de IA">
          <ContextTrigger />
          <ContextContent />
        </Context>
      ),
    },
  ],
}
