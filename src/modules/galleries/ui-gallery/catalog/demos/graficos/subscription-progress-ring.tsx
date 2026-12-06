import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { SubscriptionProgressRing } from "@/src/modules/finance/subscriptions"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const subscriptionProgressRingDemos: readonly GalleryDemoItem[] = [
  {
    label: "Avance normal, ventana de aviso y tamaño pequeño",
    code: `
<div className="flex flex-wrap items-center gap-6">
  <SubscriptionProgressRing percent={40} size={40}>
    <BrandLogo name="Suscripción Ejemplo" size={40} />
  </SubscriptionProgressRing>
  <SubscriptionProgressRing percent={85} size={40} tone="warning">
    <BrandLogo name="Servicio Ejemplo" size={40} />
  </SubscriptionProgressRing>
  <SubscriptionProgressRing percent={100} size={24}>
    <BrandLogo name="Música Ejemplo" size={24} />
  </SubscriptionProgressRing>
</div>
`,
    node: (
      <div className="flex flex-wrap items-center gap-6">
        <SubscriptionProgressRing percent={40} size={40}>
          <BrandLogo name="Suscripción Ejemplo" size={40} />
        </SubscriptionProgressRing>
        <SubscriptionProgressRing percent={85} size={40} tone="warning">
          <BrandLogo name="Servicio Ejemplo" size={40} />
        </SubscriptionProgressRing>
        <SubscriptionProgressRing percent={100} size={24}>
          <BrandLogo name="Música Ejemplo" size={24} />
        </SubscriptionProgressRing>
      </div>
    ),
  },
]

export const subscriptionProgressRingVariantDemos: GalleryVariantGroupDemos = {
  tone: [
    {
      label: "default",
      node: (
        <SubscriptionProgressRing percent={40} size={40}>
          <BrandLogo name="Suscripción Ejemplo" size={40} />
        </SubscriptionProgressRing>
      ),
    },
    {
      label: "warning",
      node: (
        <SubscriptionProgressRing percent={85} size={40} tone="warning">
          <BrandLogo name="Servicio Ejemplo" size={40} />
        </SubscriptionProgressRing>
      ),
    },
  ],
  size: [
    {
      label: "40",
      node: (
        <SubscriptionProgressRing percent={60} size={40}>
          <BrandLogo name="Suscripción Ejemplo" size={40} />
        </SubscriptionProgressRing>
      ),
    },
    {
      label: "24",
      node: (
        <SubscriptionProgressRing percent={60} size={24}>
          <BrandLogo name="Música Ejemplo" size={24} />
        </SubscriptionProgressRing>
      ),
    },
  ],
}
