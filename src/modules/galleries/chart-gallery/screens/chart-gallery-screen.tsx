"use client"

import Link from "next/link"

import {
  CHART_GALLERY_ENTRIES,
  CHART_GALLERY_TYPES,
} from "@/src/modules/galleries/chart-gallery/catalog"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { ChartPieIcon, ChevronRightIcon } from "lucide-react"

/** Index of the chart gallery at /settings/appearance/charts. */
export function ChartGalleryScreen() {
  const handleBack = useBackTo(APP_ROUTES.app.settingsAppearance)
  const totalVariants = CHART_GALLERY_ENTRIES.reduce(
    (sum, entry) => sum + entry.variants.length,
    0
  )

  usePageHeader(
    {
      variant: "secondary",
      title: "Galería de gráficas",
      subtitle: `${totalVariants} variantes`,
      onBack: handleBack,
    },
    [totalVariants, handleBack]
  )

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-16 md:px-6">
      <p className="text-sm text-muted-foreground">
        Gráficas reales con datos de ejemplo. Cada tipo abre sus variantes con
        reproducción y cambio de datos. Los datos de ejemplo conservan la paleta
        de la galería original; sin color propio, cada serie usa los tokens del
        tema. Los cambios de diseño se hacen en el componente real.
      </p>
      <SummarySection title="Tipos" icon={ChartPieIcon}>
        {CHART_GALLERY_TYPES.map((type) => {
          const entry = CHART_GALLERY_ENTRIES.find(
            (candidate) => candidate.type.id === type.id
          )
          const Icon = type.icon
          return (
            <Item
              key={type.id}
              variant="default"
              render={
                <Link href={APP_ROUTES.app.settingsAppearanceChart(type.id)} />
              }
            >
              <ItemMedia variant="icon">
                <Icon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{type.name}</ItemTitle>
                <ItemDescription className="truncate text-xs">
                  {type.description}
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <span className="flex flex-col items-end">
                  <span className="font-semibold tabular-nums">
                    {entry?.variants.length ?? 0}
                  </span>
                  <span className="text-[10px] font-normal text-muted-foreground">
                    variantes
                  </span>
                </span>
                <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
                <LinkPendingOverlay />
              </ItemActions>
            </Item>
          )
        })}
      </SummarySection>
    </div>
  )
}
