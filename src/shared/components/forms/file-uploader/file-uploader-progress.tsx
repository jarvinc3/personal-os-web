import type { FileUploaderStatus } from "./file-uploader.types"
import { cn } from "@/src/shared/lib/utils"
import { CheckIcon, TriangleAlertIcon } from "lucide-react"

type ProgressBarProps = {
  value: number
  status: FileUploaderStatus
}

export function FileUploaderProgressBar({ value, status }: ProgressBarProps) {
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      className="h-1 w-full overflow-hidden rounded-full bg-muted"
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none",
          status === "error" ? "bg-destructive" : "bg-foreground"
        )}
        style={{ width: `${value}%` }}
      />
    </div>
  )
}

type ProgressRingProps = {
  value: number
  size?: number
}

/** Anillo sobre el velo oscuro de la vista previa: blanco para contrastar. */
export function FileUploaderProgressRing({
  value,
  size = 64,
}: ProgressRingProps) {
  const stroke = 4
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-white/30"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
          className="stroke-white transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
        />
      </svg>
      {size >= 40 ? (
        <span className="absolute text-sm font-semibold text-white tabular-nums">
          {Math.round(value)}%
        </span>
      ) : null}
    </div>
  )
}

type StatusProps = {
  status: FileUploaderStatus
}

export function FileUploaderStatusIcon({ status }: StatusProps) {
  switch (status) {
    case "queued":
    case "uploading":
      return (
        <span
          role="img"
          aria-label="Subiendo"
          className="size-4 shrink-0 animate-spin rounded-full border-2 border-muted border-t-foreground motion-reduce:animate-none"
        />
      )
    case "done":
      return (
        <span
          role="img"
          aria-label="Subido"
          className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-white motion-safe:animate-[file-upload-pop_0.5s_ease-out]"
        >
          <CheckIcon aria-hidden className="size-3" />
        </span>
      )
    case "error":
      return (
        <TriangleAlertIcon
          role="img"
          aria-label="Falló la subida"
          className="size-5 shrink-0 text-destructive"
        />
      )
    default: {
      const unhandled: never = status
      throw new Error(`Estado de subida sin icono: ${String(unhandled)}`)
    }
  }
}
