"use client"

import { LayersIcon, ListFilterIcon } from "lucide-react"

import type { AgentActivityFilterOption } from "@/src/modules/intelligence/lib/activity/agent-activity-filters"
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

type AgentActivityFiltersProps = {
  module: string
  state: string
  moduleOptions: readonly AgentActivityFilterOption[]
  stateOptions: readonly AgentActivityFilterOption[]
  onModuleChange: (module: string) => void
  onStateChange: (state: string) => void
}

export function AgentActivityFilters({
  module,
  state,
  moduleOptions,
  stateOptions,
  onModuleChange,
  onStateChange,
}: AgentActivityFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-2 p-2 sm:grid-cols-2">
      <Field className="flex flex-col gap-1">
        <FieldLabel
          htmlFor="agent-activity-module"
          className="text-sm text-muted-foreground"
        >
          Módulo
        </FieldLabel>
        <Select
          value={module}
          onValueChange={(next) => {
            if (next) {
              onModuleChange(next)
            }
          }}
          items={moduleOptions}
          modal={false}
        >
          <SelectTrigger
            id="agent-activity-module"
            icon={LayersIcon}
            className="w-full max-w-full cursor-pointer"
          >
            <SelectValue placeholder="Todos los módulos" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} side="bottom">
            <SelectGroup>
              <SelectLabel>Módulo</SelectLabel>
              {moduleOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field className="flex flex-col gap-1">
        <FieldLabel
          htmlFor="agent-activity-state"
          className="text-sm text-muted-foreground"
        >
          Estado
        </FieldLabel>
        <Select
          value={state}
          onValueChange={(next) => {
            if (next) {
              onStateChange(next)
            }
          }}
          items={stateOptions}
          modal={false}
        >
          <SelectTrigger
            id="agent-activity-state"
            icon={ListFilterIcon}
            className="w-full max-w-full cursor-pointer"
          >
            <SelectValue placeholder="Todos los estados" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} side="bottom">
            <SelectGroup>
              <SelectLabel>Estado</SelectLabel>
              {stateOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
    </div>
  )
}
