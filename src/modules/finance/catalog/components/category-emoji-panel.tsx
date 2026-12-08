"use client"

import { KeyboardIcon, SearchIcon } from "lucide-react"
import { useRef, useState } from "react"

import {
  customEmojiFromQuery,
  emojiGroupsForQuery,
} from "@/src/modules/finance/catalog/lib/category-emoji-search"
import { Input } from "@/src/shared/components/ui/input"
import { ScrollArea } from "@/src/shared/components/ui/scroll-area"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

type CategoryEmojiPanelProps = {
  value: string
  onSelect: (emoji: string) => void
}

export function CategoryEmojiPanel({
  value,
  onSelect,
}: CategoryEmojiPanelProps) {
  const searchRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState("")
  const customEmoji = customEmojiFromQuery(query)
  const groups = emojiGroupsForQuery(query)

  function openPhoneKeyboard() {
    const input = searchRef.current
    if (!input) {
      return
    }
    input.focus()
    if (window.matchMedia("(pointer: coarse)").matches) {
      input.click()
    }
  }

  return (
    <div
      data-vaul-no-drag=""
      className="flex flex-col gap-2 overflow-hidden rounded-xl border border-border p-3"
    >
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && customEmoji) {
                event.preventDefault()
                onSelect(customEmoji)
              }
            }}
            placeholder="Buscar"
            aria-label="Buscar emoji"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            className="pl-9"
          />
        </div>
        <button
          type="button"
          aria-label="Abrir teclado"
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full border border-input text-muted-foreground",
            PRESSABLE_CLASS
          )}
          onMouseDown={(event) => event.preventDefault()}
          onClick={openPhoneKeyboard}
        >
          <KeyboardIcon className="size-4" />
        </button>
      </div>
      <ScrollArea className="h-64 touch-pan-y overscroll-contain **:data-[slot=scroll-area-scrollbar]:rounded-full **:data-[slot=scroll-area-scrollbar]:bg-background **:data-[slot=scroll-area-thumb]:bg-foreground/40">
        <div className="flex flex-col gap-3">
          {customEmoji ? (
            <button
              type="button"
              className={cn(
                "flex h-10 items-center justify-center gap-2 rounded-xl bg-muted text-sm",
                PRESSABLE_CLASS
              )}
              onClick={() => onSelect(customEmoji)}
            >
              Usar {customEmoji}
            </button>
          ) : null}
          {groups.length === 0 && !customEmoji ? (
            <p className="px-1 py-6 text-center text-sm text-muted-foreground">
              Sin resultados
            </p>
          ) : (
            groups.map((group) => (
              <div key={group.label} className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  {group.label}
                </span>
                <div className="grid grid-cols-7 gap-1">
                  {group.emojis.map((option) => {
                    const selected = value === option.emoji
                    return (
                      <button
                        key={`${group.label}-${option.emoji}`}
                        type="button"
                        aria-label={option.keywords}
                        aria-pressed={selected}
                        className={cn(
                          "flex size-10 items-center justify-center rounded-xl text-xl",
                          PRESSABLE_CLASS,
                          selected
                            ? "bg-primary/15 ring-1 ring-primary"
                            : "hover:bg-muted"
                        )}
                        onClick={() => onSelect(option.emoji)}
                      >
                        {option.emoji}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
