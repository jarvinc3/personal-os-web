import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const formatFinanceMoneyDoc: GalleryComponentMeta = {
  id: "format-finance-money",
  name: "formatFinanceMoney",
  category: "montos",
  kind: "domain",
  description:
    "Formatea un importe con la moneda, los centavos y la compactación del usuario.",
  whenToUse:
    "Cualquier importe de producto que se pinta en pantalla, dentro de un nodo tabular-nums.",
  whenNotToUse:
    "Para escribir o editar un monto: ahí va FinanceMoneyField. Tampoco con Intl.NumberFormat ni toLocaleString.",
  importPath: "@/src/modules/finance/shared/lib/money/money",
  snippet: `import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"

<span className="tabular-nums">
  {formatFinanceMoney(amount, display)}
</span>`,
  subcomponents: [],
  anatomy: [{ name: "formatFinanceMoney" }],
  variants: [
    {
      name: "display",
      values: "currency, showCents, compactNumbers, locale",
    },
  ],
  props: [
    {
      name: "amount",
      type: "string | number | null",
      description: "Monto del API, siempre en string cuando viene de la red.",
    },
    {
      name: "display",
      type: "FinanceMoneyDisplay",
      description: "Moneda, centavos, compactación y locale del usuario.",
    },
  ],
}
