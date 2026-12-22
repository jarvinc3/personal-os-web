import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const currencyFlagDoc: GalleryComponentMeta = {
  id: "currency-flag",
  name: "CurrencyFlag",
  category: "montos",
  kind: "domain",
  description:
    "Bandera rasterizada de la región de una moneda ISO; si la imagen falla, quedan sus dos letras.",
  whenToUse:
    "Junto al código de una moneda en un selector o en una fila de resumen.",
  whenNotToUse:
    "Como única marca de una entidad financiera; para eso está BrandLogo.",
  importPath: "@/src/modules/finance/shared/components/currency-flag",
  snippet: `import { CurrencyFlag } from "@/src/modules/finance/shared/components/currency-flag"

<span className="flex items-center gap-1.5 text-sm">
  <CurrencyFlag code="DOP" />
  DOP
</span>`,
  subcomponents: [],
  anatomy: [
    {
      name: "CurrencyFlag",
      children: [
        {
          name: "Avatar",
          children: [{ name: "AvatarImage" }, { name: "AvatarFallback" }],
        },
      ],
    },
  ],
  variants: [
    { name: "code", values: "ISO 4217 de cualquier moneda con región" },
  ],
  props: [
    {
      name: "code",
      type: "string",
      description: "Código ISO de la moneda; sin región no pinta nada.",
    },
    {
      name: "className",
      type: "string",
      description: "Ajuste de tamaño o alineación.",
    },
  ],
}
