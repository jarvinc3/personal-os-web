import { cn } from "@/src/shared/lib/utils"

type MessageRepresentationProps = {
  title: string
  description?: string
  value: string | null | undefined
  /** Cuerpos largos o crudos se leen en su propia caja, sin estirar la hoja. */
  scrolls?: boolean
}

/** One of the three text versions of the message. */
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
