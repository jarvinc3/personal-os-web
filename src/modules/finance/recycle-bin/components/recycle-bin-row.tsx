"use client"

import type { LucideIcon } from "lucide-react"

import { buildRecycleBinOptions } from "@/src/modules/finance/recycle-bin/components/recycle-bin-options"
import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { EntityActionRow } from "@/src/modules/finance/shared/components/entity-action-row"
import {
  Item,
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
  const options = buildRecycleBinOptions({
    disabled: restoreDisabled,
    onRestore,
  })

  return (
    <EntityActionRow options={options}>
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
      </Item>
    </EntityActionRow>
  )
}
