import { cn } from "@/src/shared/lib/utils"
import type { LucideIcon } from "lucide-react"

type FileUploaderSectionHeaderProps = {
  title: string
  count: number
  icon: LucideIcon
}

/** Título de un grupo de archivos, con su cuenta y la línea que lo cierra. */
export function FileUploaderSectionHeader({
  title,
  count,
  icon: Icon,
}: FileUploaderSectionHeaderProps) {
  return (
    <div className="flex items-center gap-2">
      <Icon aria-hidden className="size-4 text-muted-foreground" />
      <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {title}
      </h3>
      <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
        {count}
      </span>
      <span className={cn("h-px flex-1 bg-border")} />
    </div>
  )
}
