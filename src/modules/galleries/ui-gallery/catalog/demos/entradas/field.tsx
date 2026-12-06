import { BellIcon } from "lucide-react"

import { Checkbox } from "@/src/shared/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldMedia,
} from "@/src/shared/components/ui/field"
import { Input } from "@/src/shared/components/ui/input"
import { Switch } from "@/src/shared/components/ui/switch"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

const GALLERY_ACCENT = "#0f766e"

export const fieldDemos: readonly GalleryDemoItem[] = [
  {
    label: "Vertical, con error y horizontal",
    code: `
<div className="flex w-full max-w-sm flex-col gap-4">
  <Field className="gap-1">
    <FieldLabel>Nombre</FieldLabel>
    <Input placeholder="Mercado Central" />
    <FieldDescription>Se guarda tal como lo escribes.</FieldDescription>
  </Field>
  <Field className="gap-1" data-invalid>
    <FieldLabel>Nombre</FieldLabel>
    <Input defaultValue="" placeholder="Comercio" aria-invalid />
    <FieldError>Escribe el nombre del comercio</FieldError>
  </Field>
  <Field orientation="horizontal">
    <Checkbox defaultChecked aria-label="Recordar" />
    <FieldLabel>Recordar este destino</FieldLabel>
  </Field>
</div>
`,
    node: (
      <div className="flex w-full max-w-sm flex-col gap-4">
        <Field className="gap-1">
          <FieldLabel>Nombre</FieldLabel>
          <Input placeholder="Mercado Central" />
          <FieldDescription>Se guarda tal como lo escribes.</FieldDescription>
        </Field>
        <Field className="gap-1" data-invalid>
          <FieldLabel>Nombre</FieldLabel>
          <Input defaultValue="" placeholder="Comercio" aria-invalid />
          <FieldError>Escribe el nombre del comercio</FieldError>
        </Field>
        <Field orientation="horizontal">
          <Checkbox defaultChecked aria-label="Recordar" />
          <FieldLabel>Recordar este destino</FieldLabel>
        </Field>
      </div>
    ),
  },
]

export const fieldVariantDemos: GalleryVariantGroupDemos = {
  orientation: [
    {
      label: "vertical",
      node: (
        <Field orientation="vertical" className="w-full max-w-sm gap-1">
          <FieldLabel htmlFor="variant-field-vertical">Nombre</FieldLabel>
          <Input id="variant-field-vertical" placeholder="Mercado Central" />
        </Field>
      ),
    },
    {
      label: "horizontal",
      node: (
        <Field orientation="horizontal" className="w-full max-w-sm">
          <Checkbox defaultChecked aria-label="Recordar" />
          <FieldLabel>Recordar este destino</FieldLabel>
        </Field>
      ),
    },
    {
      label: "responsive",
      node: (
        <div className="@container w-full max-w-sm">
          <Field orientation="responsive" className="gap-1">
            <FieldLabel htmlFor="variant-field-responsive">Nombre</FieldLabel>
            <Input
              id="variant-field-responsive"
              placeholder="Mercado Central"
            />
          </Field>
        </div>
      ),
    },
  ],
  variant: [
    {
      label: "plain",
      node: (
        <Field className="w-full max-w-sm gap-1">
          <FieldLabel htmlFor="variant-field-plain">Nombre</FieldLabel>
          <Input id="variant-field-plain" placeholder="Mercado Central" />
        </Field>
      ),
    },
    {
      label: "card",
      node: (
        <Field
          variant="card"
          orientation="horizontal"
          className="w-full max-w-sm"
        >
          <FieldMedia icon={BellIcon} color={GALLERY_ACCENT} />
          <FieldContent>
            <FieldLabel htmlFor="variant-field-card">Avisos</FieldLabel>
            <FieldDescription>
              Recibir un aviso al llegar un cobro
            </FieldDescription>
          </FieldContent>
          <Switch id="variant-field-card" defaultChecked />
        </Field>
      ),
    },
  ],
  states: [
    {
      label: "normal",
      node: (
        <Field className="w-full max-w-sm gap-1">
          <FieldLabel htmlFor="variant-field-normal">Nombre</FieldLabel>
          <Input id="variant-field-normal" placeholder="Mercado Central" />
          <FieldDescription>Se guarda tal como lo escribes.</FieldDescription>
        </Field>
      ),
    },
    {
      label: "invalid",
      node: (
        <Field className="w-full max-w-sm gap-1" data-invalid>
          <FieldLabel htmlFor="variant-field-invalid">Nombre</FieldLabel>
          <Input
            id="variant-field-invalid"
            placeholder="Comercio"
            aria-invalid
          />
          <FieldError>Escribe el nombre del comercio</FieldError>
        </Field>
      ),
    },
    {
      label: "disabled",
      node: (
        <Field className="w-full max-w-sm gap-1" data-disabled="true">
          <FieldLabel htmlFor="variant-field-disabled">Nombre</FieldLabel>
          <Input
            id="variant-field-disabled"
            defaultValue="Cuenta archivada"
            disabled
          />
        </Field>
      ),
    },
  ],
}
