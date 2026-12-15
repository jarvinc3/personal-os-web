"use client"

import type { LucideIcon } from "lucide-react"
import { MoreVerticalIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/shared/components/ui/dropdown-menu"

export type SheetHeaderMenuAction = {
  id: string
  label: string
  icon: LucideIcon
  onSelect: () => void
  destructive?: boolean
  disabled?: boolean
}

type SheetHeaderMenuProps = {
  /** Nombre accesible del botón de tres puntos. */
  label: string
  actions: readonly SheetHeaderMenuAction[]
  /** Ajusta la capa del menú cuando la hoja vive en una capa superior. */
  layerClassName?: string
}

/** Menú de tres puntos del encabezado de una hoja. */
export function SheetHeaderMenu({
  label,
  actions,
  layerClassName,
}: SheetHeaderMenuProps) {
  if (actions.length === 0) {
    return null
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="size-9 rounded-full"
            aria-label={label}
          />
        }
      >
        <MoreVerticalIcon aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        layerClassName={layerClassName}
        className="min-w-44"
      >
        <DropdownMenuGroup className="space-y-1">
          {actions.map((action) => {
            const Icon = action.icon
            return (
              <DropdownMenuItem
                key={action.id}
                disabled={action.disabled}
                variant={action.destructive ? "destructive" : "default"}
                onClick={action.onSelect}
              >
                <Icon aria-hidden="true" />
                {action.label}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
