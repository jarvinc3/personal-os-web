import { Suspense } from "react"

import { ChartGalleryScreen } from "@/src/modules/galleries/chart-gallery/screens/chart-gallery-screen"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"

/** Galería de gráficas del set propio. */
export default function ChartGalleryPage() {
  return (
    <Suspense fallback={<LoadingView />}>
      <ChartGalleryScreen />
    </Suspense>
  )
}
