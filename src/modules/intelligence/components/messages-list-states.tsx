"use client"

import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { AlertCircle, Inbox, RefreshCw } from "lucide-react"

import type { MessagesListState } from "@/src/modules/intelligence/lib/messages-list-state"

type MessagesListStatesProps = {
  state: MessagesListState
  onRetry: () => void
}

/** Loading, failed and empty states of the messages list. */
export function MessagesListStates({
  state,
  onRetry,
}: MessagesListStatesProps) {
  if (state === "list" || state === "hidden") {
    return null
  }
  if (state === "loading") {
    return (
      <div className="flex flex-col gap-2 p-2" aria-label="Cargando mensajes">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    )
  }
  if (state === "error") {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <AlertCircle aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>No se pudieron cargar los mensajes</EmptyTitle>
          <EmptyDescription>
            Los mensajes ya cargados siguen disponibles.
          </EmptyDescription>
        </EmptyHeader>
        <Button type="button" onClick={onRetry}>
          <RefreshCw aria-hidden="true" /> Reintentar
        </Button>
      </Empty>
    )
  }
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Inbox aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>Aún no hay mensajes</EmptyTitle>
        <EmptyDescription>
          La sincronización agregará aquí el correo desde 2026.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
