"use client"

import { ChartDemoCard } from "@/src/modules/galleries/chart-gallery/components/chart-demo-card"
import { chartGalleryEntry } from "@/src/modules/galleries/chart-gallery/catalog"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"

/** Every variant of one chart type. */
export function ChartTypeGalleryScreen({ typeId }: { typeId: string }) {
  const entry = chartGalleryEntry(typeId)
  const title = entry?.type.name ?? "Gráfica"
  const variants = entry?.variants ?? []
  const handleBack = useBackTo(APP_ROUTES.app.settingsAppearanceCharts)

  usePageHeader(
    {
      variant: "secondary",
      title,
      subtitle: `${variants.length} variantes`,
      onBack: handleBack,
    },
    [title, variants.length, handleBack]
  )

  if (!entry) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-16 md:px-6">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Esta gráfica no existe en la galería</EmptyTitle>
          </EmptyHeader>
        </Empty>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-16 md:px-6">
      <p className="text-sm text-muted-foreground">{entry.type.description}</p>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        {entry.variants.map((variant) => (
          <ChartDemoCard key={variant.id} variant={variant} />
        ))}
      </div>
    </div>
  )
}
