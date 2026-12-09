"use client"

import type * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { BookIcon, ChevronDownIcon, type LucideIcon } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/src/shared/components/ui/collapsible"
import { cn } from "@/src/shared/lib/utils"

/** Texto del disparador: una fuente o varias, en singular y en plural. */
function sourcesCountLabel(count: number): string {
  return count === 1 ? "1 fuente" : `${count} fuentes`
}

/**
 * Grupo de fuentes de una respuesta: un encabezado plegable opcional y la lista
 * de enlaces. Sin disparador queda siempre a la vista, como una sola fila.
 */
function Sources({
  className,
  ...props
}: React.ComponentProps<typeof Collapsible>) {
  return (
    <Collapsible
      data-slot="sources"
      className={cn("flex w-full min-w-0 flex-col", className)}
      {...props}
    />
  )
}

function SourcesTrigger({
  count,
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsibleTrigger> & { count: number }) {
  return (
    <CollapsibleTrigger
      data-slot="sources-trigger"
      className={cn(
        "group/sources-trigger flex w-fit max-w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg text-left text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30",
        className
      )}
      {...props}
    >
      <BookIcon aria-hidden="true" className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 font-medium">
        {children ?? sourcesCountLabel(count)}
      </span>
      <ChevronDownIcon
        aria-hidden="true"
        className="size-4 shrink-0 transition-transform group-data-[panel-open]/sources-trigger:rotate-180 motion-reduce:transition-none"
      />
    </CollapsibleTrigger>
  )
}

function SourcesContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsibleContent>) {
  return (
    <CollapsibleContent
      data-slot="sources-content"
      className="h-(--collapsible-panel-height) min-w-0 overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div
        data-slot="sources-content-inner"
        className={cn("flex min-w-0 flex-col gap-1.5 pt-2", className)}
      >
        {children}
      </div>
    </CollapsibleContent>
  )
}

/**
 * Una fuente de la respuesta. El fondo y el color ya vienen del tema; el enlace
 * toma el foco con el anillo compartido. Acepta `render` para navegar por la
 * ruta de la app con `next/link`.
 */
function Source({
  title,
  description,
  overlay,
  icon: Icon = BookIcon,
  className,
  children,
  render,
  ...props
}: useRender.ComponentProps<"a"> & {
  title: string
  description?: string
  /** Se pinta dentro del enlace, encima del contenido: el pending al navegar. */
  overlay?: React.ReactNode
  icon?: LucideIcon
}) {
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn(
          "relative flex w-full min-w-0 items-center gap-2 rounded-lg text-left text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30",
          className
        ),
        children: children ?? (
          <>
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-3.5"
            >
              <Icon />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium text-foreground">
                {title}
              </span>
              {description ? (
                <span className="truncate">{description}</span>
              ) : null}
            </span>
            {overlay}
          </>
        ),
      },
      props
    ),
    render,
    state: {
      slot: "source",
    },
  })
}

export { Sources, SourcesTrigger, SourcesContent, Source }
