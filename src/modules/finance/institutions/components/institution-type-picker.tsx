"use client"

import {
  BanknoteIcon,
  LandmarkIcon,
  ShapesIcon,
  SmartphoneIcon,
  TrendingUpIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

import {
  FINANCE_INSTITUTION_TYPE_LABEL,
  FINANCE_INSTITUTION_TYPES,
  type FinanceInstitutionType,
} from "@/src/modules/finance/shared/constants/catalog"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

const TYPE_ICON: Record<FinanceInstitutionType, LucideIcon> = {
  bank: LandmarkIcon,
  credit_union: UsersIcon,
  digital_wallet: SmartphoneIcon,
  broker: TrendingUpIcon,
  cash: BanknoteIcon,
  other: ShapesIcon,
}

type InstitutionTypePickerProps = {
  value: FinanceInstitutionType
  onSelect: (type: FinanceInstitutionType) => void
}

export function InstitutionTypePicker({
  value,
  onSelect,
}: InstitutionTypePickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {FINANCE_INSTITUTION_TYPES.map((type) => {
        const TypeIcon = TYPE_ICON[type]
        return (
          <button
            key={type}
            type="button"
            aria-pressed={value === type}
            onClick={() => onSelect(type)}
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm",
              PRESSABLE_CLASS,
              value === type
                ? "border-primary bg-primary/15 font-medium"
                : "border-border bg-card"
            )}
          >
            <TypeIcon className="size-4 shrink-0" />
            {FINANCE_INSTITUTION_TYPE_LABEL[type]}
          </button>
        )
      })}
    </div>
  )
}
