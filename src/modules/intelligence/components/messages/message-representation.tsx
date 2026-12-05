import { cn } from "@/src/shared/lib/utils"

type MessageRepresentationProps = {
  title: string
  description?: string
  value: string | null | undefined
  scrolls?: boolean
}

export function MessageRepresentation({
  title,
  description,
  value,
  scrolls = false,
}: MessageRepresentationProps) {
  return (
    <section className="flex flex-col gap-1">
      <h4 className="text-xs font-medium text-muted-foreground">{title}</h4>
      {description ? (
        <p className="text-xs text-muted-foreground">{description}</p>
      ) : null}
      <pre
        className={cn(
          "rounded-lg bg-muted p-3 font-sans text-sm wrap-break-word whitespace-pre-wrap",
          scrolls && "max-h-80 overflow-auto"
        )}
      >
        {value || "No disponible"}
      </pre>
    </section>
  )
}
