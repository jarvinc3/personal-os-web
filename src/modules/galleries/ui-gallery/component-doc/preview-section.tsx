"use client"

import { EyeIcon } from "lucide-react"

import type { GalleryDemoItem } from "@/src/modules/galleries/ui-gallery/catalog/types"
import { CodeSample } from "@/src/modules/galleries/ui-gallery/component-doc/code-sample"
import { PreviewFrame } from "@/src/modules/galleries/ui-gallery/component-doc/preview-frame"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"

export function PreviewSection({
  demos,
}: {
  demos: readonly GalleryDemoItem[]
}) {
  return (
    <SummarySection title="Vista previa" icon={EyeIcon}>
      <Tabs defaultValue="preview" className="gap-3 p-2">
        <TabsList>
          <TabsTrigger value="preview">Vista previa</TabsTrigger>
          <TabsTrigger value="code">Código</TabsTrigger>
        </TabsList>
        <TabsContent value="preview">
          <div className="flex flex-col gap-4">
            {demos.map((demo) => (
              <PreviewFrame key={demo.label} label={demo.label}>
                {demo.node}
              </PreviewFrame>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="code">
          <div className="flex flex-col gap-3">
            {demos.map((demo) => (
              <CodeSample
                key={demo.label}
                code={demo.code}
                title={demo.label}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </SummarySection>
  )
}
