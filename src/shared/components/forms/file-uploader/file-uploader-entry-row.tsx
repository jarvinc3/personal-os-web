import { DownloadIcon, XIcon } from "lucide-react"

import { FileUploaderAudioPlayer } from "./file-uploader-audio-player"
import { FileUploaderCategoryBadge } from "./file-uploader-category-icon"
import { FileUploaderPreviewImage } from "./file-uploader-preview-image"
import {
  FileUploaderProgressBar,
  FileUploaderStatusIcon,
} from "./file-uploader-progress"
import { entryIsBusy } from "./lib/file-uploader-items"
import {
  fileUploaderCategoryLabel,
  formatFileSize,
} from "./lib/file-uploader-categories"
import type { FileUploaderEntry } from "./file-uploader.types"

type FileUploaderEntryRowProps = {
  entry: FileUploaderEntry
  canRemove: boolean
  onRemove: () => void
  onPreview: () => void
}

function downloadEntry(entry: FileUploaderEntry): void {
  if (entry.file === null) {
    return
  }
  const url = URL.createObjectURL(entry.file)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = entry.name
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Tamaño mientras está listo, barra mientras sube y motivo si falló. */
function RowCaption({ entry }: { entry: FileUploaderEntry }) {
  if (entry.status === "error") {
    return <p className="text-xs text-destructive">{entry.error}</p>
  }
  if (entryIsBusy(entry)) {
    return (
      <div className="mt-1.5 flex items-center gap-2">
        <div className="flex-1">
          <FileUploaderProgressBar
            value={entry.progress}
            status={entry.status}
          />
        </div>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {Math.round(entry.progress)}%
        </span>
      </div>
    )
  }
  const size = entry.size === null ? "" : ` · ${formatFileSize(entry.size)}`
  return (
    <p className="text-xs text-muted-foreground">
      {fileUploaderCategoryLabel(entry.category)}
      {size}
    </p>
  )
}

/** Un archivo en la lista: icono, nombre, estado y sus acciones. */
export function FileUploaderEntryRow({
  entry,
  canRemove,
  onRemove,
  onPreview,
}: FileUploaderEntryRowProps) {
  const isBusy = entryIsBusy(entry)
  return (
    <div className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-border bg-card p-2.5 pr-2 shadow-sm transition-all duration-300 ease-out hover:-translate-y-px hover:bg-muted/60 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      {entry.category === "audio" && entry.previewUrl !== null ? (
        <>
          <FileUploaderCategoryBadge category="audio" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="truncate text-sm font-medium">{entry.name}</p>
            <FileUploaderAudioPlayer
              src={entry.previewUrl}
              seed={entry.name}
              name={entry.name}
              isBusy={isBusy}
              progress={entry.progress}
            />
          </div>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={onPreview}
            aria-label={`Ver ${entry.name} a pantalla completa`}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {entry.category === "image" && entry.previewUrl !== null ? (
              <span className="relative size-10 shrink-0 overflow-hidden rounded-xl">
                <FileUploaderPreviewImage
                  src={entry.previewUrl}
                  alt=""
                  sizes="40px"
                />
              </span>
            ) : (
              <FileUploaderCategoryBadge category={entry.category} />
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{entry.name}</p>
              <RowCaption entry={entry} />
            </div>
          </button>

          {entry.status === "done" && entry.file !== null ? (
            <button
              type="button"
              onClick={() => downloadEntry(entry)}
              aria-label={`Descargar ${entry.name}`}
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-90 motion-reduce:transition-none"
            >
              <DownloadIcon aria-hidden className="size-4" />
            </button>
          ) : (
            <FileUploaderStatusIcon status={entry.status} />
          )}
        </>
      )}

      {canRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Quitar ${entry.name}`}
          className="hover:text-destructive-foreground flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive active:scale-90 motion-reduce:transition-none"
        >
          <XIcon aria-hidden className="size-4" />
        </button>
      ) : null}
    </div>
  )
}
