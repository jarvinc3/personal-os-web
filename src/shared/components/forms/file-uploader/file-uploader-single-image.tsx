import { FileUploaderDropArea } from "./file-uploader-drop-area"
import { FileUploaderPreview } from "./file-uploader-preview"
import type { FileUploaderEntry } from "./file-uploader.types"

type FileUploaderSingleImageProps = {
  entry: FileUploaderEntry | null
  limit: number
  isDragging: boolean
  disabled: boolean
  canRemove: boolean
  onPick: () => void
  onRemove: () => void
  onPreview: (entry: FileUploaderEntry) => void
}

/** Variante `single-image`: una imagen a lo ancho, o la zona para elegirla. */
export function FileUploaderSingleImage({
  entry,
  limit,
  isDragging,
  disabled,
  canRemove,
  onPick,
  onRemove,
  onPreview,
}: FileUploaderSingleImageProps) {
  return (
    <div className="aspect-[4/3] w-full sm:aspect-video">
      {entry === null ? (
        <FileUploaderDropArea
          canAddMore
          limit={limit}
          noun="la imagen"
          title="Arrastra una imagen aquí"
          subtitle="o toca para elegirla desde tu galería"
          isDragging={isDragging}
          disabled={disabled}
          onPick={onPick}
          motion="float"
        />
      ) : (
        <FileUploaderPreview
          entry={entry}
          disabled={disabled}
          canRemove={canRemove}
          onPick={onPick}
          onRemove={onRemove}
          onPreview={() => onPreview(entry)}
        />
      )}
    </div>
  )
}
