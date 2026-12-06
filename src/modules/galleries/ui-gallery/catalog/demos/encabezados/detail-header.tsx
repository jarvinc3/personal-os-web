import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { DetailHeader } from "@/src/modules/finance/shared/components/layout/progress-hero"
import { GALLERY_ACCENT } from "@/src/modules/galleries/ui-gallery/fixtures/values"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const detailHeaderDemos: readonly GalleryDemoItem[] = [
  {
    label: "Con insignia y sin insignia",
    code: `
<div
  className="flex w-full flex-col gap-4 rounded-2xl p-4 text-white"
  style={{ backgroundColor: "#0f766e" }}
>
  <DetailHeader
    media={<BrandLogo name="Cuenta Ejemplo" size={48} />}
    title="Ahorro programado"
    badge={{ label: "Activa" }}
    subtitle="Ahorro · DOP"
  />
  <DetailHeader
    media={<BrandLogo name="Institución Ejemplo" size={48} />}
    title="Banco Ejemplo"
    subtitle="Cuenta principal"
  />
</div>
`,
    node: (
      <div
        className="flex w-full flex-col gap-4 rounded-2xl p-4 text-white"
        style={{ backgroundColor: GALLERY_ACCENT }}
      >
        <DetailHeader
          media={<BrandLogo name="Cuenta Ejemplo" size={48} />}
          title="Ahorro programado"
          badge={{ label: "Activa" }}
          subtitle="Ahorro · DOP"
        />
        <DetailHeader
          media={<BrandLogo name="Institución Ejemplo" size={48} />}
          title="Banco Ejemplo"
          subtitle="Cuenta principal"
        />
      </div>
    ),
  },
]

export const detailHeaderVariantDemos: GalleryVariantGroupDemos = {
  badge: [
    {
      label: "sin insignia",
      node: (
        <div
          className="flex w-full max-w-sm flex-col rounded-2xl p-4 text-white"
          style={{ backgroundColor: GALLERY_ACCENT }}
        >
          <DetailHeader
            media={<BrandLogo name="Institución Ejemplo" size={48} />}
            title="Banco Ejemplo"
            subtitle="Cuenta principal"
          />
        </div>
      ),
    },
    {
      label: "con label y variant",
      node: (
        <div
          className="flex w-full max-w-sm flex-col rounded-2xl p-4 text-white"
          style={{ backgroundColor: GALLERY_ACCENT }}
        >
          <DetailHeader
            media={<BrandLogo name="Cuenta Ejemplo" size={48} />}
            title="Ahorro programado"
            badge={{ label: "Activa", variant: "success" }}
            subtitle="Ahorro · DOP"
          />
        </div>
      ),
    },
  ],
  media: [
    {
      label: "BrandLogo u otro nodo de 48 px",
      node: (
        <div
          className="flex w-full max-w-sm flex-col rounded-2xl p-4 text-white"
          style={{ backgroundColor: GALLERY_ACCENT }}
        >
          <DetailHeader
            media={<BrandLogo name="Banco Ejemplo" size={48} />}
            title="Banco Ejemplo"
            subtitle="Cuenta principal"
          />
        </div>
      ),
    },
  ],
}
