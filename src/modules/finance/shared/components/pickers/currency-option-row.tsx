"use client"

import type { ReactNode } from "react"
import { CheckIcon } from "lucide-react"

import {
  CurrencyFlag,
  CurrencyTriggerLabel,
} from "@/src/modules/finance/shared/components/currency-flag"
import { currencyDisplayName } from "@/src/modules/finance/shared/lib/currency/currency-display-name"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

export function formatQuote(
  rate: string | null | undefined,
  currency: string,
  locale: string
): string {
  if (rate == null || rate === "") {
    return "—"
  }
  return formatFinanceMoney(Number(rate), {
    currency,
    showCents: true,
    compactNumbers: false,
    locale,
  })
}

type CurrencyOptionRowProps = {
  code: string
  selected: boolean
  showNames: boolean
  /** Texto de la derecha; `null` cuando la hoja no muestra equivalencias. */
  quoteLabel: ReactNode
  onChoose: (code: string) => void
}

export function CurrencyOptionRow({
  code,
  selected,
  showNames,
  quoteLabel,
  onChoose,
}: CurrencyOptionRowProps) {
  return (
    <Item
      render={<button type="button" onClick={() => onChoose(code)} />}
      className={cn(
        "bg-card px-4 py-3",
        PRESSABLE_CLASS,
        selected && "border-primary"
      )}
    >
      {showNames ? (
        <>
          <ItemMedia>
            <CurrencyFlag code={code} />
          </ItemMedia>
          <ItemContent className="min-w-0">
            <ItemTitle className="w-full">{code}</ItemTitle>
            <ItemDescription className="text-xs">
              {currencyDisplayName(code)}
            </ItemDescription>
          </ItemContent>
        </>
      ) : (
        <ItemContent className="min-w-0">
          <ItemTitle className="w-full">
            <CurrencyTriggerLabel code={code} />
          </ItemTitle>
        </ItemContent>
      )}
      {quoteLabel !== null || selected ? (
        <ItemActions className="gap-2">
          {quoteLabel !== null ? (
            <span className="text-sm text-muted-foreground tabular-nums">
              {quoteLabel}
            </span>
          ) : null}
          {selected ? <CheckIcon className="size-4" aria-hidden /> : null}
        </ItemActions>
      ) : null}
    </Item>
  )
}
