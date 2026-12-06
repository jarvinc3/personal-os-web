import { PlusIcon } from "lucide-react"

import { Badge } from "@/src/shared/components/ui/badge"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const badgeDemos: readonly GalleryDemoItem[] = [
  {
    label: "Variantes y estados",
    code: `
<div className="flex flex-wrap gap-2">
  <Badge>Default</Badge>
  <Badge variant="secondary">Secondary</Badge>
  <Badge variant="success">Al día</Badge>
  <Badge variant="warning">Por vencer</Badge>
  <Badge variant="info">Nuevo</Badge>
  <Badge variant="danger">Vencido</Badge>
  <Badge variant="tinted" className="bg-accent">
    Tinted
  </Badge>
  <Badge variant="outline">Outline</Badge>
</div>
`,
    node: (
      <div className="flex flex-wrap gap-2">
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="success">Al día</Badge>
        <Badge variant="warning">Por vencer</Badge>
        <Badge variant="info">Nuevo</Badge>
        <Badge variant="danger">Vencido</Badge>
        <Badge variant="tinted" className="bg-accent">
          Tinted
        </Badge>
        <Badge variant="outline">Outline</Badge>
      </div>
    ),
  },
]

export const badgeVariantDemos: GalleryVariantGroupDemos = {
  variant: [
    { label: "default", node: <Badge>Default</Badge> },
    {
      label: "secondary",
      node: <Badge variant="secondary">Secondary</Badge>,
    },
    { label: "success", node: <Badge variant="success">Al día</Badge> },
    { label: "warning", node: <Badge variant="warning">Por vencer</Badge> },
    { label: "info", node: <Badge variant="info">Nuevo</Badge> },
    { label: "danger", node: <Badge variant="danger">Vencido</Badge> },
    {
      label: "tinted",
      node: (
        <Badge variant="tinted" className="bg-accent">
          Tinted
        </Badge>
      ),
    },
    { label: "outline", node: <Badge variant="outline">Outline</Badge> },
    {
      label: "destructive",
      node: <Badge variant="destructive">Falló</Badge>,
    },
    { label: "ghost", node: <Badge variant="ghost">Ghost</Badge> },
    {
      label: "link",
      node: (
        <Badge variant="link">
          <PlusIcon />
          Link
        </Badge>
      ),
    },
  ],
}
