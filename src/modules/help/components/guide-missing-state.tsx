import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { BookOpenIcon } from "lucide-react"
import Link from "next/link"

/** Guía pedida que no existe: aviso y salida a la lista, con pending de enlace. */
export function GuideMissingState() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <BookOpenIcon />
        </EmptyMedia>
        <EmptyTitle>Esta guía no existe</EmptyTitle>
        <EmptyDescription>
          Puede que haya cambiado de nombre o que el enlace esté incompleto.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button render={<Link href={APP_ROUTES.app.helpGuides} />}>
          <BookOpenIcon className="size-4 shrink-0" />
          Ver todas las guías
          <LinkPendingOverlay spinnerClassName="size-3" />
        </Button>
      </EmptyContent>
    </Empty>
  )
}
