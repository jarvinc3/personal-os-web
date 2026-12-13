import { AudioLinesIcon, FileTextIcon, ImageIcon } from "lucide-react"

import { FileUploaderDropArea } from "./file-uploader-drop-area"
import { FileUploaderEntryRow } from "./file-uploader-entry-row"
import { FileUploaderEntryTile } from "./file-uploader-entry-tile"
import { FileUploaderGrid } from "./file-uploader-grid"
import { FileUploaderSectionHeader } from "./file-uploader-section-header"
import { groupEntries } from "./lib/file-uploader-items"
import type { FileUploaderEntry } from "./file-uploader.types"

type FileUploaderFilesViewProps = {
  entries: readonly FileUploaderEntry[]
  limit: number
  maxSizeMB: number
  isDragging: boolean
  disabled: boolean
  onPick: () => void
  onRemove: (entry: FileUploaderEntry) => void
  onPreview: (entry: FileUploaderEntry) => void
  canRemoveEntry: (entry: FileUploaderEntry) => boolean
}

/** Variante `files`: imágenes en cuadrícula; audio, video y documentos en lista. */
export function FileUploaderFilesView({
  entries,
  limit,
  maxSizeMB,
  isDragging,
  disabled,
  onPick,
  onRemove,
  onPreview,
  canRemoveEntry,
}: FileUploaderFilesViewProps) {
  const groups = groupEntries(entries)
  const countLabel = limit > 1 ? ` · ${entries.length}/${limit}` : ""

  return (
    <div className="space-y-5">
      <FileUploaderDropArea
        canAddMore={entries.length < limit}
        limit={limit}
        noun="un archivo"
        title="Arrastra o toca para subir"
        subtitle={`Máximo ${maxSizeMB} MB por archivo${countLabel}`}
        isDragging={isDragging}
        disabled={disabled}
        onPick={onPick}
      />

      {groups.images.length > 0 ? (
        <div className="space-y-3">
          <FileUploaderSectionHeader
            icon={ImageIcon}
            title="Imágenes"
            count={groups.images.length}
          />
          <FileUploaderGrid>
            {groups.images.map((entry) => (
              <FileUploaderEntryTile
                key={entry.id}
                entry={entry}
                canRemove={canRemoveEntry(entry)}
                onRemove={() => onRemove(entry)}
                onPreview={() => onPreview(entry)}
              />
            ))}
          </FileUploaderGrid>
        </div>
      ) : null}

      {groups.media.length > 0 ? (
        <div className="space-y-3">
          <FileUploaderSectionHeader
            icon={AudioLinesIcon}
            title="Audio y video"
            count={groups.media.length}
          />
          <div className="space-y-2.5">
            {groups.media.map((entry) => (
              <FileUploaderEntryRow
                key={entry.id}
                entry={entry}
                canRemove={canRemoveEntry(entry)}
                onRemove={() => onRemove(entry)}
                onPreview={() => onPreview(entry)}
              />
            ))}
          </div>
        </div>
      ) : null}

      {groups.documents.length > 0 ? (
        <div className="space-y-3">
          <FileUploaderSectionHeader
            icon={FileTextIcon}
            title="Documentos"
            count={groups.documents.length}
          />
          <div className="space-y-2.5">
            {groups.documents.map((entry) => (
              <FileUploaderEntryRow
                key={entry.id}
                entry={entry}
                canRemove={canRemoveEntry(entry)}
                onRemove={() => onRemove(entry)}
                onPreview={() => onPreview(entry)}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
