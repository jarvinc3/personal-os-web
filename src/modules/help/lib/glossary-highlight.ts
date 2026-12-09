import { HELP_TERMS } from "@/src/modules/help/constants/glossary"
import type { HelpTerm } from "@/src/modules/help/types/help.types"
import { foldSearchText } from "@/src/shared/lib/format/search-text"

/**
 * Marcas internas del resaltado. Son caracteres de control que el texto del
 * agente no trae, así el renderizador distingue un término sin tocar el resto.
 */
const MARK_START = "\u0001"
const MARK_FIELD = "\u0002"
const MARK_END = "\u0003"
const MARK_PATTERN = new RegExp(
  `${MARK_START}([^${MARK_FIELD}]+)${MARK_FIELD}([^${MARK_END}]*)${MARK_END}`,
  "g"
)

const CODE_FENCE = "```"

/** Un trozo de texto o un término del glosario ya reconocido. */
export type GlossaryTextSegment =
  | { kind: "text"; value: string }
  | { kind: "term"; value: string; slug: string }

/** Cada letra del término acepta su variante con acento y la ñ. */
const LETTER_CLASSES: Record<string, string> = {
  a: "[aáàäâã]",
  c: "[cç]",
  e: "[eéèëê]",
  i: "[iíìïî]",
  n: "[nñ]",
  o: "[oóòöô]",
  u: "[uúùüû]",
}

/** Tramos que no se resaltan nunca: código, enlaces y URLs sueltas. */
const LITERAL_PATTERN = /(`[^`\n]*`|\[[^\]]*\]\([^)\s]+\)|https?:\/\/[^\s)]+)/g

const TERM_BY_SLUG = new Map(HELP_TERMS.map((term) => [term.slug, term]))

type TermVariant = { pattern: string; slug: string; folded: string }

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/** Patrón que reconoce el término con o sin tildes y con cualquier caja. */
function variantPattern(value: string): string {
  return [...value.normalize("NFC")]
    .map((character) => {
      // Sin `foldSearchText`: recorta los extremos y el espacio del medio de
      // una frase como «estado de cuenta» es parte del término.
      const base = character
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
      return LETTER_CLASSES[base] ?? escapeRegExp(base)
    })
    .join("")
}

function termVariants(): TermVariant[] {
  const seen = new Map<string, string>()
  const variants: TermVariant[] = []

  for (const term of HELP_TERMS) {
    for (const label of [term.term, ...(term.aliases ?? [])]) {
      const folded = foldSearchText(label)
      const owner = seen.get(folded)
      if (owner && owner !== term.slug) {
        throw new Error(
          `El glosario repite «${label}» en ${owner} y ${term.slug}: el resaltado no puede elegir`
        )
      }
      seen.set(folded, term.slug)
      variants.push({
        pattern: variantPattern(label),
        slug: term.slug,
        folded,
      })
    }
  }

  return variants
}

/** Los términos más largos primero, para que la frase gane sobre la palabra. */
const TERM_VARIANTS = termVariants().sort(
  (left, right) => right.folded.length - left.folded.length
)

const SLUG_BY_FOLDED_TEXT = new Map(
  TERM_VARIANTS.map((variant) => [variant.folded, variant.slug])
)

const TERM_MATCHER = new RegExp(
  `(?<![\\p{L}\\p{N}])(${TERM_VARIANTS.map((variant) => variant.pattern).join("|")})(?![\\p{L}\\p{N}])`,
  "giu"
)

function markPlainText(text: string, usedSlugs: Set<string>): string {
  let marked = ""
  let lastIndex = 0

  for (const match of text.matchAll(TERM_MATCHER)) {
    const start = match.index ?? 0
    const end = start + match[0].length
    const slug = SLUG_BY_FOLDED_TEXT.get(foldSearchText(match[0]))
    // La frontera de palabra ya deja fuera un monto: un término pegado a un
    // dígito no es una palabra completa.
    if (!slug || usedSlugs.has(slug)) {
      continue
    }
    usedSlugs.add(slug)
    marked += `${text.slice(lastIndex, start)}${MARK_START}${slug}${MARK_FIELD}${match[0]}${MARK_END}`
    lastIndex = end
  }

  return marked + text.slice(lastIndex)
}

/** Marca dentro de un tramo normal; el código, los enlaces y las URLs se saltan. */
function markLine(line: string, usedSlugs: Set<string>): string {
  return line
    .split(LITERAL_PATTERN)
    .map((part, index) =>
      index % 2 === 0 ? markPlainText(part, usedSlugs) : part
    )
    .join("")
}

/**
 * Marca la primera aparición de cada término del glosario en el texto del
 * agente. No llama al modelo ni cambia el texto: solo envuelve lo que ya está.
 */
export function markGlossaryTerms(content: string): {
  marked: string
  slugs: readonly string[]
} {
  const usedSlugs = new Set<string>()
  let insideCodeFence = false

  const marked = content
    .split("\n")
    .map((line) => {
      if (line.trimStart().startsWith(CODE_FENCE)) {
        insideCodeFence = !insideCodeFence
        return line
      }
      if (insideCodeFence) {
        return line
      }
      return markLine(line, usedSlugs)
    })
    .join("\n")

  return { marked, slugs: [...usedSlugs] }
}

export function hasGlossaryMarks(text: string): boolean {
  return text.includes(MARK_START)
}

/** Devuelve el texto a sus trozos, con el término reconocido y su slug. */
export function splitGlossaryMarks(
  text: string
): readonly GlossaryTextSegment[] {
  if (!hasGlossaryMarks(text)) {
    return [{ kind: "text", value: text }]
  }

  const segments: GlossaryTextSegment[] = []
  let lastIndex = 0

  for (const match of text.matchAll(MARK_PATTERN)) {
    const index = match.index ?? 0
    if (index > lastIndex) {
      segments.push({ kind: "text", value: text.slice(lastIndex, index) })
    }
    segments.push({ kind: "term", value: match[2], slug: match[1] })
    lastIndex = index + match[0].length
  }

  if (lastIndex < text.length) {
    segments.push({ kind: "text", value: text.slice(lastIndex) })
  }

  return segments
}

export function glossaryTermBySlug(slug: string): HelpTerm | null {
  return TERM_BY_SLUG.get(slug) ?? null
}
