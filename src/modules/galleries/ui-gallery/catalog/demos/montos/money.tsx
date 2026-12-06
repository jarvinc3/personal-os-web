import { Money } from "@/src/modules/finance/shared/components/money"
import {
  GALLERY_AMOUNTS,
  GALLERY_DISPLAY,
} from "@/src/modules/galleries/ui-gallery/fixtures/values"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const moneyDemos: readonly GalleryDemoItem[] = [
  {
    label: "Ingreso, gasto, cero y sin tono",
    code: `
<dl className="flex w-full flex-col gap-1 text-sm">
  <div className="flex items-center justify-between gap-3">
    <dt className="text-muted-foreground">Ingreso</dt>
    <dd>
      <Money
        value={"12500.00"}
        display={{ currency: "DOP", showCents: true, compactNumbers: false, locale: "es-DO" }}
        showSign
        tone="auto"
      />
    </dd>
  </div>
  <div className="flex items-center justify-between gap-3">
    <dt className="text-muted-foreground">Gasto</dt>
    <dd>
      <Money
        value={"-1850.00"}
        display={{ currency: "DOP", showCents: true, compactNumbers: false, locale: "es-DO" }}
        showSign
        tone="auto"
      />
    </dd>
  </div>
  <div className="flex items-center justify-between gap-3">
    <dt className="text-muted-foreground">Cero</dt>
    <dd>
      <Money
        value={"0.00"}
        display={{ currency: "DOP", showCents: true, compactNumbers: false, locale: "es-DO" }}
        showSign
        tone="auto"
      />
    </dd>
  </div>
  <div className="flex items-center justify-between gap-3">
    <dt className="text-muted-foreground">Sin tono</dt>
    <dd>
      <Money value={"1250000.00"} display={{ currency: "DOP", showCents: true, compactNumbers: false, locale: "es-DO" }} />
    </dd>
  </div>
</dl>
`,
    node: (
      <dl className="flex w-full flex-col gap-1 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Ingreso</dt>
          <dd>
            <Money
              value={GALLERY_AMOUNTS.income}
              display={GALLERY_DISPLAY}
              showSign
              tone="auto"
            />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Gasto</dt>
          <dd>
            <Money
              value={GALLERY_AMOUNTS.expense}
              display={GALLERY_DISPLAY}
              showSign
              tone="auto"
            />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Cero</dt>
          <dd>
            <Money
              value={GALLERY_AMOUNTS.zero}
              display={GALLERY_DISPLAY}
              showSign
              tone="auto"
            />
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Sin tono</dt>
          <dd>
            <Money value={GALLERY_AMOUNTS.large} display={GALLERY_DISPLAY} />
          </dd>
        </div>
      </dl>
    ),
  },
]

export const moneyVariantDemos: GalleryVariantGroupDemos = {
  tone: [
    {
      label: "auto",
      node: (
        <Money
          value={GALLERY_AMOUNTS.expense}
          display={GALLERY_DISPLAY}
          tone="auto"
        />
      ),
    },
    {
      label: "none",
      node: (
        <Money
          value={GALLERY_AMOUNTS.expense}
          display={GALLERY_DISPLAY}
          tone="none"
        />
      ),
    },
  ],
  showSign: [
    {
      label: "true",
      node: (
        <Money
          value={GALLERY_AMOUNTS.expense}
          display={GALLERY_DISPLAY}
          showSign
        />
      ),
    },
    {
      label: "false",
      node: <Money value={GALLERY_AMOUNTS.expense} display={GALLERY_DISPLAY} />,
    },
  ],
  sign: [
    {
      label: "overrides the sign of the amount",
      node: (
        <Money
          value={GALLERY_AMOUNTS.income}
          display={GALLERY_DISPLAY}
          sign="−"
          showSign
          tone="auto"
        />
      ),
    },
  ],
}
