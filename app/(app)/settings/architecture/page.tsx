import { ArchitectureScreen } from "@/src/modules/architecture/screens/architecture-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"
import { Suspense } from "react"

/** El gate y el rol se leen por petición: nunca se cachea la galería. */
export const dynamic = "force-dynamic"

export default function ArchitecturePage() {
  return (
    <Suspense fallback={<LoadingView />}>
      <ArchitectureScreen />
    </Suspense>
  )
}
