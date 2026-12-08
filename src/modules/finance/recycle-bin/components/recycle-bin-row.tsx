"use client"

import { RotateCcwIcon, type LucideIcon } from "lucide-react"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { Button } from "@/src/shared/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"

type RecycleBinRowProps = {
  name: string
  logoUrl: string | null
  /** Sin icono la fila pinta el logo de la marca. */
  icon: LucideIcon | null
  description: string
  isLast: boolean
  restoreDisabled: boolean
  onRestore: () => void
}

export function RecycleBinRow({
  name,
  logoUrl,
  icon: RecordIcon,
  description,
  isLast,
  restoreDisabled,
  onRestore,
}: RecycleBinRowProps) {
  return (
    <Item
      variant="plain"
      className={cn("px-3", !isLast && "border-b border-border/60")}
    >
      {RecordIcon ? (
        <ItemMedia variant="icon">
          <RecordIcon />
        </ItemMedia>
      ) : (
        <ItemMedia className="h-10 w-max min-w-10 rounded-full px-1">
          <BrandLogo name={name} logoUrl={logoUrl} size={36} />
        </ItemMedia>
      )}
      <ItemContent>
        <ItemTitle>{name}</ItemTitle>
        <ItemDescription className="truncate text-xs">
          {description}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={restoreDisabled}
          onClick={onRestore}
        >
          <RotateCcwIcon className="size-4 shrink-0" />
          Restaurar
        </Button>
      </ItemActions>
    </Item>
  )
}
