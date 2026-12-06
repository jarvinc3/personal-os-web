import { ChevronDownIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/src/shared/components/ui/collapsible"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

function CollapsibleSample({ defaultOpen }: { defaultOpen?: boolean }) {
  return (
    <Collapsible defaultOpen={defaultOpen} className="w-full max-w-sm">
      <CollapsibleTrigger
        render={<Button variant="outline" className="w-full justify-between" />}
      >
        Detalle del cálculo
        <ChevronDownIcon />
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-2">
        <p className="text-sm text-muted-foreground">
          El saldo inicial más los ingresos menos los gastos del mes.
        </p>
      </CollapsibleContent>
    </Collapsible>
  )
}

export const collapsibleDemos: readonly GalleryDemoItem[] = [
  {
    label: "Cerrado y abierto",
    code: `
<Collapsible className="w-full">
  <CollapsibleTrigger
    render={
      <Button variant="outline" className="w-full justify-between" />
    }
  >
    Detalle del cálculo
    <ChevronDownIcon />
  </CollapsibleTrigger>
  <CollapsibleContent className="pt-2">
    <p className="text-sm text-muted-foreground">
      El saldo inicial más los ingresos menos los gastos del mes.
    </p>
  </CollapsibleContent>
</Collapsible>
`,
    node: (
      <Collapsible className="w-full">
        <CollapsibleTrigger
          render={
            <Button variant="outline" className="w-full justify-between" />
          }
        >
          Detalle del cálculo
          <ChevronDownIcon />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2">
          <p className="text-sm text-muted-foreground">
            El saldo inicial más los ingresos menos los gastos del mes.
          </p>
        </CollapsibleContent>
      </Collapsible>
    ),
  },
]

export const collapsibleVariantDemos: GalleryVariantGroupDemos = {
  defaultOpen: [
    { label: "false", node: <CollapsibleSample /> },
    { label: "true", node: <CollapsibleSample defaultOpen /> },
  ],
  states: [
    { label: "open", node: <CollapsibleSample defaultOpen /> },
    { label: "closed", node: <CollapsibleSample /> },
    {
      label: "disabled",
      node: (
        <Collapsible disabled className="w-full max-w-sm">
          <CollapsibleTrigger
            render={
              <Button
                variant="outline"
                className="w-full justify-between"
                disabled
              />
            }
          >
            Detalle del cálculo
            <ChevronDownIcon />
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">
            <p className="text-sm text-muted-foreground">
              El saldo inicial más los ingresos menos los gastos del mes.
            </p>
          </CollapsibleContent>
        </Collapsible>
      ),
    },
  ],
}
