"use client"

import { SlidersHorizontalIcon } from "lucide-react"

import type {
  GalleryVariantGroup,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"
import { VariantDemoGroup } from "@/src/modules/galleries/ui-gallery/component-doc/variant-demo-group"
import { SummarySection } from "@/src/shared/components/data-display/summary"

export function VariantsSection({
  variants,
  variantDemos,
}: {
  variants: readonly GalleryVariantGroup[]
  variantDemos: GalleryVariantGroupDemos
}) {
  return (
    <SummarySection title="Variantes y estados" icon={SlidersHorizontalIcon}>
      <div className="flex flex-col gap-4 p-2">
        {variants.map((variant) => {
          const demos = variantDemos[variant.name] ?? []
          return demos.length > 0 ? (
            <VariantDemoGroup
              key={variant.name}
              name={variant.name}
              demos={demos}
            />
          ) : null
        })}
        <div className="overflow-x-auto">
          <table className="w-full min-w-0 text-left text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th className="py-1 pr-3 font-medium">Propiedad</th>
                <th className="py-1 font-medium">Valores</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((variant) => (
                <tr key={variant.name} className="border-t border-border/60">
                  <td className="py-2 pr-3 align-top font-mono text-xs">
                    {variant.name}
                  </td>
                  <td className="py-2 align-top text-muted-foreground">
                    {variant.values}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SummarySection>
  )
}
