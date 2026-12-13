import { FileUploaderDropArea } from "./file-uploader-drop-area"
import { FileUploaderEntryTile } from "./file-uploader-entry-tile"
import { FileUploaderGrid } from "./file-uploader-grid"
import type { FileUploaderEntry } from "./file-uploader.types"

type FileUploaderImagesViewProps = {
  entries: readonly FileUploaderEntry[]
  limit: number
  isDragging: boolean
  disabled: boolean
  onPick: () => void
  onRemove: (entry: FileUploaderEntry) => void
  onPreview: (entry: FileUploaderEntry) => void
  canRemoveEntry: (entry: FileUploaderEntry) => boolean
}

/** Variante `multi-image`: una cuadrícula de imágenes con su zona de subida. */
export function FileUploaderImagesView({
  entries,
  limit,
  isDragging,
  disabled,
  onPick,
  onRemove,
  onPreview,
  canRemoveEntry,
}: FileUploaderImagesViewProps) {
  const countLabel = limit > 1 ? ` · ${entries.length}/${limit}` : ""

  return (
    <div className="space-y-4">
      <FileUploaderDropArea
        canAddMore={entries.length < limit}
        limit={limit}
        noun="una imagen"
        title="Arrastra imágenes aquí"
        subtitle={`o toca para añadir${countLabel}`}
        isDragging={isDragging}
        disabled={disabled}
        onPick={onPick}
      />

      {entries.length > 0 ? (
        <FileUploaderGrid>
          {entries.map((entry) => (
            <FileUploaderEntryTile
              key={entry.id}
              entry={entry}
              canRemove={canRemoveEntry(entry)}
              onRemove={() => onRemove(entry)}
              onPreview={() => onPreview(entry)}
            />
          ))}
        </FileUploaderGrid>
      ) : null}
    </div>
  )
}
