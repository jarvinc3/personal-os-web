import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const brandLogoDoc: GalleryComponentMeta = {
  id: "brand-logo",
  name: "BrandLogo",
  category: "montos",
  kind: "domain",
  description:
    "Marca circular de una entidad: la imagen si existe y las iniciales si falta o falla.",
  whenToUse:
    "Cuenta, tarjeta, institución, comercio o movimiento identificado por su marca.",
  whenNotToUse:
    "Una categoría, que lleva su icono y su color. Tampoco iniciales pintadas a mano.",
  importPath: "@/src/modules/finance/shared/components/brand-logo",
  snippet: `import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"

<BrandLogo name={entity.name} logoUrl={entity.logoUrl} size={40} />`,
  subcomponents: [],
  anatomy: [
    {
      name: "BrandLogo",
      children: [
        {
          name: "Avatar",
          children: [{ name: "AvatarImage" }, { name: "AvatarFallback" }],
        },
      ],
    },
  ],
  variants: [
    { name: "size", values: "24, 36, 40, 48 (px)" },
    { name: "states", values: "con logo, sin logo, logo que falla" },
  ],
  props: [
    {
      name: "name",
      type: "string",
      description: "Nombre de la entidad; da las iniciales y el aria-label.",
    },
    {
      name: "logoUrl",
      type: "string | null",
      description:
        "Imagen de la marca; si falta o falla, se muestran las iniciales.",
    },
    {
      name: "size",
      type: "number",
      description: "Diámetro en px.",
    },
  ],
}
