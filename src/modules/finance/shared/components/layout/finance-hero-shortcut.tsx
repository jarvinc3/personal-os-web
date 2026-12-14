"use client"

import type { LucideIcon } from "lucide-react"
import Link from "next/link"

import { Badge } from "@/src/shared/components/ui/badge"
import { Button, buttonVariants } from "@/src/shared/components/ui/button"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

export type FinanceHeroShortcutTone =
  "default" | "success" | "warning" | "danger" | "info"

const TONE_CLASS: Record<FinanceHeroShortcutTone, string> = {
  default: "text-foreground",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
  info: "text-info",
}

const SHORTCUT_CLASS =
  "relative h-auto flex-col items-center gap-0.5 rounded-none px-1.5 py-2 text-center"

type FinanceHeroShortcutBaseProps = {
  icon: LucideIcon
  label: string
  tone?: FinanceHeroShortcutTone
  /** Al menos un pendiente: un punto, sin número. */
  dot?: boolean
  /** Número de pendientes; se pinta en la insignia. */
  count?: number
}

type FinanceHeroShortcutProps =
  | (FinanceHeroShortcutBaseProps & { href: string; onPress?: never })
  | (FinanceHeroShortcutBaseProps & { onPress: () => void; href?: never })

/**
 * Atajo de un grupo segmentado: icono, etiqueta corta y, si hay pendientes, un
 * contador o un punto. Navega con `href` o actúa con `onPress`.
 */
export function FinanceHeroShortcut(props: FinanceHeroShortcutProps) {
  const { icon: Icon, label, tone = "default", dot = false, count = 0 } = props

  const content = (
    <>
      <Icon className={cn("size-4", TONE_CLASS[tone])} aria-hidden />
      <span className="text-xs text-muted-foreground">{label}</span>
      {dot ? (
        <>
          <span
            className="absolute top-1.5 right-2 size-2 rounded-full bg-warning"
            aria-hidden
          />
          <span className="sr-only">Con pendientes</span>
        </>
      ) : null}
      {count > 0 ? (
        <Badge
          variant={tone === "danger" ? "danger" : "info"}
          className="absolute top-1 right-1.5 h-4 min-w-4 px-1"
        >
          {count}
        </Badge>
      ) : null}
    </>
  )

  if (props.href !== undefined) {
    return (
      <Link
        href={props.href}
        className={cn(
          buttonVariants({ variant: "outline" }),
          SHORTCUT_CLASS,
          PRESSABLE_CLASS
        )}
      >
        {content}
        <LinkPendingOverlay />
      </Link>
    )
  }

  return (
    <Button
      type="button"
      variant="outline"
      className={cn(SHORTCUT_CLASS, PRESSABLE_CLASS)}
      onClick={props.onPress}
    >
      {content}
    </Button>
  )
}
