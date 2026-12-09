"use client"

import { GlossaryTermPopover, splitGlossaryMarks } from "@/src/modules/help"
import { resolveChatLinkTarget } from "@/src/modules/intelligence/lib/agent/chat-link-target"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { cn } from "@/src/shared/lib/utils"
import Link from "next/link"
import { Fragment, type ReactNode } from "react"

/**
 * Los términos del glosario llegan marcados desde `markGlossaryTerms`; acá se
 * convierten en el botón que abre la definición. Sin marcas, el texto sale tal
 * cual y el HTML no cambia.
 */
function renderGlossaryAware(text: string, keyPrefix: string): ReactNode {
  const segments = splitGlossaryMarks(text)
  if (segments.length === 1 && segments[0].kind === "text") {
    return text
  }
  return segments.map((segment, segmentIndex) =>
    segment.kind === "term" ? (
      <GlossaryTermPopover
        key={`${keyPrefix}-g-${segmentIndex}`}
        slug={segment.slug}
      >
        {segment.value}
      </GlossaryTermPopover>
    ) : (
      <Fragment key={`${keyPrefix}-t-${segmentIndex}`}>
        {segment.value}
      </Fragment>
    )
  )
}

export function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g)
  return parts.map((part, partIndex) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={`${keyPrefix}-${partIndex}`}>
          {renderGlossaryAware(part.slice(2, -2), `${keyPrefix}-${partIndex}`)}
        </strong>
      )
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={`${keyPrefix}-${partIndex}`}
          className="rounded bg-muted px-1 font-mono text-xs"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      const label = link[1]
      const target = resolveChatLinkTarget(link[2])
      const linkClass = "font-medium underline underline-offset-2 break-words"
      if (target.kind === "text") {
        return <span key={`${keyPrefix}-${partIndex}`}>{label}</span>
      }
      if (target.kind === "app") {
        return (
          <Link
            key={`${keyPrefix}-${partIndex}`}
            href={target.href}
            className={cn(linkClass, "relative")}
          >
            {label}
            <LinkPendingOverlay spinnerClassName="size-3" />
          </Link>
        )
      }
      return (
        <a
          key={`${keyPrefix}-${partIndex}`}
          href={target.href}
          target={target.kind === "external" ? "_blank" : undefined}
          rel={target.kind === "external" ? "noreferrer" : undefined}
          className={linkClass}
        >
          {label}
        </a>
      )
    }
    return (
      <span key={`${keyPrefix}-${partIndex}`}>
        {renderGlossaryAware(part, `${keyPrefix}-${partIndex}`)}
      </span>
    )
  })
}
