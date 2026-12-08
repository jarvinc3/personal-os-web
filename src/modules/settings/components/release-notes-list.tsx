"use client"

import type { ReleaseNotesEntry } from "@/src/shared/constants/release-notes"
import { SparklesIcon } from "lucide-react"

function describeHiddenVersions(count: number): string {
  return count === 1
    ? "Hay 1 versión anterior sin mostrar."
    : `Hay ${count} versiones anteriores sin mostrar.`
}

type ReleaseNotesListProps = {
  entries: readonly ReleaseNotesEntry[]
  olderCount: number
}

export function ReleaseNotesList({
  entries,
  olderCount,
}: ReleaseNotesListProps) {
  return (
    <div className="flex flex-col gap-4">
      {entries.map((entry) => (
        <section key={entry.version} className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-foreground">
            Versión {entry.version}
          </h3>
          <ul className="flex flex-col gap-2">
            {entry.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-2 rounded-md border border-border/30 bg-card p-2 text-sm shadow-sm"
              >
                <SparklesIcon
                  className="mt-0.5 size-4 shrink-0 text-success"
                  aria-hidden
                />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {olderCount > 0 ? (
        <p className="text-xs text-muted-foreground">
          {describeHiddenVersions(olderCount)}
        </p>
      ) : null}
    </div>
  )
}
