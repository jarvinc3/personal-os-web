"use client"

import {
  ALL_MESSAGE_STATUSES,
  MESSAGE_STATUS_FILTERS,
  MESSAGE_STATUS_LABELS,
  type MessageStatusFilter,
} from "@/src/modules/intelligence/message-filters"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select"
import { ListFilter, Search } from "lucide-react"

const MESSAGE_STATUS_OPTIONS = [
  {
    value: ALL_MESSAGE_STATUSES,
    label: "Todos los estados",
  },
  ...MESSAGE_STATUS_FILTERS.map((status) => ({
    value: status,
    label: MESSAGE_STATUS_LABELS[status],
  })),
]

type MessageFilterControlsProps = {
  query: string
  status: MessageStatusFilter
  onQueryChange: (query: string) => void
  onStatusChange: (status: MessageStatusFilter) => void
}

/** Search and status filters of the messages list. */
export function MessageFilterControls({
  query,
  status,
  onQueryChange,
  onStatusChange,
}: MessageFilterControlsProps) {
  return (
    <>
      <Field className="gap-0.5">
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <Search className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Buscar por asunto o remitente"
            aria-label="Buscar correos"
            maxLength={120}
          />
        </InputGroup>
      </Field>
      <Field className="flex flex-col gap-1">
        <FieldLabel
          htmlFor="message-status-select"
          className="text-sm text-muted-foreground"
        >
          Estado del correo
        </FieldLabel>
        <Select
          value={status}
          onValueChange={(next) =>
            onStatusChange((next ?? "") as MessageStatusFilter)
          }
          items={MESSAGE_STATUS_OPTIONS}
          modal={false}
        >
          <SelectTrigger
            id="message-status-select"
            icon={ListFilter}
            className="w-full max-w-full cursor-pointer"
          >
            <SelectValue placeholder="Estado del correo" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} side="bottom">
            <SelectGroup>
              <SelectLabel>Estado del correo</SelectLabel>
              {MESSAGE_STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
    </>
  )
}
