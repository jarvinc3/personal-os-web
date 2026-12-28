"use client"

import { TrendingDownIcon, TrendingUpIcon } from "lucide-react"

import type { AccountBalanceInvestmentOption } from "@/src/modules/finance/catalog/lib/account-balance-form"
import { Checkbox } from "@/src/shared/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldMedia,
} from "@/src/shared/components/ui/field"

type AccountBalancePerformanceFieldProps = {
  option: AccountBalanceInvestmentOption
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

const PERFORMANCE_CHECKBOX_ID = "account-balance-is-return-or-loss"

export function AccountBalancePerformanceField({
  option,
  checked,
  onCheckedChange,
}: AccountBalancePerformanceFieldProps) {
  const Icon = option.kind === "RETURN" ? TrendingUpIcon : TrendingDownIcon
  return (
    <Field variant="card" orientation="horizontal">
      <FieldMedia
        icon={Icon}
        className={
          option.kind === "RETURN"
            ? "bg-success/10 text-success"
            : "bg-destructive/10 text-destructive"
        }
      />
      <FieldContent>
        <FieldLabel htmlFor={PERFORMANCE_CHECKBOX_ID} className="text-sm">
          {option.label}
        </FieldLabel>
        <FieldDescription className="text-xs">
          {option.description}
        </FieldDescription>
      </FieldContent>
      <Checkbox
        id={PERFORMANCE_CHECKBOX_ID}
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
      />
    </Field>
  )
}
