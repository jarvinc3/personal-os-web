import { BrandLogoStack } from "@/src/modules/finance/shared/components/brand-logo-stack"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const brandLogoStackDemos: readonly GalleryDemoItem[] = [
  {
    label: "Institución y red de tarjeta apiladas",
    code: `
<BrandLogoStack
  size={28}
  logos={[
    { kind: "brand", name: "Banco Popular", logoUrl: null },
    { kind: "network", network: "VISA", logoUrl: null },
  ]}
/>
`,
    node: (
      <BrandLogoStack
        size={28}
        logos={[
          { kind: "brand", name: "Banco Popular", logoUrl: null },
          { kind: "network", network: "VISA", logoUrl: null },
        ]}
      />
    ),
  },
]

export const brandLogoStackVariantDemos: GalleryVariantGroupDemos = {
  size: [
    {
      label: "16",
      node: (
        <BrandLogoStack
          size={16}
          logos={[
            { kind: "brand", name: "Banco Popular", logoUrl: null },
            { kind: "network", network: "VISA", logoUrl: null },
          ]}
        />
      ),
    },
    {
      label: "22",
      node: (
        <BrandLogoStack
          size={22}
          logos={[
            { kind: "brand", name: "Banco Popular", logoUrl: null },
            { kind: "network", network: "VISA", logoUrl: null },
          ]}
        />
      ),
    },
    {
      label: "28",
      node: (
        <BrandLogoStack
          size={28}
          logos={[
            { kind: "brand", name: "Banco Popular", logoUrl: null },
            { kind: "network", network: "VISA", logoUrl: null },
          ]}
        />
      ),
    },
    {
      label: "44",
      node: (
        <BrandLogoStack
          size={44}
          logos={[
            { kind: "brand", name: "Banco Popular", logoUrl: null },
            { kind: "network", network: "VISA", logoUrl: null },
          ]}
        />
      ),
    },
  ],
  surface: [
    {
      label: "clara",
      node: (
        <BrandLogoStack
          size={28}
          logos={[
            { kind: "brand", name: "Banco Popular", logoUrl: null },
            { kind: "network", network: "VISA", logoUrl: null },
          ]}
        />
      ),
    },
    {
      label: "oscura",
      node: (
        <div className="rounded-2xl bg-zinc-900 p-4">
          <BrandLogoStack
            size={28}
            ringClassName="ring-2 ring-zinc-900"
            logos={[
              { kind: "brand", name: "Banco Popular", logoUrl: null },
              { kind: "network", network: "VISA", logoUrl: null },
            ]}
          />
        </div>
      ),
    },
    {
      label: "tintada",
      node: (
        <div className="rounded-2xl bg-emerald-700 p-4">
          <BrandLogoStack
            size={28}
            surfaceColor="var(--color-emerald-700)"
            logos={[
              { kind: "brand", name: "Banco Popular", logoUrl: null },
              { kind: "network", network: "VISA", logoUrl: null },
            ]}
          />
        </div>
      ),
    },
  ],
}
