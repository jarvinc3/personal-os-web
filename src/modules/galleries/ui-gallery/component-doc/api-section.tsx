"use client"

import { BracesIcon } from "lucide-react"

import type { GalleryProp } from "@/src/modules/galleries/ui-gallery/catalog/types"
import { SummarySection } from "@/src/shared/components/data-display/summary"

export function ApiSection({
  props,
  importPath,
}: {
  props: readonly GalleryProp[]
  importPath: string
}) {
  return (
    <SummarySection title="API" icon={BracesIcon}>
      <div className="flex flex-col gap-3 p-2">
        <div className="overflow-x-auto">
          <table className="w-full min-w-0 text-left text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th className="py-1 pr-3 font-medium">Prop</th>
                <th className="py-1 pr-3 font-medium">Tipo</th>
                <th className="py-1 font-medium">Descripción</th>
              </tr>
            </thead>
            <tbody>
              {props.map((prop) => (
                <tr key={prop.name} className="border-t border-border/60">
                  <td className="py-2 pr-3 align-top font-mono text-xs">
                    {prop.name}
                  </td>
                  <td className="py-2 pr-3 align-top font-mono text-xs text-muted-foreground">
                    {prop.type}
                  </td>
                  <td className="py-2 align-top text-muted-foreground">
                    {prop.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xs font-medium text-muted-foreground">
            Importación
          </p>
          <code className="block w-full overflow-x-auto rounded-md bg-muted px-2 py-1 font-mono text-[0.7rem] whitespace-nowrap text-muted-foreground">
            {importPath}
          </code>
        </div>
      </div>
    </SummarySection>
  )
}
