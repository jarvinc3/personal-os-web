"use client"

import Link from "next/link"
import { DownloadIcon, TriangleAlertIcon } from "lucide-react"

import type { AgentActionPreview } from "@/src/modules/intelligence/lib/agent/agent-actions"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import {
  ALERT_SOFT_TONE_CLASS_NAME,
  Alert,
  AlertDescription,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { cn } from "@/src/shared/lib/utils"

type AgentActionPreviewBlockProps = {
  preview: AgentActionPreview
  /** El back respondió `PREVIEW_CHANGED`: nada se aplicó. */
  changed: boolean
  /** El borrado de los datos de IA ofrece exportarlos antes de confirmar. */
  offersExport: boolean
}

/**
 * El cuerpo de una propuesta con vista previa: el resumen, hasta diez ejemplos
 * y los avisos tal como los redactó el back, el botón de exportar cuando la
 * acción borra el conocimiento de IA y el aviso de que la vista previa cambió.
 * La web no reordena ni reescribe esos textos.
 */
export function AgentActionPreviewBlock({
  preview,
  changed,
  offersExport,
}: AgentActionPreviewBlockProps) {
  return (
    <>
      <p className="text-[13.5px] leading-relaxed break-words text-foreground">
        {preview.summary}
      </p>

      {preview.examples.length > 0 ? (
        <ItemGroup className="gap-0 divide-y divide-border/60">
          {preview.examples.map((example, index) => (
            <Item
              key={`${index}-${example.label}`}
              variant="plain"
              size="xs"
              className="px-0 py-1.5"
            >
              <ItemContent className="min-w-0 gap-0">
                <ItemTitle className="text-[12.5px] font-normal">
                  {example.label}
                </ItemTitle>
              </ItemContent>
              {example.detail ? (
                <ItemActions className="text-[12px] whitespace-nowrap text-muted-foreground">
                  {example.detail}
                </ItemActions>
              ) : null}
            </Item>
          ))}
        </ItemGroup>
      ) : null}

      {preview.warnings.length > 0 ? (
        <Alert className={cn(ALERT_SOFT_TONE_CLASS_NAME.warning, "px-3 py-2")}>
          <TriangleAlertIcon aria-hidden />
          <AlertDescription>
            <ul className="flex list-disc flex-col gap-1 pl-4 text-[12px] leading-relaxed">
              {preview.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}

      {offersExport ? (
        <Button
          variant="outline"
          size="sm"
          className="relative w-fit"
          nativeButton={false}
          render={<Link href={APP_ROUTES.app.intelligenceKnowledge} />}
        >
          <DownloadIcon />
          Exportar conocimiento
          <LinkPendingOverlay />
        </Button>
      ) : null}

      {changed ? (
        <Alert className={cn(ALERT_SOFT_TONE_CLASS_NAME.warning, "px-3 py-2")}>
          <TriangleAlertIcon aria-hidden />
          <AlertDescription className="text-[12px]">
            Cambió lo que afecta esta propuesta. Revísala de nuevo y confirma si
            sigue siendo lo que quieres.
          </AlertDescription>
        </Alert>
      ) : null}
    </>
  )
}
