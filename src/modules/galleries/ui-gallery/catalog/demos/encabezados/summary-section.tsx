import { FileTextIcon, PlusIcon, TagsIcon } from "lucide-react"

import { GALLERY_ACCENT } from "@/src/modules/galleries/ui-gallery/fixtures/values"
import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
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

export const summarySectionDemos: readonly GalleryDemoItem[] = [
  {
    label: "Con subtítulo, acción y collapsible",
    code: `
<div className="flex w-full flex-col gap-3">
  <SummarySection
    title="Resumen del mes"
    subtitle="Actualizado hoy"
    icon={FileTextIcon}
    color={"#0f766e"}
    right={
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Agregar cuenta"
        onClick={() => simulatedTap("Agregar cuenta")}
      >
        <PlusIcon />
      </Button>
    }
  >
    <div className="p-3 pt-0">
      <p className="text-sm text-muted-foreground">
        12 movimientos este mes.
      </p>
    </div>
  </SummarySection>
  <SummarySection
    title="Etiquetas"
    subtitle="Seis activas"
    icon={TagsIcon}
    collapsible
    right={<Badge variant="secondary">6</Badge>}
  >
    <Item
      variant="plain"
    >
      <ItemMedia variant="icon">
        <TagsIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{"Fijas"}</ItemTitle>
      </ItemContent>
      <ItemActions>
        <span className="text-sm font-semibold tabular-nums">
          {"3"}
        </span>
      </ItemActions>
    </Item>
  </SummarySection>
</div>
`,
    node: (
      <div className="flex w-full flex-col gap-3">
        <SummarySection
          title="Resumen del mes"
          subtitle="Actualizado hoy"
          icon={FileTextIcon}
          color={GALLERY_ACCENT}
          right={
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Agregar cuenta"
              onClick={() => simulatedTap("Agregar cuenta")}
            >
              <PlusIcon />
            </Button>
          }
        >
          <div className="p-3 pt-0">
            <p className="text-sm text-muted-foreground">
              12 movimientos este mes.
            </p>
          </div>
        </SummarySection>
        <SummarySection
          title="Etiquetas"
          subtitle="Seis activas"
          icon={TagsIcon}
          collapsible
          right={<Badge variant="secondary">6</Badge>}
        >
          <Item variant="plain">
            <ItemMedia variant="icon">
              <TagsIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{"Fijas"}</ItemTitle>
            </ItemContent>
            <ItemActions>
              <span className="text-sm font-semibold tabular-nums">{"3"}</span>
            </ItemActions>
          </Item>
        </SummarySection>
      </div>
    ),
  },
]

export const summarySectionVariantDemos: GalleryVariantGroupDemos = {
  collapsible: [
    {
      label: "false",
      node: (
        <div className="w-full max-w-sm">
          <SummarySection
            title="Resumen del mes"
            subtitle="Actualizado hoy"
            icon={FileTextIcon}
          >
            <div className="p-3 pt-0">
              <p className="text-sm text-muted-foreground">
                12 movimientos este mes.
              </p>
            </div>
          </SummarySection>
        </div>
      ),
    },
    {
      label: "true con defaultOpen",
      node: (
        <div className="w-full max-w-sm">
          <SummarySection
            title="Etiquetas"
            subtitle="Seis activas"
            icon={TagsIcon}
            collapsible
            defaultOpen
            right={<Badge variant="secondary">6</Badge>}
          >
            <Item variant="plain">
              <ItemMedia variant="icon">
                <TagsIcon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{"Fijas"}</ItemTitle>
              </ItemContent>
              <ItemActions>
                <span className="text-sm font-semibold tabular-nums">
                  {"3"}
                </span>
              </ItemActions>
            </Item>
          </SummarySection>
        </div>
      ),
    },
  ],
  color: [
    {
      label: "acento del módulo en icono y fondo",
      node: (
        <div className="w-full max-w-sm">
          <SummarySection
            title="Resumen del mes"
            icon={FileTextIcon}
            color={GALLERY_ACCENT}
          >
            <div className="p-3 pt-0">
              <p className="text-sm text-muted-foreground">
                12 movimientos este mes.
              </p>
            </div>
          </SummarySection>
        </div>
      ),
    },
  ],
}
