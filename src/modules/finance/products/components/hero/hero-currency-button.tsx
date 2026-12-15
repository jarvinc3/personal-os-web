"use client"

import { ChevronDownIcon } from "lucide-react"

import { CurrencyFlag } from "@/src/modules/finance/shared/components/currency-flag"
import { Button } from "@/src/shared/components/ui/button"

type HeroCurrencyButtonProps = {
  currency: string
  open: boolean
  onOpen: () => void
}

/** Opens the currency sheet from the net-worth title. */
export function HeroCurrencyButton({
  currency,
  open,
  onOpen,
}: HeroCurrencyButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="xs"
      className="rounded-full pr-2 pl-1.5"
      aria-label={`Cambiar la moneda del patrimonio; ahora ${currency}`}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={onOpen}
    >
      <CurrencyFlag className="size-3" code={currency} />
      {currency}
      <ChevronDownIcon className="size-3.5 text-muted-foreground" aria-hidden />
    </Button>
  )
}
