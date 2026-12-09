import { CheckIcon, WalletIcon } from "lucide-react"

import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/src/shared/components/ai-elements/trace"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const traceDemos: readonly GalleryDemoItem[] = [
  {
    label: "Dos consultas en orden, con una fallida",
    code: `
<Trace>
  <TraceLine status="running">
    <TraceIcon><WalletIcon /></TraceIcon>
    <TraceTitle>Consultando presupuestos de diciembre…</TraceTitle>
  </TraceLine>
  <TraceLine>
    <TraceIcon><CheckIcon /></TraceIcon>
    <TraceTitle>Consulté tus cuentas</TraceTitle>
  </TraceLine>
  <TraceLine status="error">
    <TraceIcon><WalletIcon /></TraceIcon>
    <TraceTitle>No pude leer la tarjeta VISA</TraceTitle>
  </TraceLine>
</Trace>
`,
    node: (
      <Trace>
        <TraceLine status="running">
          <TraceIcon>
            <WalletIcon />
          </TraceIcon>
          <TraceTitle>Consultando presupuestos de diciembre…</TraceTitle>
        </TraceLine>
        <TraceLine>
          <TraceIcon>
            <CheckIcon />
          </TraceIcon>
          <TraceTitle>Consulté tus cuentas</TraceTitle>
        </TraceLine>
        <TraceLine status="error">
          <TraceIcon>
            <WalletIcon />
          </TraceIcon>
          <TraceTitle>No pude leer la tarjeta VISA</TraceTitle>
        </TraceLine>
      </Trace>
    ),
  },
  {
    label: "Tres consultas en un grupo abierto",
    code: `
<Trace>
  <TraceCollapsible defaultOpen>
    <TraceCollapsibleTrigger>
      <TraceTitle>Consulté 3 cosas</TraceTitle>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent>
      <Trace>
        <TraceLine>
          <TraceTitle>Consulté presupuestos de diciembre</TraceTitle>
        </TraceLine>
        <TraceLine>
          <TraceTitle>Consulté tus cuentas</TraceTitle>
        </TraceLine>
        <TraceLine>
          <TraceTitle>Consulté tus tarjetas</TraceTitle>
        </TraceLine>
      </Trace>
    </TraceCollapsibleContent>
  </TraceCollapsible>
</Trace>
`,
    node: (
      <Trace>
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>
            <TraceTitle>Consulté 3 cosas</TraceTitle>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <Trace>
              <TraceLine>
                <TraceTitle>Consulté presupuestos de diciembre</TraceTitle>
              </TraceLine>
              <TraceLine>
                <TraceTitle>Consulté tus cuentas</TraceTitle>
              </TraceLine>
              <TraceLine>
                <TraceTitle>Consulté tus tarjetas</TraceTitle>
              </TraceLine>
            </Trace>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    ),
  },
]

export const traceVariantDemos: GalleryVariantGroupDemos = {
  status: [
    {
      label: "pending",
      node: (
        <TraceLine status="pending">
          <TraceTitle>En espera de permiso</TraceTitle>
        </TraceLine>
      ),
    },
    {
      label: "running",
      node: (
        <TraceLine status="running">
          <TraceTitle>Consultando presupuestos…</TraceTitle>
        </TraceLine>
      ),
    },
    {
      label: "error",
      node: (
        <TraceLine status="error">
          <TraceTitle>No pude leer la tarjeta</TraceTitle>
        </TraceLine>
      ),
    },
  ],
  open: [
    {
      label: "cerrado",
      node: (
        <Trace>
          <TraceCollapsible>
            <TraceCollapsibleTrigger>
              <TraceTitle>Consulté 2 cosas</TraceTitle>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              <TraceLine>
                <TraceTitle>Consulté tus cuentas</TraceTitle>
              </TraceLine>
            </TraceCollapsibleContent>
          </TraceCollapsible>
        </Trace>
      ),
    },
    {
      label: "abierto",
      node: (
        <Trace>
          <TraceCollapsible defaultOpen>
            <TraceCollapsibleTrigger>
              <TraceTitle>Consulté 2 cosas</TraceTitle>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              <TraceLine>
                <TraceTitle>Consulté tus cuentas</TraceTitle>
              </TraceLine>
            </TraceCollapsibleContent>
          </TraceCollapsible>
        </Trace>
      ),
    },
  ],
}
