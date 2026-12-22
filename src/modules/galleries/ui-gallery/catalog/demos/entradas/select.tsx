import { SlidersHorizontalIcon } from "lucide-react"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

const DENSITIES = ["Cómoda", "Compacta", "Amplia"]

export const selectDemos: readonly GalleryDemoItem[] = [
  {
    label: "Normal y deshabilitado",
    code: `
<div className="flex w-full max-w-sm flex-col gap-3">
  <Select
    defaultValue="Cómoda"
    items={DENSITIES.map((name) => ({ value: name, label: name }))}
  >
    <SelectTrigger icon={SlidersHorizontalIcon} className="w-full" aria-label="Densidad">
      <SelectValue placeholder="Elige una densidad" />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        {DENSITIES.map((name) => (
          <SelectItem key={name} value={name}>
            {name}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
  <Select
    defaultValue="Compacta"
    disabled
    items={DENSITIES.map((name) => ({ value: name, label: name }))}
  >
    <SelectTrigger icon={SlidersHorizontalIcon} className="w-full" aria-label="Densidad fija">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        {DENSITIES.map((name) => (
          <SelectItem key={name} value={name}>
            {name}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
</div>
`,
    node: (
      <div className="flex w-full max-w-sm flex-col gap-3">
        <Select
          defaultValue="Cómoda"
          items={DENSITIES.map((name) => ({ value: name, label: name }))}
        >
          <SelectTrigger
            icon={SlidersHorizontalIcon}
            className="w-full"
            aria-label="Densidad"
          >
            <SelectValue placeholder="Elige una densidad" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {DENSITIES.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select
          defaultValue="Compacta"
          disabled
          items={DENSITIES.map((name) => ({ value: name, label: name }))}
        >
          <SelectTrigger
            icon={SlidersHorizontalIcon}
            className="w-full"
            aria-label="Densidad fija"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {DENSITIES.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    ),
  },
]

export const selectVariantDemos: GalleryVariantGroupDemos = {
  size: [
    {
      label: "sm",
      node: (
        <Select defaultValue="Cómoda">
          <SelectTrigger
            icon={SlidersHorizontalIcon}
            size="sm"
            aria-label="Densidad pequeña"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {DENSITIES.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      ),
    },
    {
      label: "default",
      node: (
        <Select defaultValue="Cómoda">
          <SelectTrigger icon={SlidersHorizontalIcon} aria-label="Densidad">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {DENSITIES.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      ),
    },
  ],
  states: [
    {
      label: "normal",
      node: (
        <Select defaultValue="Cómoda">
          <SelectTrigger icon={SlidersHorizontalIcon} aria-label="Densidad">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {DENSITIES.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      ),
    },
    {
      label: "invalid",
      node: (
        <Select defaultValue="Cómoda">
          <SelectTrigger
            icon={SlidersHorizontalIcon}
            aria-label="Densidad con error"
            aria-invalid
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {DENSITIES.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      ),
    },
    {
      label: "disabled",
      node: (
        <Select defaultValue="Compacta" disabled>
          <SelectTrigger
            icon={SlidersHorizontalIcon}
            aria-label="Densidad fija"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {DENSITIES.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      ),
    },
  ],
}
