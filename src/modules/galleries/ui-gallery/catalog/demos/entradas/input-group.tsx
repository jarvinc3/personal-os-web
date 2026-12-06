import { SearchIcon, StoreIcon } from "lucide-react"

import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const inputGroupDemos: readonly GalleryDemoItem[] = [
  {
    label: "Búsqueda con icono líder",
    code: `
<InputGroup className="h-10 w-full max-w-sm">
  <InputGroupAddon align="inline-start">
    <SearchIcon className="text-muted-foreground" />
  </InputGroupAddon>
  <InputGroupInput placeholder="Buscar" aria-label="Buscar" />
</InputGroup>
`,
    node: (
      <InputGroup className="h-10 w-full max-w-sm">
        <InputGroupAddon align="inline-start">
          <SearchIcon className="text-muted-foreground" />
        </InputGroupAddon>
        <InputGroupInput placeholder="Buscar" aria-label="Buscar" />
      </InputGroup>
    ),
  },
  {
    label: "Campo de dato con etiqueta y error",
    code: `
<Field data-invalid className="w-full max-w-sm gap-0.5">
  <FieldLabel htmlFor="nombre" className="pl-2 text-sm text-muted-foreground">
    Nombre
  </FieldLabel>
  <InputGroup className="h-10 overflow-hidden px-1">
    <InputGroupAddon align="inline-start">
      <StoreIcon className="text-muted-foreground" />
    </InputGroupAddon>
    <InputGroupInput id="nombre" aria-invalid />
  </InputGroup>
  <FieldError>Escribe el nombre del comercio</FieldError>
</Field>
`,
    node: (
      <Field data-invalid className="w-full max-w-sm gap-0.5">
        <FieldLabel
          htmlFor="gallery-input-group-field"
          className="pl-2 text-sm text-muted-foreground"
        >
          Nombre
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <StoreIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput id="gallery-input-group-field" aria-invalid />
        </InputGroup>
        <FieldError>Escribe el nombre del comercio</FieldError>
      </Field>
    ),
  },
]

export const inputGroupVariantDemos: GalleryVariantGroupDemos = {
  align: [
    {
      label: "inline-start",
      node: (
        <InputGroup className="h-10 w-full max-w-sm">
          <InputGroupAddon align="inline-start">
            <SearchIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput placeholder="Buscar" aria-label="Buscar" />
        </InputGroup>
      ),
    },
    {
      label: "inline-end",
      node: (
        <InputGroup className="h-10 w-full max-w-sm">
          <InputGroupInput
            placeholder="Monto"
            aria-label="Monto"
            defaultValue="1850.00"
          />
          <InputGroupAddon align="inline-end">DOP</InputGroupAddon>
        </InputGroup>
      ),
    },
    {
      label: "block-start",
      node: (
        <InputGroup className="w-full max-w-sm">
          <InputGroupAddon align="block-start">Comercio</InputGroupAddon>
          <InputGroupInput
            placeholder="Mercado Central"
            aria-label="Comercio"
          />
        </InputGroup>
      ),
    },
    {
      label: "block-end",
      node: (
        <InputGroup className="w-full max-w-sm">
          <InputGroupInput
            placeholder="Mercado Central"
            aria-label="Comercio"
          />
          <InputGroupAddon align="block-end">
            Se guarda tal como lo escribes.
          </InputGroupAddon>
        </InputGroup>
      ),
    },
  ],
  states: [
    {
      label: "normal",
      node: (
        <InputGroup className="h-10 w-full max-w-sm">
          <InputGroupAddon align="inline-start">
            <SearchIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput placeholder="Buscar" aria-label="Buscar" />
        </InputGroup>
      ),
    },
    {
      label: "invalid",
      node: (
        <InputGroup className="h-10 w-full max-w-sm">
          <InputGroupAddon align="inline-start">
            <StoreIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            defaultValue=""
            placeholder="Comercio"
            aria-label="Comercio"
            aria-invalid
          />
        </InputGroup>
      ),
    },
    {
      label: "disabled",
      node: (
        <InputGroup className="h-10 w-full max-w-sm">
          <InputGroupAddon align="inline-start">
            <StoreIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            defaultValue="Cuenta archivada"
            aria-label="Comercio"
            disabled
          />
        </InputGroup>
      ),
    },
  ],
  "size (Button)": [
    {
      label: "xs",
      node: (
        <InputGroup className="h-10 w-full max-w-sm">
          <InputGroupInput placeholder="Buscar" aria-label="Buscar" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="xs">
              <SearchIcon />
              Buscar
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      ),
    },
    {
      label: "sm",
      node: (
        <InputGroup className="h-10 w-full max-w-sm">
          <InputGroupInput placeholder="Buscar" aria-label="Buscar" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="sm">
              <SearchIcon />
              Buscar
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      ),
    },
    {
      label: "icon-xs",
      node: (
        <InputGroup className="h-10 w-full max-w-sm">
          <InputGroupInput placeholder="Buscar" aria-label="Buscar" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-xs" aria-label="Buscar">
              <SearchIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      ),
    },
    {
      label: "icon-sm",
      node: (
        <InputGroup className="h-10 w-full max-w-sm">
          <InputGroupInput placeholder="Buscar" aria-label="Buscar" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-sm" aria-label="Buscar">
              <SearchIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      ),
    },
  ],
}
