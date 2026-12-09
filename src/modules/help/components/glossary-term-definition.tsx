"use client"

import { HelpRichText } from "@/src/modules/help/components/help-rich-text"
import { HELP_LINK_CLASS } from "@/src/modules/help/constants/help-ui"
import { glossaryTermHref } from "@/src/modules/help/lib/help-links"
import type { HelpTerm } from "@/src/modules/help/types/help.types"
import { cn } from "@/src/shared/lib/utils"
import { BookOpenIcon } from "lucide-react"
import Link from "next/link"

type GlossaryTermDefinitionProps = {
  term: HelpTerm
  showTermTitle: boolean
  onNavigate: () => void
}

/** La definición de un término, con el enlace al Centro de ayuda. */
export function GlossaryTermDefinition({
  term,
  showTermTitle,
  onNavigate,
}: GlossaryTermDefinitionProps) {
  return (
    <article className={cn("flex flex-col", showTermTitle ? "gap-1" : "gap-4")}>
      {showTermTitle ? (
        <h3 className="text-sm font-semibold text-foreground">{term.term}</h3>
      ) : null}
      <p className="text-sm leading-relaxed text-muted-foreground">
        <HelpRichText text={term.definition} onNavigate={onNavigate} />
      </p>
      <Link
        href={glossaryTermHref(term.slug)}
        onClick={onNavigate}
        className={cn(
          HELP_LINK_CLASS,
          "inline-flex items-center gap-2 self-start text-sm"
        )}
      >
        <BookOpenIcon className="size-4 shrink-0" aria-hidden />
        Abrir en el Centro de ayuda
      </Link>
    </article>
  )
}
