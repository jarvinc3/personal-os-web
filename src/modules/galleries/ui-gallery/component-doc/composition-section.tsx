"use client"

import { BlocksIcon } from "lucide-react"

import type { GalleryAnatomyNode } from "@/src/modules/galleries/ui-gallery/catalog/types"
import {
  anatomyTree,
  hasAnatomyChildren,
} from "@/src/modules/galleries/lib/anatomy"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Badge } from "@/src/shared/components/ui/badge"

type CompositionSectionProps = {
  subcomponents: readonly string[]
  anatomy: readonly GalleryAnatomyNode[]
}

export function CompositionSection({
  subcomponents,
  anatomy,
}: CompositionSectionProps) {
  const hasNestedComposition = hasAnatomyChildren(anatomy)

  return (
    <SummarySection title="Composición" icon={BlocksIcon}>
      <div className="flex flex-col gap-2 p-2">
        {subcomponents.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {subcomponents.map((name) => (
              <Badge key={name} variant="outline" className="font-mono">
                {name}
              </Badge>
            ))}
          </div>
        ) : null}
        {hasNestedComposition ? (
          <pre className="w-full min-w-0 overflow-x-auto rounded-md bg-muted p-3 font-mono text-[0.7rem] leading-relaxed text-muted-foreground">
            {anatomyTree(anatomy)}
          </pre>
        ) : (
          <p className="text-sm text-muted-foreground">
            No tiene una composición anidada.
          </p>
        )}
      </div>
    </SummarySection>
  )
}
