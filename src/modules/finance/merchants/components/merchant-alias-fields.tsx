"use client"

import { PlusIcon, TagsIcon, XIcon } from "lucide-react"

import type { FinanceMerchantKind } from "@/src/modules/finance/shared/types/entities.types"
import { Button } from "@/src/shared/components/ui/button"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

export function MerchantAliasFields({
  kind = "MERCHANT",
  aliases,
  aliasDraft,
  onAliasDraftChange,
  onAddAlias,
  onRemoveAlias,
}: {
  kind?: FinanceMerchantKind
  aliases: string[]
  aliasDraft: string
  onAliasDraftChange: (value: string) => void
  onAddAlias: () => void
  onRemoveAlias: (alias: string) => void
}) {
  const isOrigin = kind === "ORIGIN"

  return (
    <div className="flex flex-col gap-2">
      {aliases.length > 0 ? (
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
      ) : null}
      <Field className="gap-1">
        <FieldLabel
          htmlFor="merchant-alias"
          className="text-sm text-muted-foreground"
        >
          {isOrigin ? "Otros nombres del origen" : "Nuevo nombre"}
        </FieldLabel>
        <InputGroup className="h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <TagsIcon className="text-muted-foreground" aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            id="merchant-alias"
            value={aliasDraft}
            onChange={(event) => onAliasDraftChange(event.target.value)}
            onBlur={() => undefined}
            placeholder={
              isOrigin
                ? "Como aparece en el origen"
                : "Como aparece en el banco"
            }
          />
        </InputGroup>
      </Field>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit"
        disabled={!aliasDraft.trim()}
        onClick={onAddAlias}
      >
        <PlusIcon className="size-4 shrink-0" aria-hidden />
        Agregar nombre
      </Button>
    </div>
  )
}
