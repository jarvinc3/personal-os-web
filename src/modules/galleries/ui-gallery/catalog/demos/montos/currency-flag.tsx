import { CurrencyFlag } from "@/src/modules/finance/shared/components/currency-flag"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const currencyFlagDemos: readonly GalleryDemoItem[] = [
  {
    label: "DOP, USD, EUR y MXN",
    code: `
<div className="flex flex-wrap items-center gap-3">
  {["DOP", "USD", "EUR", "MXN"].map((code) => (
    <span key={code} className="flex items-center gap-1.5 text-sm">
      <CurrencyFlag code={code} />
      {code}
    </span>
  ))}
</div>
`,
    node: (
      <div className="flex flex-wrap items-center gap-3">
        {["DOP", "USD", "EUR", "MXN"].map((code) => (
          <span key={code} className="flex items-center gap-1.5 text-sm">
            <CurrencyFlag code={code} />
            {code}
          </span>
        ))}
      </div>
    ),
  },
]

export const currencyFlagVariantDemos: GalleryVariantGroupDemos = {
  code: [
    {
      label: "DOP",
      node: (
        <span className="flex items-center gap-1.5 text-sm">
          <CurrencyFlag code="DOP" />
          DOP
        </span>
      ),
    },
    {
      label: "USD",
      node: (
        <span className="flex items-center gap-1.5 text-sm">
          <CurrencyFlag code="USD" />
          USD
        </span>
      ),
    },
    {
      label: "EUR",
      node: (
        <span className="flex items-center gap-1.5 text-sm">
          <CurrencyFlag code="EUR" />
          EUR
        </span>
      ),
    },
  ],
}
