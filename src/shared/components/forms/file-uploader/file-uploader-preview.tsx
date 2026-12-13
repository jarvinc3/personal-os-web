"use client"

import {
  CheckIcon,
  ReplaceIcon,
  Trash2Icon,
  TriangleAlertIcon,
} from "lucide-react"

import { FileUploaderCategoryIcon } from "./file-uploader-category-icon"
import { FileUploaderItemShell } from "./file-uploader-item-shell"
import { FileUploaderPreviewImage } from "./file-uploader-preview-image"
import { FileUploaderProgressRing } from "./file-uploader-progress"
import { entryIsBusy } from "./lib/file-uploader-items"
import { formatFileSize } from "./lib/file-uploader-categories"
import type { FileUploaderEntry } from "./file-uploader.types"
import { Button } from "@/src/shared/components/ui/button"

type FileUploaderPreviewProps = {
  entry: FileUploaderEntry
  disabled: boolean
  canRemove: boolean
  onPick: () => void
  onRemove: () => void
  onPreview: () => void
}

/** La variante de una imagen a lo ancho: se ve la foto y se cambia o se quita. */
export function FileUploaderPreview({
  entry,
  disabled,
  canRemove,
  onPick,
  onRemove,
  onPreview,
}: FileUploaderPreviewProps) {
  const isBusy = entryIsBusy(entry)

  return (
    <FileUploaderItemShell onRemove={onRemove} className="h-full w-full">
      {(dismiss) => (
        <div className="group relative h-full w-full overflow-hidden rounded-3xl bg-foreground shadow-sm ring-1 ring-border transition-shadow duration-300 hover:shadow-xl motion-reduce:transition-none">
          {entry.previewUrl ? (
            <button
              type="button"
              onClick={onPreview}
              disabled={disabled}
              aria-label={`Ver ${entry.name} a pantalla completa`}
              className="absolute inset-0 cursor-zoom-in focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <FileUploaderPreviewImage
                src={entry.previewUrl}
                alt={entry.name}
                sizes="(min-width: 640px) 60vw, 100vw"
                className="transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </button>
          ) : (
            <FileUploaderCategoryIcon category={entry.category} />
          )}

          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          <span className="absolute top-3 left-3 flex max-w-[70%] items-center gap-2 rounded-full bg-card py-1 pr-3 pl-1 text-xs font-medium shadow-lg ring-1 ring-border">
            <span className="relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full">
              <FileUploaderCategoryIcon
                category={entry.category}
                iconClassName="size-3.5"
              />
            </span>
            <span className="truncate">{entry.name}</span>
          </span>

          {entry.status === "done" ? (
            <span className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full bg-success text-white shadow-lg motion-safe:animate-[file-upload-pop_0.5s_ease-out]">
              <CheckIcon aria-hidden className="size-4" />
            </span>
          ) : null}

          {isBusy ? (
            <span className="absolute inset-0 flex items-center justify-center bg-foreground/50 backdrop-blur-[2px]">
              <FileUploaderProgressRing value={entry.progress} size={84} />
            </span>
          ) : null}

          {entry.status === "error" && entry.error ? (
            <span className="text-destructive-foreground absolute inset-x-3 top-1/2 flex -translate-y-1/2 items-center justify-center gap-2 rounded-2xl bg-destructive px-3 py-2 text-xs font-medium shadow-lg">
              <TriangleAlertIcon aria-hidden className="size-4" />
              {entry.error}
            </span>
          ) : null}

          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
            <span className="rounded-full bg-card px-2.5 py-1 text-xs font-medium tabular-nums shadow-md">
              {entry.size === null ? "" : formatFileSize(entry.size)}
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                className="h-10"
                onClick={onPick}
                disabled={disabled}
              >
                <ReplaceIcon aria-hidden className="size-4" />
                Cambiar
              </Button>
              {canRemove ? (
                <Button
                  type="button"
                  variant="destructive"
                  className="h-10"
                  onClick={dismiss}
                  disabled={disabled}
                >
                  <Trash2Icon aria-hidden className="size-4" />
                  Eliminar
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </FileUploaderItemShell>
  )
}
