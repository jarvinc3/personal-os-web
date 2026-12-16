/**
 * Notas de usuario que alimentan la hoja «Novedades».
 *
 * Se mantiene a mano junto al `CHANGELOG.md`: mismas versiones, mismo orden
 * (la más nueva arriba), pero escritas para quien usa la app. Aquí no va el
 * changelog técnico. Cómo agregarlas: `docs/versionado.md`.
 */
import { RELEASE_NOTES_ARCHIVE } from "./release-notes/entries-archive"
import { RELEASE_NOTES_EARLIER } from "./release-notes/entries-earlier"
import { RELEASE_NOTES_LATEST } from "./release-notes/entries-latest"
import { RELEASE_NOTES_OLDEST } from "./release-notes/entries-oldest"
import type { ReleaseNotesEntry } from "./release-notes/release-notes-entry"

export type { ReleaseNotesEntry } from "./release-notes/release-notes-entry"

export const RELEASE_NOTES: readonly ReleaseNotesEntry[] = [
  ...RELEASE_NOTES_LATEST,
  ...RELEASE_NOTES_EARLIER,
  ...RELEASE_NOTES_OLDEST,
  ...RELEASE_NOTES_ARCHIVE,
]

/** Versión de la app que la hoja compara con la última vista. Sigue a `package.json`. */
export const LATEST_RELEASE_VERSION = RELEASE_NOTES[0].version

/**
 * Texto con el que se escribe una nota que solo cuenta un cambio interno: no se
 * anuncia como novedad, así que la versión queda fuera de la hoja «Novedades».
 */
export const RELEASE_NOTES_QUIET_PREFIX = "Sin cambios visibles"
