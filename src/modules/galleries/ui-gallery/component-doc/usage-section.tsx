"use client"

import { CodeIcon } from "lucide-react"

import { CodeSample } from "@/src/modules/galleries/ui-gallery/component-doc/code-sample"
import { SummarySection } from "@/src/shared/components/data-display/summary"

export function UsageSection({
  importCode,
  usageCode,
}: {
  importCode: string
  usageCode: string
}) {
  return (
    <SummarySection title="Uso" icon={CodeIcon}>
      <div className="flex flex-col gap-3 p-2">
        {importCode.length > 0 ? (
          <CodeSample code={importCode} title="importación" />
        ) : null}
        <CodeSample code={usageCode} title="uso" />
      </div>
    </SummarySection>
  )
}
