"use client"

import { ProgressChart } from "@/src/shared/components/charts/progress-chart/progress-chart"
import type { PublicReceivableShareItem } from "@/src/modules/finance/receivables/lib/public-receivable-share"
import { publicShareItemProgress } from "@/src/modules/finance/receivables/lib/public-receivable-share"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { FINANCE_RECEIVABLE_STATUS_LABEL } from "@/src/modules/finance/shared/types/entities.types"
import { Badge } from "@/src/shared/components/ui/badge"
import {
  ACCENT_FALLBACK_COLOR,
  accentSurfaceGradient,
} from "@/src/shared/lib/format/accent-gradient"

type PublicShareHeroProps = {
  item: PublicReceivableShareItem
  display: FinanceMoneyDisplay
}

export function PublicShareHero({ item, display }: PublicShareHeroProps) {
  const money = { ...display, currency: item.currency }
  const progress = publicShareItemProgress(item)

  return (
    <div
      className="flex flex-col gap-3 rounded-2xl p-4 text-white"
      style={{ background: accentSurfaceGradient(ACCENT_FALLBACK_COLOR) }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-[11px] tracking-wide text-white/60 uppercase">
            Pendiente
          </span>
          <span className="block text-3xl font-bold tracking-tight tabular-nums">
            <Money value={item.pending} display={money} />
          </span>
        </div>
        <Badge
          variant="info"
          className="border-transparent bg-white/15 text-white"
        >
          {FINANCE_RECEIVABLE_STATUS_LABEL[item.status] ?? item.status}
        </Badge>
      </div>
      <ProgressChart
        items={[{ label: "Pagado", value: progress, color: "#ffffff" }]}
        max={100}
        showRows={false}
        totalBarHeight={8}
        trackColor="rgb(255 255 255 / 20%)"
        ariaLabel={`${Math.round(progress)}% pagado`}
      />
      <div className="flex flex-wrap justify-between gap-x-3 text-xs text-white/70">
        <span>{Math.round(progress)}% pagado</span>
        <span className="tabular-nums">
          Total <Money value={item.amount} display={money} />
        </span>
      </div>
    </div>
  )
}
