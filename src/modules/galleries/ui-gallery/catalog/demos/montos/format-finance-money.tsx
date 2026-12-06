import {
  formatFinanceMoney,
  FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import {
  GALLERY_AMOUNTS,
  GALLERY_COMPACT_DISPLAY,
  GALLERY_DISPLAY,
  GALLERY_NO_CENTS_DISPLAY,
} from "@/src/modules/galleries/ui-gallery/fixtures/values"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

type FormattedAmount = {
  key: string
  label: string
  amount: string
  display: FinanceMoneyDisplay
}

const FORMATTED_AMOUNTS: FormattedAmount[] = [
  {
    key: "con-centavos",
    label: "Con centavos",
    amount: GALLERY_AMOUNTS.income,
    display: GALLERY_DISPLAY,
  },
  {
    key: "sin-centavos",
    label: "Sin centavos",
    amount: GALLERY_AMOUNTS.large,
    display: GALLERY_NO_CENTS_DISPLAY,
  },
  {
    key: "compacto",
    label: "Compacto",
    amount: GALLERY_AMOUNTS.large,
    display: GALLERY_COMPACT_DISPLAY,
  },
  {
    key: "negativo",
    label: "Negativo",
    amount: GALLERY_AMOUNTS.expense,
    display: GALLERY_DISPLAY,
  },
  {
    key: "cero",
    label: "Cero",
    amount: GALLERY_AMOUNTS.zero,
    display: GALLERY_DISPLAY,
  },
]

const OTHER_CURRENCY_DISPLAY: FinanceMoneyDisplay = {
  ...GALLERY_DISPLAY,
  currency: "USD",
}

const ENGLISH_DISPLAY: FinanceMoneyDisplay = {
  ...GALLERY_DISPLAY,
  locale: "en-US",
}

export const formatFinanceMoneyDemos: readonly GalleryDemoItem[] = [
  {
    label: "Con centavos, sin centavos, compacto, negativo y cero",
    code: `
<dl className="flex w-full flex-col gap-1 text-sm">
  {FORMATTED_AMOUNTS.map((row) => (
    <div
      key={row.key}
      className="flex items-center justify-between gap-3"
    >
      <dt className="text-muted-foreground">{row.label}</dt>
      <dd className="tabular-nums">
        {formatFinanceMoney(row.amount, row.display)}
      </dd>
    </div>
  ))}
</dl>
`,
    node: (
      <dl className="flex w-full flex-col gap-1 text-sm">
        {FORMATTED_AMOUNTS.map((row) => (
          <div
            key={row.key}
            className="flex items-center justify-between gap-3"
          >
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="tabular-nums">
              {formatFinanceMoney(row.amount, row.display)}
            </dd>
          </div>
        ))}
      </dl>
    ),
  },
]

export const formatFinanceMoneyVariantDemos: GalleryVariantGroupDemos = {
  display: [
    {
      label: "currency",
      node: (
        <span className="tabular-nums">
          {formatFinanceMoney(GALLERY_AMOUNTS.income, OTHER_CURRENCY_DISPLAY)}
        </span>
      ),
    },
    {
      label: "showCents",
      node: (
        <span className="tabular-nums">
          {formatFinanceMoney(GALLERY_AMOUNTS.large, GALLERY_NO_CENTS_DISPLAY)}
        </span>
      ),
    },
    {
      label: "compactNumbers",
      node: (
        <span className="tabular-nums">
          {formatFinanceMoney(GALLERY_AMOUNTS.large, GALLERY_COMPACT_DISPLAY)}
        </span>
      ),
    },
    {
      label: "locale",
      node: (
        <span className="tabular-nums">
          {formatFinanceMoney(GALLERY_AMOUNTS.income, ENGLISH_DISPLAY)}
        </span>
      ),
    },
  ],
}
