import { XIcon, TriangleAlertIcon } from "lucide-react"

type FileUploaderNoticeProps = {
  message: string
  onDismiss: () => void
}

/** Aviso de un archivo rechazado; se cierra solo y también a mano. */
export function FileUploaderNotice({
  message,
  onDismiss,
}: FileUploaderNoticeProps) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-2 rounded-2xl bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive ring-1 ring-destructive/30"
    >
      <span className="flex items-center gap-2">
        <TriangleAlertIcon aria-hidden className="size-4 shrink-0" />
        {message}
      </span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Cerrar aviso"
        className="flex size-7 items-center justify-center rounded-full transition-colors hover:bg-destructive/15 active:scale-90 motion-reduce:transition-none"
      >
        <XIcon aria-hidden className="size-3.5" />
      </button>
    </div>
  )
}
