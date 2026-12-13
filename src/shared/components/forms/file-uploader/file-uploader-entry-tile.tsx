import { CheckIcon, XIcon } from "lucide-react"

import { FileUploaderCategoryIcon } from "./file-uploader-category-icon"
import { FileUploaderItemShell } from "./file-uploader-item-shell"
import { FileUploaderPreviewImage } from "./file-uploader-preview-image"
import { FileUploaderProgressBar } from "./file-uploader-progress"
import { entryIsBusy } from "./lib/file-uploader-items"
import { formatFileSize } from "./lib/file-uploader-categories"
import type { FileUploaderEntry } from "./file-uploader.types"
import { cn } from "@/src/shared/lib/utils"

type FileUploaderEntryTileProps = {
  entry: FileUploaderEntry
  canRemove: boolean
  onRemove: () => void
  onPreview: () => void
}

/** Progreso mientras sube; después, el tamaño del archivo. */
function tileCaption(entry: FileUploaderEntry): string {
  if (entryIsBusy(entry)) {
    return `${Math.round(entry.progress)}%`
  }
  if (entry.size === null) {
    return ""
  }
  return formatFileSize(entry.size)
}

/** Una imagen en cuadrícula: miniatura, progreso, tamaño y quitar. */
export function FileUploaderEntryTile({
  entry,
  canRemove,
  onRemove,
  onPreview,
}: FileUploaderEntryTileProps) {
  const isBusy = entryIsBusy(entry)

  return (
    <FileUploaderItemShell onRemove={onRemove}>
      {(dismiss) => (
        <div className="group relative aspect-square overflow-hidden rounded-2xl bg-muted ring-1 ring-border transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:ring-muted-foreground active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
          {entry.previewUrl ? (
            <button
              type="button"
              onClick={onPreview}
              aria-label={`Ver ${entry.name} a pantalla completa`}
              className="absolute inset-0 cursor-zoom-in focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <FileUploaderPreviewImage
                src={entry.previewUrl}
                alt={entry.name}
                className="transition-transform duration-500 ease-out group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </button>
          ) : (
            <FileUploaderCategoryIcon category={entry.category} />
          )}

          {isBusy ? (
            <span className="pointer-events-none absolute inset-0 overflow-hidden">
              <span className="absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-background/50 to-transparent motion-safe:animate-[file-upload-shimmer_1.3s_linear_infinite]" />
            </span>
          ) : null}
          {entry.status === "error" ? (
            <span className="absolute inset-0 bg-destructive/30" />
          ) : null}

          <span className="absolute right-2 bottom-2 rounded-full bg-foreground/70 px-2 py-0.5 text-[11px] font-medium text-background tabular-nums backdrop-blur-sm">
            {tileCaption(entry)}
          </span>

          {entry.status === "done" ? (
            <span
              role="img"
              aria-label="Subido"
              className="absolute bottom-2 left-2 flex size-5 items-center justify-center rounded-full bg-success text-white shadow motion-safe:animate-[file-upload-pop_0.5s_ease-out]"
            >
              <CheckIcon aria-hidden className="size-3" />
            </span>
          ) : null}

          <div className="absolute inset-x-0 bottom-0">
            <FileUploaderProgressBar
              value={entry.progress}
              status={entry.status}
            />
          </div>

          {canRemove ? (
            <button
              type="button"
              onClick={dismiss}
              aria-label={`Quitar ${entry.name}`}
              className={cn(
                "absolute top-1.5 left-1.5 flex size-7 items-center justify-center rounded-full bg-card text-foreground shadow-md ring-1 ring-border transition-all duration-200",
                "hover:text-destructive-foreground hover:bg-destructive hover:shadow-lg active:scale-90 motion-reduce:transition-none"
              )}
            >
              <XIcon aria-hidden className="size-3.5" />
            </button>
          ) : null}
        </div>
      )}
    </FileUploaderItemShell>
  )
}
