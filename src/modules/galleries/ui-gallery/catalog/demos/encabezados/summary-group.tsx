import { TagsIcon } from "lucide-react"

import { SummaryGroup } from "@/src/shared/components/data-display/summary"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const summaryGroupDemos: readonly GalleryDemoItem[] = [
  {
    label: "Concepto entre líneas y descripción",
    code: `
<SummaryGroup
  title="Saldo inicial"
  description="Antes de los movimientos de este mes"
>
  <Item
    variant="plain"
  >
    <ItemMedia variant="icon">
      <TagsIcon />
    </ItemMedia>
    <ItemContent>
      <ItemTitle>{"Movimientos del mes"}</ItemTitle>
    </ItemContent>
    <ItemActions>
      <span className="text-sm font-semibold tabular-nums">
        {"DOP $8,000.00"}
      </span>
    </ItemActions>
  </Item>
</SummaryGroup>
`,
    node: (
      <SummaryGroup
        title="Saldo inicial"
        description="Antes de los movimientos de este mes"
      >
        <Item variant="plain">
          <ItemMedia variant="icon">
            <TagsIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{"Movimientos del mes"}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <span className="text-sm font-semibold tabular-nums">
              {"DOP $8,000.00"}
            </span>
          </ItemActions>
        </Item>
      </SummaryGroup>
    ),
  },
]

export const summaryGroupVariantDemos: GalleryVariantGroupDemos = {
  description: [
    {
      label: "opcional",
      node: (
        <div className="w-full max-w-sm">
          <SummaryGroup title="Saldo inicial">
            <Item variant="plain">
              <ItemMedia variant="icon">
                <TagsIcon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{"Movimientos del mes"}</ItemTitle>
              </ItemContent>
              <ItemActions>
                <span className="text-sm font-semibold tabular-nums">
                  {"DOP $8,000.00"}
                </span>
              </ItemActions>
            </Item>
          </SummaryGroup>
        </div>
      ),
    },
    {
      label: "debajo del título",
      node: (
        <div className="w-full max-w-sm">
          <SummaryGroup
            title="Saldo inicial"
            description="Antes de los movimientos de este mes"
          >
            <Item variant="plain">
              <ItemMedia variant="icon">
                <TagsIcon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{"Movimientos del mes"}</ItemTitle>
              </ItemContent>
              <ItemActions>
                <span className="text-sm font-semibold tabular-nums">
                  {"DOP $8,000.00"}
                </span>
              </ItemActions>
            </Item>
          </SummaryGroup>
        </div>
      ),
    },
  ],
}
