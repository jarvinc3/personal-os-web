import { notFound } from "next/navigation"
import { Suspense } from "react"

import { ChartTypeGalleryScreen } from "@/src/modules/galleries/chart-gallery/screens/chart-type-gallery-screen"
import { isChartGalleryTypeId } from "@/src/modules/galleries/chart-gallery/catalog/ids"
import { LoadingView } from "@/src/shared/components/feedback/loading-view"

type ChartTypeGalleryPageProps = {
  params: Promise<{ type: string }>
}

/** Variantes de un tipo de gráfica. */
export default async function ChartTypeGalleryPage({
  params,
}: ChartTypeGalleryPageProps) {
  const { type } = await params
  if (!isChartGalleryTypeId(type)) {
    notFound()
  }

  return (
    <Suspense fallback={<LoadingView />}>
      <ChartTypeGalleryScreen typeId={type} />
    </Suspense>
  )
}
