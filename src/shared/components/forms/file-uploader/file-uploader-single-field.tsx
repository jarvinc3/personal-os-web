import { FileUploaderAvatar } from "./file-uploader-avatar"
import { FileUploaderSingleImage } from "./file-uploader-single-image"
import type { FileUploaderEntry } from "./file-uploader.types"

type FileUploaderSingleFieldProps = {
  variant: "avatar" | "single-image"
  entry: FileUploaderEntry | null
  limit: number
  isDragging: boolean
  disabled: boolean
  canRemove: boolean
  onPick: () => void
  onRemove: () => void
  onPreview: (entry: FileUploaderEntry) => void
}

/** Las dos variantes que muestran un solo archivo: la marca y la foto ancha. */
export function FileUploaderSingleField({
  variant,
  entry,
  limit,
  isDragging,
  disabled,
  canRemove,
  onPick,
  onRemove,
  onPreview,
}: FileUploaderSingleFieldProps) {
  if (variant === "avatar") {
    return (
      <FileUploaderAvatar
        entry={entry}
        isDragging={isDragging}
        disabled={disabled}
        canRemove={canRemove}
        onPick={onPick}
        onRemove={onRemove}
      />
    )
  }

  return (
    <FileUploaderSingleImage
      entry={entry}
      limit={limit}
      isDragging={isDragging}
      disabled={disabled}
      canRemove={canRemove}
      onPick={onPick}
      onRemove={onRemove}
      onPreview={onPreview}
    />
  )
}
