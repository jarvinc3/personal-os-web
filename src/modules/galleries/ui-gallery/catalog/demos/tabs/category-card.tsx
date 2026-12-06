import { CheckIcon, PlusIcon } from "lucide-react"

import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import {
  GALLERY_ACCENT,
  GALLERY_DISPLAY,
} from "@/src/modules/galleries/ui-gallery/fixtures/values"
import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const categoryCardDemos: readonly GalleryDemoItem[] = [
  {
    label: "Chip con importe, sin color y nombre largo",
    code: `
<div className="flex flex-wrap items-center gap-2">
  <CategoryCard
    name="Mercado"
    icon={null}
    color={"#0f766e"}
    isSystem={false}
    amount={formatFinanceMoney("1250.00", { currency: "DOP", showCents: true, compactNumbers: false, locale: "es-DO" })}
    variant="chip"
    onPress={simulatedTap}
  />
  <CategoryCard
    name="Sin color"
    icon={null}
    color={null}
    isSystem={false}
    variant="chip"
  />
  <div className="w-44 min-w-0">
    <CategoryCard
      name="Suscripciones y servicios digitales"
      icon={null}
      color="#7c3aed"
      isSystem={false}
      variant="chip"
    />
  </div>
</div>
`,
    node: (
      <div className="flex flex-wrap items-center gap-2">
        <CategoryCard
          name="Mercado"
          icon={null}
          color={GALLERY_ACCENT}
          isSystem={false}
          amount={formatFinanceMoney("1250.00", GALLERY_DISPLAY)}
          variant="chip"
          onPress={simulatedTap}
        />
        <CategoryCard
          name="Sin color"
          icon={null}
          color={null}
          isSystem={false}
          variant="chip"
        />
        <div className="w-44 min-w-0">
          <CategoryCard
            name="Suscripciones y servicios digitales"
            icon={null}
            color="#7c3aed"
            isSystem={false}
            variant="chip"
          />
        </div>
      </div>
    ),
  },
]

export const categoryCardVariantDemos: GalleryVariantGroupDemos = {
  variant: [
    {
      label: "default",
      node: (
        <CategoryCard
          name="Mercado"
          icon={null}
          color={GALLERY_ACCENT}
          isSystem={false}
          onPress={simulatedTap}
        />
      ),
    },
    {
      label: "pick",
      node: (
        <CategoryCard
          name="Nueva categoría"
          icon={null}
          isSystem={false}
          variant="pick"
          leading={<PlusIcon className="size-5" />}
          onPress={simulatedTap}
        />
      ),
    },
    {
      label: "chip",
      node: (
        <CategoryCard
          name="Mercado"
          icon={null}
          color={GALLERY_ACCENT}
          isSystem={false}
          amount={formatFinanceMoney("1250.00", GALLERY_DISPLAY)}
          variant="chip"
          onPress={simulatedTap}
        />
      ),
    },
    {
      label: "inline",
      node: (
        <CategoryCard
          name="Mercado"
          icon={null}
          color={GALLERY_ACCENT}
          isSystem={false}
          amount={formatFinanceMoney("1250.00", GALLERY_DISPLAY)}
          variant="inline"
        />
      ),
    },
  ],
  states: [
    {
      label: "normal",
      node: (
        <CategoryCard
          name="Mercado"
          icon={null}
          color={GALLERY_ACCENT}
          isSystem={false}
          onPress={simulatedTap}
        />
      ),
    },
    {
      label: "selected",
      node: (
        <CategoryCard
          name="Mercado"
          icon={null}
          color={GALLERY_ACCENT}
          isSystem={false}
          leading={<CheckIcon className="size-4 text-primary" aria-hidden />}
          onPress={simulatedTap}
        />
      ),
    },
    {
      label: "disabled",
      node: (
        <CategoryCard
          name="Mercado"
          icon={null}
          color={GALLERY_ACCENT}
          isSystem={false}
          disabled
          onPress={simulatedTap}
        />
      ),
    },
  ],
}
