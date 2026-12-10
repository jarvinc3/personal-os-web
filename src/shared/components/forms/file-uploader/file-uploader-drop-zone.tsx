import { cn } from "@/src/shared/lib/utils"
import { UploadIcon } from "lucide-react"

type FileUploaderDropZoneProps = {
  isDragging: boolean
  disabled: boolean
  title: string
  subtitle: string
  onPick: () => void
  /** La variante de una imagen flota cuando está vacía. */
  motion?: "float" | "none"
  className?: string
}

/** La zona de subida: botón para teclado y toque, y destino del arrastre. */
export function FileUploaderDropZone({
  isDragging,
  disabled,
  title,
  subtitle,
  onPick,
  motion = "none",
  className,
}: FileUploaderDropZoneProps) {
  return (
    <button
      type="button"
      onClick={onPick}
      disabled={disabled}
      className={cn(
        "group flex w-full flex-col items-center justify-center gap-2 rounded-3xl border border-dashed px-5 py-8 text-center sm:py-12",
        "transition-all duration-300 ease-out motion-reduce:transition-none",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "enabled:active:scale-[0.98]",
        isDragging
          ? "scale-[1.01] border-foreground bg-muted shadow-lg"
          : "border-border bg-card hover:-translate-y-0.5 hover:border-muted-foreground hover:bg-muted hover:shadow-md",
        className
      )}
    >
      <span
        className={cn(
          "mb-1 flex size-12 items-center justify-center rounded-2xl bg-foreground text-background shadow-md transition-all duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none",
          isDragging
            ? "-translate-y-1 shadow-lg"
            : "group-hover:-translate-y-1 group-hover:shadow-lg group-active:scale-95",
          motion === "float" && !isDragging
            ? "motion-safe:animate-[file-upload-float_3s_ease-in-out_infinite]"
            : null
        )}
      >
        <UploadIcon aria-hidden className="size-5" />
      </span>
      <span className="text-sm font-semibold sm:text-base">
        {isDragging ? "Suelta aquí" : title}
      </span>
      <span className="text-xs text-muted-foreground sm:text-sm">
        {subtitle}
      </span>
    </button>
  )
}
