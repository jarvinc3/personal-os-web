import { WalletIcon } from "lucide-react"

import { IconBadge } from "@/src/shared/components/data-display/icon-badge"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const iconBadgeDemos: readonly GalleryDemoItem[] = [
  {
    label: "Tonos, color de entidad y contenido propio",
    code: `
<div className="flex flex-wrap items-center gap-3">
  <IconBadge icon={WalletIcon} tone="primary" />
  <IconBadge icon={WalletIcon} tone="success" size={40} />
  <IconBadge icon={WalletIcon} tone="warning" size={32} />
  <IconBadge icon={WalletIcon} color="#0f766e" />
  <IconBadge size={40}>
    <span className="text-sm font-semibold" aria-hidden>
      AB
    </span>
  </IconBadge>
</div>
`,
    node: (
      <div className="flex flex-wrap items-center gap-3">
        <IconBadge icon={WalletIcon} tone="primary" />
        <IconBadge icon={WalletIcon} tone="success" size={40} />
        <IconBadge icon={WalletIcon} tone="warning" size={32} />
        <IconBadge icon={WalletIcon} color="#0f766e" />
        <IconBadge size={40}>
          <span className="text-sm font-semibold" aria-hidden>
            AB
          </span>
        </IconBadge>
      </div>
    ),
  },
]

export const iconBadgeVariantDemos: GalleryVariantGroupDemos = {
  tone: [
    {
      label: "primary",
      node: <IconBadge icon={WalletIcon} tone="primary" />,
    },
    {
      label: "success",
      node: <IconBadge icon={WalletIcon} tone="success" />,
    },
    {
      label: "warning",
      node: <IconBadge icon={WalletIcon} tone="warning" />,
    },
    { label: "info", node: <IconBadge icon={WalletIcon} tone="info" /> },
    {
      label: "destructive",
      node: <IconBadge icon={WalletIcon} tone="destructive" />,
    },
    { label: "muted", node: <IconBadge icon={WalletIcon} tone="muted" /> },
  ],
  color: [
    {
      label: "acento de una entidad o categoría",
      node: <IconBadge icon={WalletIcon} color="#0f766e" />,
    },
  ],
  size: [
    {
      label: "48",
      node: <IconBadge icon={WalletIcon} tone="primary" size={48} />,
    },
    {
      label: "32",
      node: <IconBadge icon={WalletIcon} tone="primary" size={32} />,
    },
  ],
  variant: [
    {
      label: "soft",
      node: <IconBadge icon={WalletIcon} color="#0f766e" />,
    },
    {
      label: "strong",
      node: <IconBadge icon={WalletIcon} color="#0f766e" variant="strong" />,
    },
  ],
}
