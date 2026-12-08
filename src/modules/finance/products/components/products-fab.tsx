"use client"

import { Building2Icon, StoreIcon, TagsIcon } from "lucide-react"

import { ExpandableFab } from "@/src/shared/components/fab/expandable-fab"

type ProductsFabProps = {
  enabled: boolean
  onInstitution: () => void
  onMerchant: () => void
  onCategory: () => void
}

export function ProductsFab({
  enabled,
  onInstitution,
  onMerchant,
  onCategory,
}: ProductsFabProps) {
  return (
    <ExpandableFab
      label="Crear en productos"
      actions={[
        {
          icon: <Building2Icon className="size-5" />,
          label: "Institución",
          onClick: onInstitution,
          disabled: !enabled,
          color: "bg-emerald-700",
        },
        {
          icon: <StoreIcon className="size-5" />,
          label: "Comercio",
          onClick: onMerchant,
          disabled: !enabled,
          color: "bg-sky-700",
        },
        {
          icon: <TagsIcon className="size-5" />,
          label: "Categoría",
          onClick: onCategory,
          disabled: !enabled,
          color: "bg-amber-600",
        },
      ]}
    />
  )
}
