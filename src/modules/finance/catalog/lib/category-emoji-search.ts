import { CATEGORY_EMOJI_GROUPS } from "@/src/modules/finance/catalog/components/categories/category-emoji-catalog"
import {
  isSingleEmoji,
  takeSingleEmoji,
} from "@/src/shared/lib/format/single-emoji"

export type CategoryEmojiGroup = {
  label: string
  emojis: { emoji: string; keywords: string }[]
}

export function normalizeEmojiSearch(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim()
}

/** Emoji typed by hand, so the picker accepts anything the keyboard can send. */
export function customEmojiFromQuery(query: string): string {
  return isSingleEmoji(query) ? takeSingleEmoji(query) : ""
}

/** Catalog filtered by the search box; groups with no match disappear. */
export function emojiGroupsForQuery(query: string): CategoryEmojiGroup[] {
  const normalizedQuery = normalizeEmojiSearch(query)
  return CATEGORY_EMOJI_GROUPS.map((group) => ({
    label: group.label,
    emojis: normalizedQuery
      ? group.emojis.filter((option) => {
          const haystack = normalizeEmojiSearch(
            `${option.emoji} ${option.keywords} ${group.label}`
          )
          return haystack.includes(normalizedQuery)
        })
      : group.emojis,
  })).filter((group) => group.emojis.length > 0)
}
