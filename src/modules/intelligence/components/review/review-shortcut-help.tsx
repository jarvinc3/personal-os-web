import { REVIEW_SHORTCUT_HELP } from "@/src/modules/intelligence/lib/review/review-shortcuts"

export function ReviewShortcutHelp() {
  return (
    <div
      className="flex flex-wrap items-center gap-x-3 gap-y-1"
      aria-label="Atajos de teclado"
    >
      {REVIEW_SHORTCUT_HELP.map((shortcut) => (
        <span
          key={shortcut.key}
          className="inline-flex items-center gap-1 text-xs text-muted-foreground"
        >
          <kbd className="rounded border border-border bg-muted px-1.5 font-mono text-[0.7rem] leading-5">
            {shortcut.key}
          </kbd>
          {shortcut.label}
        </span>
      ))}
    </div>
  )
}
