"use client"

import { Button } from "@/src/shared/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  COLLAPSIBLE_CHEVRON_MOTION_CLASS,
} from "@/src/shared/components/ui/collapsible"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { CheckIcon, ChevronDownIcon, type LucideIcon } from "lucide-react"
import { useState, type ReactNode } from "react"

type WheelFieldProps = {
  label?: string
  /** Texto de la fila cerrada. */
  valueLabel: string
  icon: LucideIcon
  error?: string
  disabled?: boolean
  /** Abre el panel al montar cuando todavía no hay un valor. */
  defaultOpen?: boolean
  /** Control que comparte la fila del disparador. El panel sigue a ancho completo. */
  aside?: ReactNode
  /**
   * En móvil el aside se apila debajo del disparador (y debajo del panel si
   * está abierto); desde sm comparten fila.
   */
  stackAsideOnMobile?: boolean
  /**
   * Pie del panel. Si no se pasa, queda el botón Listo a la derecha.
   * `close` cierra el panel.
   */
  footer?: (close: () => void) => ReactNode
  children: ReactNode
}

type WheelFieldLayout = {
  containerClassName: string
  triggerClassName: string
  asideClassName: string
  contentClassName: string
}

function wheelFieldLayout(stackAsideOnMobile: boolean): WheelFieldLayout {
  if (stackAsideOnMobile) {
    return {
      containerClassName:
        "flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center",
      triggerClassName: "order-1 w-full sm:w-auto sm:flex-1",
      asideClassName: "order-3 w-full sm:order-2 sm:w-auto sm:shrink-0",
      contentClassName: "order-2 w-full sm:order-3 sm:basis-full sm:pt-1",
    }
  }
  return {
    containerClassName: "flex w-full flex-wrap items-center gap-x-2",
    triggerClassName: "flex-1",
    asideClassName: "w-auto shrink-0",
    contentClassName: "w-full basis-full pt-3",
  }
}

/**
 * Fila que abre una rueda a ancho completo y la cierra con Listo.
 * Es la única presentación de una rueda en una pantalla.
 */
export function WheelField({
  label,
  valueLabel,
  icon: Icon,
  error,
  disabled = false,
  defaultOpen = false,
  aside,
  stackAsideOnMobile = false,
  footer,
  children,
}: WheelFieldProps) {
  const [open, setOpen] = useState(defaultOpen)
  const layout = wheelFieldLayout(stackAsideOnMobile)

  function close() {
    setOpen(false)
  }

  return (
    <Field
      data-invalid={error ? true : undefined}
      data-disabled={disabled ? true : undefined}
      className="gap-1"
    >
      {label ? (
        <FieldLabel className="text-sm text-muted-foreground">
          {label}
        </FieldLabel>
      ) : null}
      <Collapsible
        className="w-full"
        open={open}
        onOpenChange={setOpen}
        disabled={disabled}
      >
        <div className={layout.containerClassName}>
          <CollapsibleTrigger
            disabled={disabled}
            className={cn(
              "flex h-11 min-w-0 items-center gap-3 rounded-xl border border-border bg-card px-3 text-left",
              layout.triggerClassName,
              PRESSABLE_CLASS,
              disabled && "opacity-50"
            )}
          >
            <Icon
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden
            />
            <span className="min-w-0 flex-1 text-sm font-medium">
              {valueLabel}
            </span>
            <ChevronDownIcon
              className={cn(
                "size-4 shrink-0 text-muted-foreground",
                COLLAPSIBLE_CHEVRON_MOTION_CLASS,
                open && "rotate-180"
              )}
              aria-hidden
            />
          </CollapsibleTrigger>
          {aside ? <div className={layout.asideClassName}>{aside}</div> : null}
          <CollapsibleContent className={layout.contentClassName}>
            {children}
            {footer ? (
              footer(close)
            ) : (
              <div className="mt-3 flex w-full items-center">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className={cn("ml-auto", PRESSABLE_CLASS)}
                  disabled={disabled}
                  onClick={close}
                >
                  <CheckIcon className="size-4 shrink-0" />
                  Listo
                </Button>
              </div>
            )}
          </CollapsibleContent>
        </div>
      </Collapsible>
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}
