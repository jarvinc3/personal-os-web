"use client"

import type { LucideIcon } from "lucide-react"

import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select"

import type { FilterOption } from "./filter-options"

export function FilterSelect({
  id,
  label,
  icon: Icon,
  value,
  options,
  onChange,
}: {
  id: string
  label: string
  icon: LucideIcon
  value: string
  options: readonly FilterOption[]
  onChange: (value: string) => void
}) {
  return (
    <Field className="gap-1">
      <FieldLabel htmlFor={id} className="text-sm text-muted-foreground">
        {label}
      </FieldLabel>
      <Select
        value={value}
        onValueChange={(next) => {
          if (typeof next === "string") {
            onChange(next)
          }
        }}
        items={options}
        modal={false}
      >
        <SelectTrigger
          id={id}
          icon={Icon}
          className="h-11 w-full max-w-full cursor-pointer"
        >
          <SelectValue placeholder={label} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} side="bottom">
          <SelectGroup>
            <SelectLabel>{label}</SelectLabel>
            {options.map((option) => {
              const OptionIcon = option.icon
              return (
                <SelectItem key={option.value} value={option.value}>
                  <OptionIcon
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  {option.label}
                </SelectItem>
              )
            })}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  )
}
