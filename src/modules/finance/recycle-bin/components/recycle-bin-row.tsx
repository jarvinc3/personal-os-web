"use client"

import type { LucideIcon } from "lucide-react"

import { buildRecycleBinOptions } from "@/src/modules/finance/recycle-bin/components/recycle-bin-options"
import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { recordOptionsToRowActions } from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"

type RecycleBinRowProps = {
  name: string
  logoUrl: string | null
  /** Sin icono la tarjeta pinta el logo de la marca. */
  icon: LucideIcon | null
  description: string
  restoreDisabled: boolean
  onRestore: () => void
}

export function RecycleBinRow({
  name,
  logoUrl,
  icon: RecordIcon,
  description,
  restoreDisabled,
  onRestore,
}: RecycleBinRowProps) {
  const options = buildRecycleBinOptions({
    disabled: restoreDisabled,
    onRestore,
  })

  return (
    <RowActionSurface actions={recordOptionsToRowActions(options)}>
      <div className="flex w-full items-center gap-2.5 rounded-xl border border-border bg-card p-2.5 text-left">
        {RecordIcon ? (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <RecordIcon className="size-4" aria-hidden />
          </span>
        ) : (
          <BrandLogo name={name} logoUrl={logoUrl} size={32} />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{name}</span>
          <span className="block truncate text-[11px] text-muted-foreground">
            {description}
          </span>
        </span>
      </div>
    </RowActionSurface>
  )
}
