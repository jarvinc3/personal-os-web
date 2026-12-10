"use client"

import { CameraIcon, ReplaceIcon, XIcon } from "lucide-react"

import { FileUploaderCategoryIcon } from "./file-uploader-category-icon"
import { FileUploaderItemShell } from "./file-uploader-item-shell"
import { FileUploaderPreviewImage } from "./file-uploader-preview-image"
import { FileUploaderProgressRing } from "./file-uploader-progress"
import { entryIsBusy } from "./lib/file-uploader-items"
import type { FileUploaderEntry } from "./file-uploader.types"
import { cn } from "@/src/shared/lib/utils"

const PICK_LABEL = "Subir una imagen"
const REPLACE_LABEL = "Cambiar la imagen"

type FileUploaderAvatarProps = {
  entry: FileUploaderEntry | null
  isDragging: boolean
  disabled: boolean
  canRemove: boolean
  onPick: () => void
  onRemove: () => void
}

/** Lo que se ve dentro del círculo: la imagen, el icono del tipo o la cámara. */
function AvatarFace({ entry }: { entry: FileUploaderEntry | null }) {
  if (entry === null) {
    return (
      <CameraIcon
        aria-hidden
        className="size-9 text-muted-foreground transition-colors duration-300 group-hover:text-foreground"
      />
    )
  }
  if (entry.previewUrl === null) {
    return <FileUploaderCategoryIcon category={entry.category} />
  }
  return (
    <FileUploaderPreviewImage
      src={entry.previewUrl}
      alt={entry.name}
      sizes="128px"
      className="transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
    />
  )
}

type AvatarCircleProps = {
  entry: FileUploaderEntry | null
  isDragging: boolean
  disabled: boolean
  onPick: () => void
}

/**
 * El círculo que se toca. La imagen se pinta en `FileUploaderPreviewImage`,
 * donde se engancha el recorte cuando llegue.
 */
function AvatarCircle({
  entry,
  isDragging,
  disabled,
  onPick,
}: AvatarCircleProps) {
  const isBusy = entry !== null && entryIsBusy(entry)

  return (
    <button
      type="button"
      onClick={onPick}
      disabled={disabled}
      aria-label={entry === null ? PICK_LABEL : REPLACE_LABEL}
      className={cn(
        "relative flex size-28 items-center justify-center overflow-hidden rounded-full bg-muted ring-1 ring-border sm:size-32",
        "transition-all duration-300 ease-out motion-reduce:transition-none",
        "hover:shadow-lg hover:ring-2 hover:ring-muted-foreground",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
        "enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-50",
        isDragging && "scale-105 ring-2 ring-foreground"
      )}
    >
      <AvatarFace entry={entry} />

      {isBusy ? null : (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-foreground/0 text-background opacity-0 transition-all duration-300 group-hover:bg-foreground/40 group-hover:opacity-100">
          <CameraIcon aria-hidden className="size-7" />
        </span>
      )}

      {isBusy && entry !== null ? (
        <span className="absolute inset-0 flex items-center justify-center bg-foreground/50 backdrop-blur-[2px]">
          <FileUploaderProgressRing value={entry.progress} size={72} />
        </span>
      ) : null}
    </button>
  )
}

/** La variante de una marca: el círculo, la insignia de la esquina y quitar. */
export function FileUploaderAvatar({
  entry,
  isDragging,
  disabled,
  canRemove,
  onPick,
  onRemove,
}: FileUploaderAvatarProps) {
  const isBusy = entry !== null && entryIsBusy(entry)
  const BadgeIcon = entry === null ? CameraIcon : ReplaceIcon

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="group relative">
        <AvatarCircle
          entry={entry}
          isDragging={isDragging}
          disabled={disabled}
          onPick={onPick}
        />

        {isBusy ? null : (
          <span
            aria-hidden
            className="pointer-events-none absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-full bg-foreground text-background shadow-md ring-2 ring-background transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none"
          >
            <BadgeIcon className="size-4" />
          </span>
        )}

        {canRemove && !isBusy ? (
          <FileUploaderItemShell
            onRemove={onRemove}
            className="absolute -top-1 -left-1"
          >
            {(dismiss) => (
              <button
                type="button"
                onClick={dismiss}
                aria-label="Quitar la imagen"
                className="text-destructive-foreground flex size-8 items-center justify-center rounded-full bg-destructive shadow-md ring-2 ring-background transition-all duration-200 hover:shadow-lg active:scale-90 motion-reduce:transition-none"
              >
                <XIcon aria-hidden className="size-4" />
              </button>
            )}
          </FileUploaderItemShell>
        ) : null}
      </div>

      {entry?.status === "error" && entry.error ? (
        <p className="text-xs text-destructive">{entry.error}</p>
      ) : null}
    </div>
  )
}
