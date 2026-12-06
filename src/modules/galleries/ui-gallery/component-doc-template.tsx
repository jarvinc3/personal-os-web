"use client"

import type { GalleryComponentDoc } from "@/src/modules/galleries/ui-gallery/catalog/types"
import { ApiSection } from "@/src/modules/galleries/ui-gallery/component-doc/api-section"
import { CompositionSection } from "@/src/modules/galleries/ui-gallery/component-doc/composition-section"
import { DescriptionSection } from "@/src/modules/galleries/ui-gallery/component-doc/description-section"
import { PreviewSection } from "@/src/modules/galleries/ui-gallery/component-doc/preview-section"
import { UsageSection } from "@/src/modules/galleries/ui-gallery/component-doc/usage-section"
import { VariantsSection } from "@/src/modules/galleries/ui-gallery/component-doc/variants-section"
import { splitSnippet } from "@/src/modules/galleries/lib/snippet"

/**
 * Orden de shadcn: vista previa y su código exacto, descripción, uso copiable
 * en dos bloques, composición en árbol, variantes y estados, y API.
 */
export function ComponentDocTemplate({ doc }: { doc: GalleryComponentDoc }) {
  const { importCode, usageCode } = splitSnippet(doc.snippet)

  return (
    <div className="flex flex-col gap-4">
      <PreviewSection demos={doc.demos} />
      <DescriptionSection
        description={doc.description}
        whenToUse={doc.whenToUse}
        whenNotToUse={doc.whenNotToUse}
      />
      <UsageSection importCode={importCode} usageCode={usageCode} />
      <CompositionSection
        subcomponents={doc.subcomponents}
        anatomy={doc.anatomy}
      />
      <VariantsSection
        variants={doc.variants}
        variantDemos={doc.variantDemos}
      />
      <ApiSection props={doc.props} importPath={doc.importPath} />
    </div>
  )
}
