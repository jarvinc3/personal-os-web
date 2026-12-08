"use client"

import { SearchIcon, SlidersHorizontalIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import { Input } from "@/src/shared/components/ui/input"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

type InstrumentMovementsToolbarProps = {
  search: string
  onSearchChange: (value: string) => void
  filtersActive: boolean
  onOpenFilters: () => void
}

export function InstrumentMovementsToolbar({
  search,
  onSearchChange,
  filtersActive,
  onOpenFilters,
}: InstrumentMovementsToolbarProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="relative min-w-0 flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Buscar movimiento o comerciante"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          autoComplete="off"
          className="pr-3 pl-8"
        />
      </div>
      <Button
        type="button"
        variant={filtersActive ? "default" : "outline"}
        className={cn("h-10 shrink-0 rounded-full px-3", PRESSABLE_CLASS)}
        onClick={onOpenFilters}
      >
        <SlidersHorizontalIcon />
        Filtros
      </Button>
    </div>
  )
}
