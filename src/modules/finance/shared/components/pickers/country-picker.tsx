"use client"

import { countryName } from "@/src/modules/finance/shared/lib/accounts/countries"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { ChevronDownIcon, GlobeIcon } from "lucide-react"

type CountryTriggerProps = {
  country: string
  onClick: () => void
  placeholder?: string
}

export function CountryTrigger({
  country,
  onClick,
  placeholder = "Elige país",
}: CountryTriggerProps) {
  const label = country.trim() ? countryName(country) : placeholder
  return (
    <Item
      render={<button type="button" onClick={onClick} />}
      className={cn("h-14 gap-3 bg-card px-3", PRESSABLE_CLASS)}
    >
      <ItemMedia className="text-muted-foreground">
        <GlobeIcon className="size-4" aria-hidden />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full">{label}</ItemTitle>
      </ItemContent>
      <ItemActions>
        <ChevronDownIcon
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
      </ItemActions>
    </Item>
  )
}
