import { normalizeHexColor } from "@/src/shared/appearance/color"
import { COLOR_PALETTE_RECENTS } from "@/src/shared/appearance/color-palette"

export const RECENT_COLORS_STORAGE_KEY = "personal-os:recent-colors"
export const RECENT_COLORS_LIMIT = 16

const INITIAL_RECENT_COLORS: readonly string[] = COLOR_PALETTE_RECENTS.map(
  (color) => color.hex
)

let cachedRecentColors: readonly string[] | null = null
const listeners = new Set<() => void>()

/** Un navegador puede negar el almacenamiento; entonces no hay dónde guardar. */
function browserStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null
  }

  try {
    return window.localStorage
  } catch (error) {
    if (error instanceof DOMException) {
      return null
    }
    throw error
  }
}

/** Quita lo que no sea hex, repite o sobra, y respeta el tope de recientes. */
function normalizeRecentColors(values: readonly unknown[]): readonly string[] {
  const unique: string[] = []

  for (const value of values) {
    const color = normalizeHexColor(value)
    if (color && !unique.includes(color)) {
      unique.push(color)
    }
    if (unique.length === RECENT_COLORS_LIMIT) {
      break
    }
  }

  return unique
}

function parseStoredColors(raw: string | null): readonly string[] {
  if (!raw) {
    return INITIAL_RECENT_COLORS
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch (error) {
    if (error instanceof SyntaxError) {
      return INITIAL_RECENT_COLORS
    }
    throw error
  }

  if (!Array.isArray(parsed)) {
    return INITIAL_RECENT_COLORS
  }
  const stored = normalizeRecentColors(parsed)

  return stored.length > 0 ? stored : INITIAL_RECENT_COLORS
}

function readStoredColors(): readonly string[] {
  const storage = browserStorage()
  if (!storage) {
    return INITIAL_RECENT_COLORS
  }

  try {
    return parseStoredColors(storage.getItem(RECENT_COLORS_STORAGE_KEY))
  } catch (error) {
    if (error instanceof DOMException) {
      return INITIAL_RECENT_COLORS
    }
    throw error
  }
}

function notifyRecentColorsChanged(): void {
  for (const listener of listeners) {
    listener()
  }
}

/** Snapshot estable: `useSyncExternalStore` exige la misma referencia. */
export function recentColorsSnapshot(): readonly string[] {
  if (cachedRecentColors === null) {
    cachedRecentColors = readStoredColors()
  }

  return cachedRecentColors
}

export function recentColorsServerSnapshot(): readonly string[] {
  return INITIAL_RECENT_COLORS
}

/** Guarda el color al principio y devuelve la lista que queda. */
export function rememberRecentColor(color: string): readonly string[] {
  const normalized = normalizeHexColor(color)
  if (!normalized) {
    return recentColorsSnapshot()
  }

  const next = normalizeRecentColors([normalized, ...recentColorsSnapshot()])
  cachedRecentColors = next

  const storage = browserStorage()
  if (storage) {
    try {
      storage.setItem(RECENT_COLORS_STORAGE_KEY, JSON.stringify(next))
    } catch (error) {
      // Sin cuota el color vive lo que dure la página; el usuario sigue eligiendo.
      if (!(error instanceof DOMException)) {
        throw error
      }
    }
  }

  notifyRecentColorsChanged()
  return next
}

export function subscribeToRecentColors(listener: () => void): () => void {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

/** Otra pestaña cambió la lista: se descarta la copia y se avisa. */
export function handleRecentColorsStorageChange(
  event: Pick<StorageEvent, "key">
): void {
  if (event.key !== RECENT_COLORS_STORAGE_KEY) {
    return
  }
  cachedRecentColors = null
  notifyRecentColorsChanged()
}
