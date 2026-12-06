import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const tabsDemos: readonly GalleryDemoItem[] = [
  {
    label: "Indicador deslizante y variante line",
    code: `
<div className="flex w-full flex-col gap-4">
  <Tabs defaultValue="gastos" className="w-full">
    <TabsList className="w-full">
      <TabsTrigger value="gastos">Gastos</TabsTrigger>
      <TabsTrigger value="ingresos">Ingresos</TabsTrigger>
    </TabsList>
    <TabsContent value="gastos" className="pt-1">
      <p className="text-sm text-muted-foreground">
        Panel de gastos del mes.
      </p>
    </TabsContent>
    <TabsContent value="ingresos" className="pt-1">
      <p className="text-sm text-muted-foreground">
        Panel de ingresos del mes.
      </p>
    </TabsContent>
  </Tabs>
  <Tabs defaultValue="uno">
    <TabsList variant="line">
      <TabsTrigger value="uno">Uno</TabsTrigger>
      <TabsTrigger value="dos">Dos</TabsTrigger>
      <TabsTrigger value="tres">Tres</TabsTrigger>
    </TabsList>
  </Tabs>
</div>
`,
    node: (
      <div className="flex w-full flex-col gap-4">
        <Tabs defaultValue="gastos" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="gastos">Gastos</TabsTrigger>
            <TabsTrigger value="ingresos">Ingresos</TabsTrigger>
          </TabsList>
          <TabsContent value="gastos" className="pt-1">
            <p className="text-sm text-muted-foreground">
              Panel de gastos del mes.
            </p>
          </TabsContent>
          <TabsContent value="ingresos" className="pt-1">
            <p className="text-sm text-muted-foreground">
              Panel de ingresos del mes.
            </p>
          </TabsContent>
        </Tabs>
        <Tabs defaultValue="uno">
          <TabsList variant="line">
            <TabsTrigger value="uno">Uno</TabsTrigger>
            <TabsTrigger value="dos">Dos</TabsTrigger>
            <TabsTrigger value="tres">Tres</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    ),
  },
]

export const tabsVariantDemos: GalleryVariantGroupDemos = {
  "variant (TabsList)": [
    {
      label: "default",
      node: (
        <Tabs defaultValue="gastos">
          <TabsList>
            <TabsTrigger value="gastos">Gastos</TabsTrigger>
            <TabsTrigger value="ingresos">Ingresos</TabsTrigger>
          </TabsList>
        </Tabs>
      ),
    },
    {
      label: "line",
      node: (
        <Tabs defaultValue="gastos">
          <TabsList variant="line">
            <TabsTrigger value="gastos">Gastos</TabsTrigger>
            <TabsTrigger value="ingresos">Ingresos</TabsTrigger>
          </TabsList>
        </Tabs>
      ),
    },
  ],
  orientation: [
    {
      label: "horizontal",
      node: (
        <Tabs defaultValue="gastos">
          <TabsList>
            <TabsTrigger value="gastos">Gastos</TabsTrigger>
            <TabsTrigger value="ingresos">Ingresos</TabsTrigger>
          </TabsList>
        </Tabs>
      ),
    },
    {
      label: "vertical",
      node: (
        <Tabs orientation="vertical" defaultValue="gastos">
          <TabsList>
            <TabsTrigger value="gastos">Gastos</TabsTrigger>
            <TabsTrigger value="ingresos">Ingresos</TabsTrigger>
          </TabsList>
        </Tabs>
      ),
    },
  ],
  states: [
    {
      label: "active",
      node: (
        <Tabs defaultValue="gastos">
          <TabsList>
            <TabsTrigger value="gastos">Gastos</TabsTrigger>
            <TabsTrigger value="ingresos">Ingresos</TabsTrigger>
          </TabsList>
        </Tabs>
      ),
    },
    {
      label: "inactive",
      node: (
        <Tabs value="">
          <TabsList>
            <TabsTrigger value="gastos">Gastos</TabsTrigger>
            <TabsTrigger value="ingresos">Ingresos</TabsTrigger>
          </TabsList>
        </Tabs>
      ),
    },
    {
      label: "disabled",
      node: (
        <Tabs defaultValue="gastos">
          <TabsList>
            <TabsTrigger value="gastos">Gastos</TabsTrigger>
            <TabsTrigger value="ingresos" disabled>
              Ingresos
            </TabsTrigger>
          </TabsList>
        </Tabs>
      ),
    },
  ],
}
