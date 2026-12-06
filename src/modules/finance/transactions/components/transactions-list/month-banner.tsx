"use client"

import Image from "next/image"

import type { TimelineMonth } from "@/src/modules/finance/shared/lib/ledger/group-transactions-timeline"

/** Banner del mes con su nombre y, si no hay filas, el aviso. */
export function MonthBanner({
  month,
  headingId,
  isActive,
  hasRows,
}: {
  month: TimelineMonth
  headingId: string
  isActive: boolean
  hasRows: boolean
}) {
  return (
    <div className="relative h-24 overflow-hidden">
      <Image
        src={month.bannerSrc}
        alt=""
        fill
        sizes="(max-width: 640px) 100vw, 20rem"
        className="object-cover"
        priority={isActive}
      />
      <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1">
        <h2
          id={headingId}
          className="rounded-full bg-black/55 px-4 py-1 text-sm font-medium text-white shadow-sm"
        >
          {month.label}
        </h2>
        {hasRows ? null : (
          <p className="rounded-full bg-black/40 px-3 py-0.5 text-[11px] text-white/80">
            Sin movimientos
          </p>
        )}
      </div>
    </div>
  )
}
