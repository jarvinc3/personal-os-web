import { BEBIDAS_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/bebidas"
import { COMIDA_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/comida"
import { CUIDADO_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/cuidado"
import { DEPORTES_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/deportes"
import { DINERO_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/dinero"
import type { CategoryEmojiGroup } from "@/src/modules/finance/catalog/components/emoji-groups/emoji-option"
import { FAMILIA_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/familia"
import { HOGAR_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/hogar"
import { MASCOTAS_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/mascotas"
import { NATURALEZA_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/naturaleza"
import { OCIO_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/ocio"
import { SALUD_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/salud"
import { SIMBOLOS_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/simbolos"
import { TRABAJO_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/trabajo"
import { TRANSPORTE_EMOJIS } from "@/src/modules/finance/catalog/components/emoji-groups/transporte"

export type { CategoryEmojiOption } from "@/src/modules/finance/catalog/components/emoji-groups/emoji-option"

export const CATEGORY_EMOJI_GROUPS: CategoryEmojiGroup[] = [
  COMIDA_EMOJIS,
  BEBIDAS_EMOJIS,
  TRANSPORTE_EMOJIS,
  HOGAR_EMOJIS,
  SALUD_EMOJIS,
  CUIDADO_EMOJIS,
  OCIO_EMOJIS,
  DEPORTES_EMOJIS,
  MASCOTAS_EMOJIS,
  FAMILIA_EMOJIS,
  TRABAJO_EMOJIS,
  DINERO_EMOJIS,
  NATURALEZA_EMOJIS,
  SIMBOLOS_EMOJIS,
]

function normalizeEmojiSearch(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim()
}

/** Emojis whose keywords or group match the category name, best first. */
export function suggestCategoryEmojis(name: string, limit = 4): string[] {
  const tokens = normalizeEmojiSearch(name)
    .split(/\s+/)
    .filter((token) => token.length >= 3)
  if (tokens.length === 0) {
    return []
  }
  const scored: { emoji: string; score: number }[] = []
  for (const group of CATEGORY_EMOJI_GROUPS) {
    const groupHaystack = normalizeEmojiSearch(group.label)
    for (const option of group.emojis) {
      const haystack = `${normalizeEmojiSearch(option.keywords)} ${groupHaystack}`
      let score = 0
      for (const token of tokens) {
        if (haystack.includes(token)) {
          score += 1
        }
      }
      if (score > 0) {
        scored.push({ emoji: option.emoji, score })
      }
    }
  }
  scored.sort((left, right) => right.score - left.score)
  const suggestions: string[] = []
  for (const item of scored) {
    if (suggestions.includes(item.emoji)) {
      continue
    }
    suggestions.push(item.emoji)
    if (suggestions.length >= limit) {
      break
    }
  }
  return suggestions
}
