import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { AlertCircle, Layers3, RotateCcw, Unplug } from "lucide-react"

export function ReviewGroupsDisconnected() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Unplug aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>Conecta Gmail para revisar</EmptyTitle>
        <EmptyDescription>
          Los grupos aparecen cuando hay correos importados de una cuenta
          conectada.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function ReviewGroupsLoading() {
  return (
    <div className="flex flex-col gap-2 p-2" aria-label="Cargando grupos">
      <span className="text-xs text-muted-foreground">Cargando grupos…</span>
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
    </div>
  )
}

export function ReviewGroupsError({ onRetry }: { onRetry: () => void }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <AlertCircle aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No se pudieron cargar los grupos</EmptyTitle>
        <EmptyDescription>Tu correo ya importado se conserva.</EmptyDescription>
      </EmptyHeader>
      <Button type="button" onClick={onRetry}>
        <RotateCcw data-icon="inline-start" /> Reintentar
      </Button>
    </Empty>
  )
}

export function ReviewGroupsEmpty() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Layers3 aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No hay grupos pendientes</EmptyTitle>
        <EmptyDescription>
          Los correos nuevos aparecerán aquí agrupados por remitente y
          plantilla.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
