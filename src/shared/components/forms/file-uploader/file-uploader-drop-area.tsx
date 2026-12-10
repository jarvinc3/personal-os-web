import { FileUploaderDropZone } from "./file-uploader-drop-zone"

type FileUploaderDropAreaProps = {
  canAddMore: boolean
  limit: number
  noun: string
  title: string
  subtitle: string
  isDragging: boolean
  disabled: boolean
  onPick: () => void
  motion?: "float" | "none"
}

/**
 * La zona de subida o, cuando ya no cabe otro archivo, la nota del límite con
 * cómo liberarlo.
 */
export function FileUploaderDropArea({
  canAddMore,
  limit,
  noun,
  title,
  subtitle,
  isDragging,
  disabled,
  onPick,
  motion = "none",
}: FileUploaderDropAreaProps) {
  if (canAddMore) {
    return (
      <FileUploaderDropZone
        isDragging={isDragging}
        disabled={disabled}
        title={title}
        subtitle={subtitle}
        onPick={onPick}
        motion={motion}
      />
    )
  }

  return (
    <p className="rounded-2xl bg-muted px-4 py-3 text-center text-xs text-muted-foreground">
      Límite alcanzado ({limit}). Quita {noun} para añadir otro.
    </p>
  )
}
