import { ScrollArea, ScrollBar } from "@/src/shared/components/ui/scroll-area"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const scrollAreaDemos: readonly GalleryDemoItem[] = [
  {
    label: "Lista con scroll",
    code: `
<ScrollArea className="h-40 w-full rounded-2xl border border-border p-3">
  <div className="flex flex-col gap-2">
    {Array.from({ length: 12 }, (_, index) => (
      <div
        key={index}
        className="rounded-xl bg-muted/60 px-3 py-2 text-sm"
      >
        Movimiento {index + 1}
      </div>
    ))}
  </div>
</ScrollArea>
`,
    node: (
      <ScrollArea className="h-40 w-full rounded-2xl border border-border p-3">
        <div className="flex flex-col gap-2">
          {Array.from({ length: 12 }, (_, index) => (
            <div
              key={index}
              className="rounded-xl bg-muted/60 px-3 py-2 text-sm"
            >
              Movimiento {index + 1}
            </div>
          ))}
        </div>
      </ScrollArea>
    ),
  },
]

export const scrollAreaVariantDemos: GalleryVariantGroupDemos = {
  orientation: [
    {
      label: "vertical (barra)",
      node: (
        <ScrollArea className="h-32 w-full max-w-xs rounded-xl border border-border/70">
          <div className="flex flex-col gap-2 p-2">
            {Array.from({ length: 8 }, (_, index) => (
              <span key={index} className="text-sm">
                Fila {index + 1}
              </span>
            ))}
          </div>
        </ScrollArea>
      ),
    },
    {
      label: "horizontal con ScrollBar",
      node: (
        <ScrollArea className="h-20 w-full max-w-xs rounded-xl border border-border/70">
          <div className="flex w-max gap-2 p-2">
            {["Mercado", "Transporte", "Servicios", "Salud"].map((name) => (
              <span
                key={name}
                className="rounded-full bg-muted px-2.5 py-1 text-xs whitespace-nowrap"
              >
                {name}
              </span>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      ),
    },
  ],
}
