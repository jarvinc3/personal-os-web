import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const financeMoneyFieldDoc: GalleryComponentMeta = {
  id: "finance-money-field",
  name: "FinanceMoneyField",
  category: "montos",
  kind: "domain",
  description:
    "Campo para escribir un importe, con teclado propio y calculadora en una hoja por ruta.",
  whenToUse:
    "Escribir un monto en un formulario de Finanzas o en un ajuste de límite.",
  whenNotToUse: "Para mostrar un monto: eso es Money o formatFinanceMoney.",
  importPath: "@/src/modules/finance/shared/components/forms/money-field",
  snippet: `import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"

<FinanceMoneyField
  calculatorKey="transaction-amount"
  amount={amount}
  onAmountChange={setAmount}
  onAmountCommit={setAmount}
  currency="DOP"
/>`,
  subcomponents: [],
  anatomy: [
    {
      name: "FinanceMoneyField",
      children: [
        {
          name: "Field",
          children: [
            {
              name: "InputGroup",
              children: [
                { name: "InputGroupAddon" },
                { name: "InputGroupInput" },
                { name: "InputGroupButton" },
              ],
            },
          ],
        },
      ],
    },
  ],
  variants: [
    { name: "variant", values: "hero, compact" },
    { name: "entryMode", values: "keyboard, calculator" },
    { name: "states", values: "normal, invalid, disabled" },
  ],
  props: [
    {
      name: "calculatorKey",
      type: "string",
      description: "Clave única del monto en la URL de la calculadora.",
    },
    {
      name: "variant",
      type: '"hero" | "compact"',
      description:
        "El monto es el campo principal del formulario o uno más entre varios.",
    },
    {
      name: "amount",
      type: "string",
      description: "Valor actual del campo.",
    },
    {
      name: "onAmountChange / onAmountCommit",
      type: "(value: string) => void",
      description:
        "Cambio mientras se escribe y confirmación de la calculadora.",
    },
    {
      name: "amountError",
      type: "string",
      description: "Error pegajoso bajo el campo.",
    },
  ],
}
