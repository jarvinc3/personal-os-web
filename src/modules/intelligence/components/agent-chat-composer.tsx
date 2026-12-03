"use client"

import type { FormEvent, KeyboardEvent, RefObject } from "react"
import { ArrowUpIcon, MicIcon, PaperclipIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "@/src/shared/components/ui/input-group"
import { Spinner } from "@/src/shared/components/ui/spinner"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/src/shared/components/ui/tooltip"
import { cn } from "@/src/shared/lib/utils"

function SoonButton({
  label,
  icon: Icon,
}: {
  label: string
  icon: typeof PaperclipIcon
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            tabIndex={0}
            role="button"
            aria-label={`${label}: próximamente`}
            className="flex size-8 items-center justify-center rounded-full text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        }
      >
        <Icon className="size-4" aria-hidden />
      </TooltipTrigger>
      <TooltipContent side="top">Próximamente</TooltipContent>
    </Tooltip>
  )
}

type AgentChatComposerProps = {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  pending: boolean
  inputRef?: RefObject<HTMLTextAreaElement | null>
  variant: "dock" | "panel"
}

export function AgentChatComposer({
  value,
  onChange,
  onSend,
  pending,
  inputRef,
  variant,
}: AgentChatComposerProps) {
  const canSend = value.trim().length > 0 && !pending

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (canSend) {
      onSend()
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey) {
      return
    }
    event.preventDefault()
    if (canSend) {
      onSend()
    }
  }

  return (
    <form
      onSubmit={submit}
      className={cn(
        "flex w-full items-end gap-2",
        variant === "dock" && "px-0",
        variant === "panel" && "px-4 pb-4"
      )}
    >
      <InputGroup className="min-h-[52px] min-w-0 flex-1 items-center rounded-[26px] border-border bg-card shadow-lg">
        <InputGroupTextarea
          ref={inputRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          maxLength={4000}
          placeholder="Pregúntale al agente…"
          aria-label="Mensaje para el agente"
          className="scrollbar-hide max-h-32 min-h-[50px] resize-none self-center py-3 pr-1 pl-4 text-[15px]"
        />
        <InputGroupAddon align="inline-end" className="gap-0.5 pr-2">
          <SoonButton label="Adjuntar" icon={PaperclipIcon} />
          <SoonButton label="Micrófono" icon={MicIcon} />
        </InputGroupAddon>
      </InputGroup>
      <Button
        type="submit"
        size="icon-lg"
        disabled={!canSend}
        aria-label={pending ? "Esperando la respuesta" : "Enviar mensaje"}
        className={cn(
          "size-[52px] shrink-0 rounded-full bg-foreground text-background shadow-lg hover:bg-foreground/90",
          !canSend && "opacity-40"
        )}
      >
        {pending ? (
          <Spinner className="size-5" />
        ) : (
          <ArrowUpIcon className="size-5" />
        )}
      </Button>
    </form>
  )
}
