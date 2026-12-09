export {
  applyAppearanceToDocument,
  applyPrimaryColorToDocument,
  applyStyleToDocument,
} from "@/src/shared/appearance/apply-appearance"
export {
  APPEARANCE_CACHE_VERSION,
  APPEARANCE_STORAGE_KEY,
  parseCachedAppearance,
  readCachedAppearance,
  serializeCachedAppearance,
  writeCachedAppearance,
} from "@/src/shared/appearance/appearance-cache"
export { APPEARANCE_SCRIPT } from "@/src/shared/appearance/appearance-script"
export type { AppearancePreference } from "@/src/shared/types/appearance.types"
export {
  BLACK_TEXT,
  contrastRatio,
  getPrimaryColorTokens,
  needsWhiteTextShadow,
  normalizeHexColor,
  readableTextColor,
  relativeLuminance,
  WHITE_TEXT,
} from "@/src/shared/appearance/color"
export {
  colorPaletteLabel,
  COLOR_PALETTE_PRESETS,
  COLOR_PALETTE_RECENTS,
  DEFAULT_PRIMARY_COLOR,
  paletteColorCarriesText,
  paletteColorName,
  paletteColorsWithText,
} from "@/src/shared/appearance/color-palette"
export type { PaletteColor } from "@/src/shared/appearance/color-palette"
export {
  handleRecentColorsStorageChange,
  recentColorsServerSnapshot,
  recentColorsSnapshot,
  RECENT_COLORS_LIMIT,
  RECENT_COLORS_STORAGE_KEY,
  rememberRecentColor,
  subscribeToRecentColors,
} from "@/src/shared/appearance/recent-colors"
export {
  APPEARANCE_STYLES,
  DEFAULT_APPEARANCE_STYLE,
  findAppearanceStyle,
  isAppearanceStyleId,
} from "@/src/shared/appearance/style-registry"
export type {
  AppearanceStyle,
  AppearanceStyleId,
} from "@/src/shared/appearance/style-registry"
