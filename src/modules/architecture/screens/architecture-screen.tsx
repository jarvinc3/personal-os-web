import { notFound, redirect } from "next/navigation"

import { ArchitectureGallery } from "@/src/modules/architecture/components/architecture-gallery"
import { ARCHITECTURE_DIAGRAMS } from "@/src/modules/architecture/constants/manifest"
import { requireArchitectureAccess } from "@/src/modules/architecture/lib/architecture-guard"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

/** Galería de diagramas: el cuerpo resuelve el gate antes de montar la lista. */
export function ArchitectureScreen() {
  return <ArchitectureScreenBody />
}

async function ArchitectureScreenBody() {
  const access = await requireArchitectureAccess()

  if (access === "unauthenticated") {
    redirect(APP_ROUTES.auth.login)
  }

  if (access === "not-found") {
    notFound()
  }

  return <ArchitectureGallery diagrams={ARCHITECTURE_DIAGRAMS} />
}
