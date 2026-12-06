import { useState } from "react"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import {
  GALLERY_DATE,
  GALLERY_DATE_TIME,
} from "@/src/modules/galleries/ui-gallery/fixtures/values"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

function DateFieldDemo() {
  const [date, setDate] = useState(GALLERY_DATE)
  const [dateTime, setDateTime] = useState(GALLERY_DATE_TIME)

  return (
    <div className="flex w-full flex-col gap-3">
      <FinanceDateField label="Fecha" value={date} onChange={setDate} />
      <FinanceDateField
        label="Fecha y hora"
        value={dateTime}
        onChange={setDateTime}
        withTime
      />
      <FinanceDateField
        label="Fecha de corte"
        value={GALLERY_DATE}
        onChange={() => {}}
        error="Elige una fecha posterior"
      />
      <FinanceDateField
        label="Fecha fija"
        value={GALLERY_DATE}
        onChange={() => {}}
        disabled
      />
    </div>
  )
}

export const financeDateFieldDemos: readonly GalleryDemoItem[] = [
  {
    label: "Fecha, fecha y hora, error y deshabilitado",
    code: `
const [date, setDate] = useState("2026-10-23")
const [dateTime, setDateTime] = useState("2026-10-23T09:30")

<div className="flex w-full flex-col gap-3">
  <FinanceDateField label="Fecha" value={date} onChange={setDate} />
  <FinanceDateField
    label="Fecha y hora"
    value={dateTime}
    onChange={setDateTime}
    withTime
  />
  <FinanceDateField
    label="Fecha de corte"
    value="2026-10-23"
    onChange={() => {}}
    error="Elige una fecha posterior"
  />
  <FinanceDateField
    label="Fecha fija"
    value="2026-10-23"
    onChange={() => {}}
    disabled
  />
</div>
`,
    node: <DateFieldDemo />,
  },
]

export const financeDateFieldVariantDemos: GalleryVariantGroupDemos = {
  withTime: [
    {
      label: "false (fecha)",
      node: (
        <FinanceDateField
          label="Fecha"
          value={GALLERY_DATE}
          onChange={() => {}}
        />
      ),
    },
    {
      label: "true (fecha y hora)",
      node: (
        <FinanceDateField
          label="Fecha y hora"
          value={GALLERY_DATE_TIME}
          onChange={() => {}}
          withTime
        />
      ),
    },
  ],
  states: [
    {
      label: "normal",
      node: (
        <FinanceDateField
          label="Fecha"
          value={GALLERY_DATE}
          onChange={() => {}}
        />
      ),
    },
    {
      label: "invalid",
      node: (
        <FinanceDateField
          label="Fecha de corte"
          value={GALLERY_DATE}
          onChange={() => {}}
          error="Elige una fecha posterior"
        />
      ),
    },
    {
      label: "disabled",
      node: (
        <FinanceDateField
          label="Fecha fija"
          value={GALLERY_DATE}
          onChange={() => {}}
          disabled
        />
      ),
    },
    {
      label: "optional",
      node: (
        <FinanceDateField
          label="Fecha límite"
          value=""
          onChange={() => {}}
          optional
        />
      ),
    },
  ],
}
