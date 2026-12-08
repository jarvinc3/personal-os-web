"use client"

import { TagsIcon } from "lucide-react"
import { useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { CategoryEmojiPanel } from "@/src/modules/finance/catalog/components/categories/category-emoji-panel"
import { Field, FieldError, FieldLabel } from "@/src/shared/components/ui/field"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

type CategoryEmojiFieldProps = {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  error?: string
  disabled?: boolean
}

export function CategoryEmojiField({
  value,
  onChange,
  onBlur,
  error,
  disabled,
}: CategoryEmojiFieldProps) {
  const anchorRef = useRef<HTMLDivElement>(null)
  const [host, setHost] = useState<HTMLElement | null>(null)
  const [open, setOpen] = useState(false)

  useLayoutEffect(() => {
    setHost(
      anchorRef.current?.closest<HTMLElement>("[data-emoji-panel-host]") ?? null
    )
  }, [])

  function selectEmoji(emoji: string) {
    onChange(emoji)
    setOpen(false)
  }

  const panel = <CategoryEmojiPanel value={value} onSelect={selectEmoji} />
  const panelContent = host ? createPortal(panel, host) : panel

  return (
    <Field
      data-invalid={error ? true : undefined}
      className="flex flex-col gap-1"
    >
      <FieldLabel className="text-sm text-muted-foreground">Emoji</FieldLabel>
      <div ref={anchorRef}>
        <button
          type="button"
          disabled={disabled}
          aria-expanded={open}
          aria-label="Elegir emoji"
          onBlur={onBlur}
          onClick={() => setOpen((current) => !current)}
          className={cn(
            "flex h-10 w-full items-center justify-center rounded-full border border-input bg-transparent text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 dark:bg-input/30",
            !value && "text-muted-foreground",
            PRESSABLE_CLASS
          )}
        >
          {value ? value : <TagsIcon className="size-4" aria-hidden />}
        </button>
      </div>
      {open ? panelContent : null}
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}
