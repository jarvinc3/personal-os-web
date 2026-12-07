"use client"

import { PlusIcon, TagsIcon, XIcon } from "lucide-react"

import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

export function MerchantAliasFields({
  aliases,
  aliasDraft,
  onAliasDraftChange,
  onAddAlias,
  onRemoveAlias,
}: {
  aliases: string[]
  aliasDraft: string
  onAliasDraftChange: (value: string) => void
  onAddAlias: () => void
  onRemoveAlias: (alias: string) => void
}) {
  return (
    <SummarySection title="Nombres alternativos" icon={TagsIcon}>
      {aliases.length === 0 ? (
        <p className="px-2 text-xs text-muted-foreground">
          Sin nombres alternativos. Agrega las otras formas en que el banco
          escribe este comercio.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2 px-2">
          {aliases.map((alias) => (
            <span
              key={alias}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-xs"
            >
              {alias}
              <button
                type="button"
                aria-label={`Quitar ${alias}`}
                className="text-muted-foreground hover:text-destructive"
                onClick={() => onRemoveAlias(alias)}
              >
                <XIcon className="size-3.5" aria-hidden />
              </button>
            </span>
          ))}
        </div>
      )}
      <Field className="gap-0.5">
        <FieldLabel
          htmlFor="merchant-alias"
          className="pl-2 text-sm text-muted-foreground"
        >
          Nuevo nombre
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <TagsIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            id="merchant-alias"
            value={aliasDraft}
            onChange={(event) => onAliasDraftChange(event.target.value)}
            onBlur={() => undefined}
            placeholder="Como aparece en el banco"
          />
        </InputGroup>
      </Field>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={!aliasDraft.trim()}
        onClick={onAddAlias}
      >
        <PlusIcon className="size-4 shrink-0" />
        Agregar nombre
      </Button>
    </SummarySection>
  )
}
