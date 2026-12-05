"use client"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { ChevronDownIcon } from "lucide-react"

type InstitutionTriggerProps = {
  institution: FinanceInstitution | null
  onClick: () => void
  placeholder?: string
  disabled?: boolean
}

export function InstitutionTrigger({
  institution,
  onClick,
  placeholder = "Elige institución",
  disabled = false,
}: InstitutionTriggerProps) {
  return (
    <Item
      render={<button type="button" disabled={disabled} onClick={onClick} />}
      className={cn(
        "h-14 gap-3 bg-card px-3 disabled:opacity-50",
        PRESSABLE_CLASS
      )}
    >
      <ItemMedia>
        <BrandLogo
          name={institution?.name ?? placeholder}
          logoUrl={institution?.logoUrl}
          size={28}
        />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full">
          {institution?.name ?? placeholder}
        </ItemTitle>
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
