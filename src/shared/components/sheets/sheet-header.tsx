"use client"

import { Button } from "@/src/shared/components/ui/button"
import {
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/src/shared/components/ui/drawer"
import { cn } from "@/src/shared/lib/utils"
import { XIcon } from "lucide-react"
import type { ReactNode, Ref } from "react"

type SheetHeaderProps = {
  title: string
  description?: ReactNode
  pending?: boolean
  /** Acciones del borde derecho: ayuda, un botón propio de la hoja. */
  actions?: ReactNode
  /** Acción del borde izquierdo; el título deja lugar para ella. */
  startAction?: ReactNode
  /** Cierra la hoja con la X a la derecha de las acciones. */
  onClose?: () => void
  /** Nombre accesible de la X; por defecto «Cerrar». */
  closeLabel?: string
  titleRef?: Ref<HTMLHeadingElement>
  titleTabIndex?: -1
}

/**
 * Cabecera de una hoja de producto. No envuelve el Drawer: cada pantalla
 * compone `Drawer`, `DrawerContent` y su pie; esto solo repite el título, la
 * descripción y el espacio de acciones.
 */
export function SheetHeader({
  title,
  description,
  pending = false,
  actions,
  startAction,
  onClose,
  closeLabel = "Cerrar",
  titleRef,
  titleTabIndex,
}: SheetHeaderProps) {
  const showStartAction = Boolean(startAction) && !pending
  const showActions = !pending && Boolean(actions)
  const showClose = !pending && Boolean(onClose)
  const hasTrailingButtons = showActions || showClose

  return (
    <DrawerHeader className="relative pb-4">
      <div className="flex min-w-0 flex-col items-center md:flex-row md:items-start md:gap-2">
        <div
          className={sheetHeaderContentClassName({
            hasTrailingButtons,
            showStartAction,
            showClose,
          })}
        >
          <DrawerTitle
            ref={titleRef}
            tabIndex={titleTabIndex}
            className="break-words"
          >
            {pending ? "Cargando" : title}
          </DrawerTitle>
          <DrawerDescription
            className={cn(
              "leading-tight break-words text-muted-foreground",
              !pending && description ? "" : "hidden"
            )}
          >
            {description}
          </DrawerDescription>
        </div>
        {showActions ? <SheetHeaderActionsSlot actions={actions} /> : null}
        {showClose && onClose ? (
          <SheetHeaderCloseButton
            showStartAction={showStartAction}
            closeLabel={closeLabel}
            onClose={onClose}
          />
        ) : null}
      </div>
      {showStartAction ? (
        <div className="absolute top-3 left-3 md:top-1/2 md:-translate-y-1/2">
          {startAction}
        </div>
      ) : null}
    </DrawerHeader>
  )
}

function sheetHeaderContentClassName({
  hasTrailingButtons,
  showStartAction,
  showClose,
}: {
  hasTrailingButtons: boolean
  showStartAction: boolean
  showClose: boolean
}): string {
  return cn(
    "flex min-w-0 flex-1 flex-col gap-0.5 text-center md:text-left",
    hasTrailingButtons ? "px-20 md:px-0" : "px-0",
    showStartAction && (showClose ? "pl-24 md:px-20" : "pl-14 md:px-20")
  )
}

function SheetHeaderActionsSlot({ actions }: { actions: ReactNode }) {
  return (
    <div className="absolute top-3 right-3 flex items-center gap-1 md:static md:shrink-0">
      {actions}
    </div>
  )
}

function SheetHeaderCloseButton({
  showStartAction,
  closeLabel,
  onClose,
}: {
  showStartAction: boolean
  closeLabel: string
  onClose: () => void
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn(
        "absolute top-3 text-muted-foreground md:static md:order-last md:shrink-0",
        showStartAction ? "left-14" : "left-3"
      )}
      aria-label={closeLabel}
      onClick={onClose}
    >
      <XIcon aria-hidden="true" />
    </Button>
  )
}
