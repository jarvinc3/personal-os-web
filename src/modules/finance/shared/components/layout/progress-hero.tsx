import { Badge, badgeVariants } from "@/src/shared/components/ui/badge"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import type { VariantProps } from "class-variance-authority"
import type { ReactNode } from "react"

type BadgeVariant = VariantProps<typeof badgeVariants>["variant"]

/** One measured row: a total, or one currency when the hero never converts. */
export type FinanceProgressRow = {
  key: string
  progress: number
  startCaption: ReactNode
  endCaption: ReactNode
}

type SingleProgressBar = {
  progress: number
  startCaption: ReactNode
  endCaption: ReactNode
  progressRows?: never
}

type MultipleProgressBars = {
  progressRows: readonly FinanceProgressRow[]
  progress?: never
  startCaption?: never
  endCaption?: never
}

type DetailHeaderProps = {
  media: ReactNode
  title: string
  badge?: { label: string; variant?: BadgeVariant }
  subtitle?: ReactNode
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
}: DetailHeaderProps) {
  return (
    <Item variant="plain" className="flex-nowrap items-start gap-3 p-0">
      <ItemMedia className="translate-y-0">{media}</ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full min-w-0">
          <h1 className="min-w-0 flex-1 truncate text-2xl font-bold tracking-tight">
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
          <ItemDescription className="text-white/70">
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
          />

          <p className="mt-8 text-[11px] tracking-wide text-white/60 uppercase">
            {metricLabel}
          </p>
          <p className="text-3xl font-bold tracking-tight tabular-nums">
            {metricValue}
          </p>

          {rows.map((row, index) => (
            <div key={row.key} className={index === 0 ? "mt-4" : "mt-3"}>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${clampPct(row.progress)}%` }}
                />
              </div>
              <div className="mt-2 flex flex-wrap justify-between gap-x-3 text-xs text-white/70">
                <span>{row.startCaption}</span>
                <span>{row.endCaption}</span>
              </div>
            </div>
          ))}

          {footnote ? (
            <p className="mt-3 text-sm text-white/80">{footnote}</p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
