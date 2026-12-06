import { ReceivableShareBar } from "@/src/modules/finance/planning"
import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const receivableShareBarDemos: readonly GalleryDemoItem[] = [
  {
    label: "Pendiente de la selección y botón de compartir",
    code: `
<ReceivableShareBar
  pendingLabel="RD$ 4,250.00"
  disabled={false}
  onShare={() => simulatedTap("Compartir selección")}
/>
`,
    node: (
      <ReceivableShareBar
        pendingLabel="RD$ 4,250.00"
        disabled={false}
        onShare={() => simulatedTap("Compartir selección")}
      />
    ),
  },
]

export const receivableShareBarVariantDemos: GalleryVariantGroupDemos = {
  states: [
    {
      label: "normal",
      node: (
        <ReceivableShareBar
          pendingLabel="RD$ 4,250.00"
          disabled={false}
          onShare={() => {}}
        />
      ),
    },
    {
      label: "deshabilitado",
      node: (
        <ReceivableShareBar
          pendingLabel="RD$ 0.00"
          disabled
          onShare={() => {}}
        />
      ),
    },
  ],
}
