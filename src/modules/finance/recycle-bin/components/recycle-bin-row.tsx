"use client"

import { RotateCcwIcon, type LucideIcon } from "lucide-react"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { Button } from "@/src/shared/components/ui/button"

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
  return (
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
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="shrink-0"
        disabled={restoreDisabled}
        onClick={onRestore}
      >
        <RotateCcwIcon className="size-4 shrink-0" />
        Restaurar
      </Button>
    </div>
  )
}
