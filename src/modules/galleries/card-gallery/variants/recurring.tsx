import { RecurringPatternCard } from "@/src/modules/finance/subscriptions"
import {
  galleryCategories,
  galleryRecurringPattern,
} from "@/src/modules/galleries/card-gallery/fixtures/finance"
import type { GalleryVariant } from "@/src/modules/galleries/card-gallery/variants/types"

/** Recurrente detectado y su archivo con la card de comercio (#286). */
export const recurringVariants: readonly GalleryVariant[] = [
  {
    id: "recurrente-confirmar",
    label: "Detectado",
    propLabel: "MerchantCard compact + footer",
    height: "≈ 110 px",
    render: ({ display }) => (
      <RecurringPatternCard
        pattern={galleryRecurringPattern}
        categories={galleryCategories}
        display={display}
      />
    ),
  },
  {
    id: "recurrente-archivo",
    label: "En el archivo",
    propLabel: "footer con el contexto",
    height: "≈ 110 px",
    render: ({ display }) => (
      <RecurringPatternCard
        pattern={galleryRecurringPattern}
        categories={galleryCategories}
        display={display}
      />
    ),
  },
]
