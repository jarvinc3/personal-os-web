import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const brandLogoStackDoc: GalleryComponentMeta = {
  id: "brand-logo-stack",
  name: "BrandLogoStack",
  category: "montos",
  kind: "domain",
  description:
    "Pila de dos marcas de entidad, solapadas un poco, con un anillo del color de la superficie que las separa.",
  whenToUse:
    "Institución y red de tarjeta, o dos marcas que van juntas en la misma fila o card.",
  whenNotToUse:
    "Una sola marca: ahí va BrandLogo. Tampoco iconos funcionales que no son marcas.",
  importPath: "@/src/modules/finance/shared/components/brand-logo-stack",
  snippet: `import { BrandLogoStack } from "@/src/modules/finance/shared/components/brand-logo-stack"

<BrandLogoStack
  size={28}
  logos={[
    { kind: "brand", name: card.institutionName, logoUrl: card.institutionLogoUrl },
    { kind: "network", network: card.network, logoUrl: card.networkLogoUrl },
  ]}
/>`,
  subcomponents: [],
  anatomy: [
    {
      name: "BrandLogoStack",
      children: [
        {
          name: "BrandLogo",
          children: [{ name: "Avatar" }, { name: "AvatarFallback" }],
        },
        {
          name: "CardNetworkMark",
          children: [{ name: "BrandLogo" }],
        },
      ],
    },
  ],
  variants: [
    { name: "size", values: "16, 22, 28, 44 (px)" },
    { name: "surface", values: "clara, oscura, tintada" },
  ],
  props: [
    {
      name: "logos",
      type: "BrandLogoStackItem[]",
      description:
        "Marcas de atrás hacia adelante: brand (name, logoUrl) o network (network, logoUrl).",
    },
    {
      name: "size",
      type: "number",
      description: "Diámetro en px; define el solapamiento y las iniciales.",
    },
    {
      name: "ringClassName",
      type: "string",
      description:
        "Anillo que separa cada logo de la superficie; por defecto ring-2 ring-background.",
    },
    {
      name: "surfaceColor",
      type: "string | null",
      description:
        "Color de la superficie de la card; pisa el color del anillo.",
    },
  ],
}
