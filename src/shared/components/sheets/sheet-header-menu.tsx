"use client"

import type { LucideIcon } from "lucide-react"
import { MoreVerticalIcon } from "lucide-react"
import Link from "next/link"

import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { Button } from "@/src/shared/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/shared/components/ui/dropdown-menu"
import { Spinner } from "@/src/shared/components/ui/spinner"

type SheetHeaderMenuActionBase = {
  readonly id: string
  readonly label: string
  readonly icon: LucideIcon
  readonly disabled?: boolean
  readonly busy?: boolean
  readonly destructive?: boolean
}

export type SheetHeaderMenuAction =
  | (SheetHeaderMenuActionBase & { readonly href: string })
  | (SheetHeaderMenuActionBase & { readonly onSelect: () => void })

type SheetHeaderMenuProps = {
  actions: readonly SheetHeaderMenuAction[]
  /** Nombre accesible del botón de tres puntos. */
  label?: string
  /** Ajusta la capa del menú cuando la hoja vive en una capa superior. */
  layerClassName?: string
}

function SheetHeaderMenuItem({ action }: { action: SheetHeaderMenuAction }) {
  const Icon = action.icon
  const disabled = action.disabled || action.busy
  const content = (
    <>
      {action.busy ? (
        <Spinner className="size-4" />
      ) : (
        <Icon aria-hidden="true" />
      )}
      {action.label}
      {"href" in action ? <LinkPendingOverlay /> : null}
    </>
  )

  if ("href" in action) {
    return (
      <DropdownMenuItem
        disabled={disabled}
        variant={action.destructive ? "destructive" : "default"}
        render={<Link href={action.href} className="relative" />}
      >
        {content}
      </DropdownMenuItem>
    )
  }

  return (
    <DropdownMenuItem
      disabled={disabled}
      variant={action.destructive ? "destructive" : "default"}
      onClick={action.onSelect}
    >
      {content}
    </DropdownMenuItem>
  )
}

/** Menú de tres puntos del encabezado de una hoja. */
export function SheetHeaderMenu({
  actions,
  label = "Opciones de la hoja",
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
            type="button"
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
        className="min-w-56"
      >
        <DropdownMenuGroup className="space-y-1">
          {actions.map((action) => (
            <SheetHeaderMenuItem key={action.id} action={action} />
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
