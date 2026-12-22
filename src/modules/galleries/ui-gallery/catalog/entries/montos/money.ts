import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const moneyDoc: GalleryComponentMeta = {
  id: "money",
  name: "Money",
  category: "montos",
  kind: "domain",
  description:
    "Pinta un importe con signo y color de tono, o neutro, sobre formatFinanceMoney.",
  whenToUse: "Un monto con signo dentro de una fila, una card o un detalle.",
  whenNotToUse:
    "Dentro de una frase que ya arma el importe con formatFinanceMoney.",
  importPath: "@/src/modules/finance/shared/components/money",
  snippet: `import { Money } from "@/src/modules/finance/shared/components/money"

<Money value={amount} display={display} showSign tone="auto" />`,
  subcomponents: [],
  anatomy: [{ name: "Money" }],
  variants: [
    { name: "tone", values: "auto, none" },
    { name: "showSign", values: "true, false" },
    { name: "sign", values: "overrides the sign of the amount" },
  ],
  props: [
    {
      name: "value",
      type: "string | number | null",
      description: "Monto a pintar.",
    },
    {
      name: "display",
      type: "FinanceMoneyDisplay",
      description: "Formato de moneda y centavos.",
    },
    {
      name: "tone",
      type: '"auto" | "none"',
      description: "Colorea según el signo o deja el color del texto.",
    },
    {
      name: "showSign",
      type: "boolean",
      description: "Añade + o − según el signo del monto.",
    },
  ],
}
