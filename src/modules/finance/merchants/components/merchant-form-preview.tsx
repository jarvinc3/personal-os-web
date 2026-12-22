"use client"

import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import type {
  FinanceCategory,
  FinanceMerchantKind,
} from "@/src/modules/finance/shared/types/entities.types"
import { MerchantCard } from "@/src/modules/finance/merchants/components/merchant-card"

/** Vista previa viva del comercio u origen que se está escribiendo. */
export function MerchantFormPreview({
  name,
  kind,
  logoUrl,
  category,
  aliases,
}: {
  name: string
  kind: FinanceMerchantKind
  logoUrl: string | null | undefined
  category: FinanceCategory | null
  aliases: string[]
}) {
  const { config, formatLocale } = useFinanceEnabled()
  const placeholderName = kind === "ORIGIN" ? "Nuevo origen" : "Nuevo comercio"
  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  return (
    <div data-slot="merchant-form-preview">
      <MerchantCard
        merchant={{
          name: name.trim() || placeholderName,
          logoUrl: logoUrl ?? null,
          aliases,
        }}
        category={
          category
            ? {
                name: category.name,
                icon: category.icon,
                color: category.color,
              }
            : null
        }
        display={display}
        size="header"
      />
    </div>
  )
}
