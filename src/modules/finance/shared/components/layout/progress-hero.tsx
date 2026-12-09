import { Badge, badgeVariants } from "@/src/shared/components/ui/badge"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { needsWhiteTextShadow } from "@/src/shared/appearance"
import { cn } from "@/src/shared/lib/utils"
import type { VariantProps } from "class-variance-authority"
import type { ReactNode } from "react"

type BadgeVariant = VariantProps<typeof badgeVariants>["variant"]

/** One measured row: a total, or one currency when the hero never converts. */
export type FinanceProgressRow = {
  key: string
  progress: number
  /** Qué mide la barra; es su nombre accesible. */
  label: string
  startCaption: ReactNode
  endCaption: ReactNode
}

type SingleProgressBar = {
  progress: number
  /** Qué mide la barra; es su nombre accesible. */
  progressLabel: string
  startCaption: ReactNode
  endCaption: ReactNode
  progressRows?: never
}

type MultipleProgressBars = {
  progressRows: readonly FinanceProgressRow[]
  progress?: never
  progressLabel?: never
  startCaption?: never
  endCaption?: never
}

/** Texto y barras sobre el acento del hero: blanco en tonos oscuros, negro en los claros. */
const HERO_SURFACE_CLASS = {
  dark: {
    strong: "text-white",
    label: "text-white/60",
    muted: "text-white/70",
    note: "text-white/80",
    track: "bg-white/20",
    fill: "bg-white",
  },
  light: {
    strong: "text-black",
    label: "text-black",
    muted: "text-black",
    note: "text-black",
    track: "bg-black/15",
    fill: "bg-black",
  },
}

type DetailHeaderProps = {
  media: ReactNode
  title: string
  badge?: { label: string; variant?: BadgeVariant }
  subtitle?: ReactNode
  /** El acento de fondo es claro y el texto blanco no llega a AA. */
  onLightSurface?: boolean
}

/**
 * Encabezado de un detalle: media, título, insignia y subtítulo. Es el mismo
 * en una cuenta, una institución y cualquier hero que lo necesite.
 */
export function DetailHeader({
  media,
  title,
  badge,
  subtitle,
  onLightSurface = false,
}: DetailHeaderProps) {
  const surfaceClass = HERO_SURFACE_CLASS[onLightSurface ? "light" : "dark"]

  return (
    <Item variant="plain" className="flex-nowrap items-start gap-3 p-0">
      <ItemMedia className="translate-y-0">{media}</ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full min-w-0">
          <h1
            className={cn(
              "min-w-0 flex-1 truncate text-2xl font-bold tracking-tight",
              surfaceClass.strong
            )}
          >
            {title}
          </h1>
          {badge ? (
            <Badge
              variant={badge.variant}
              className="shrink-0 border-white/40 bg-white/95 text-foreground shadow-sm"
            >
              {badge.label}
            </Badge>
          ) : null}
        </ItemTitle>
        {subtitle ? (
          <ItemDescription className={surfaceClass.muted}>
            {subtitle}
          </ItemDescription>
        ) : null}
      </ItemContent>
    </Item>
  )
}

type FinanceProgressHeroProps = {
  accent: string
  media: ReactNode
  title: string
  badge?: { label: string; variant?: BadgeVariant }
  subtitle?: ReactNode
  metricLabel: ReactNode
  metricValue: string
  footnote?: ReactNode
  decoration?: ReactNode
} & (SingleProgressBar | MultipleProgressBars)

function clampPct(value: number): number {
  return Math.min(100, Math.max(0, value))
}

/** Spreads only the multiple bars; both props are `never` on the other shape. */
function resolveProgressRows(
  props: FinanceProgressHeroProps
): readonly FinanceProgressRow[] {
  if (props.progressRows) {
    return props.progressRows
  }
  return [
    {
      key: "progress",
      progress: props.progress,
      label: props.progressLabel,
      startCaption: props.startCaption,
      endCaption: props.endCaption,
    },
  ]
}

export function FinanceProgressHero(props: FinanceProgressHeroProps) {
  const {
    accent,
    media,
    title,
    badge,
    subtitle,
    metricLabel,
    metricValue,
    footnote,
    decoration,
  } = props
  const rows = resolveProgressRows(props)
  // Sobre un acento claro el blanco pierde el contraste AA y el texto pasa a negro.
  const onLightSurface = needsWhiteTextShadow(accent)
  const surfaceClass = HERO_SURFACE_CLASS[onLightSurface ? "light" : "dark"]

  return (
    <div className="-mx-4 -mt-4 overflow-hidden md:-mx-6">
      <div
        className="relative overflow-hidden rounded-b-3xl p-4 text-white md:p-6"
        style={{ background: accent }}
      >
        {decoration}
        <div className="relative z-10">
          <DetailHeader
            media={media}
            title={title}
            badge={badge}
            subtitle={subtitle}
            onLightSurface={onLightSurface}
          />

          <p
            className={cn(
              "mt-8 text-[11px] tracking-wide uppercase",
              surfaceClass.label
            )}
          >
            {metricLabel}
          </p>
          <p
            className={cn(
              "text-3xl font-bold tracking-tight tabular-nums",
              surfaceClass.strong
            )}
          >
            {metricValue}
          </p>

          {rows.map((row, index) => (
            <div key={row.key} className={index === 0 ? "mt-4" : "mt-3"}>
              <div
                role="progressbar"
                aria-label={row.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(clampPct(row.progress))}
                className={cn(
                  "h-2 w-full overflow-hidden rounded-full",
                  surfaceClass.track
                )}
              >
                <div
                  className={cn("h-full rounded-full", surfaceClass.fill)}
                  style={{ width: `${clampPct(row.progress)}%` }}
                />
              </div>
              <div
                className={cn(
                  "mt-2 flex flex-wrap justify-between gap-x-3 text-xs",
                  surfaceClass.muted
                )}
              >
                <span>{row.startCaption}</span>
                <span>{row.endCaption}</span>
              </div>
            </div>
          ))}

          {footnote ? (
            <p className={cn("mt-3 text-sm", surfaceClass.note)}>{footnote}</p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
