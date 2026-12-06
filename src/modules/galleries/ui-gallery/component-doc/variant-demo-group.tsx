"use client"

import type { GalleryVariantDemo } from "@/src/modules/galleries/ui-gallery/catalog/types"

export function VariantDemoGroup({
  name,
  demos,
}: {
  name: string
  demos: readonly GalleryVariantDemo[]
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="font-mono text-xs font-medium">{name}</p>
      <div className="flex flex-col divide-y divide-border/60 rounded-xl border border-border/70">
        {demos.map((demo) => (
          <div key={demo.label} className="flex min-w-0 flex-col gap-1.5 p-2">
            <p className="text-xs text-muted-foreground">{demo.label}</p>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              {demo.node}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
