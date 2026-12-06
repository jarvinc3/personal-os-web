import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const brandLogoDemos: readonly GalleryDemoItem[] = [
  {
    label: "Con imagen, sin imagen y tamaños",
    code: `
<div className="flex flex-wrap items-center gap-3">
  <BrandLogo name="Banco Ejemplo" size={40} />
  <BrandLogo name="Institución Ejemplo" size={48} />
  <BrandLogo name="Suscripción Ejemplo" size={24} />
  <BrandLogo name="Comercio" size={36} />
</div>
`,
    node: (
      <div className="flex flex-wrap items-center gap-3">
        <BrandLogo name="Banco Ejemplo" size={40} />
        <BrandLogo name="Institución Ejemplo" size={48} />
        <BrandLogo name="Suscripción Ejemplo" size={24} />
        <BrandLogo name="Comercio" size={36} />
      </div>
    ),
  },
]

export const brandLogoVariantDemos: GalleryVariantGroupDemos = {
  size: [
    { label: "24", node: <BrandLogo name="Suscripción Ejemplo" size={24} /> },
    { label: "36", node: <BrandLogo name="Comercio" size={36} /> },
    { label: "40", node: <BrandLogo name="Banco Ejemplo" size={40} /> },
    { label: "48", node: <BrandLogo name="Institución Ejemplo" size={48} /> },
  ],
  states: [
    {
      label: "con logo",
      node: (
        <BrandLogo name="Personal OS" logoUrl="/assets/icon.png" size={40} />
      ),
    },
    {
      label: "sin logo",
      node: <BrandLogo name="Banco Ejemplo" size={40} />,
    },
    {
      label: "logo que falla",
      node: (
        <BrandLogo
          name="Comercio Ejemplo"
          logoUrl="/assets/logo-que-falla.png"
          size={40}
        />
      ),
    },
  ],
}
