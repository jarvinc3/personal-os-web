"use client"

import { Fragment, type ReactNode } from "react"

type PlanningCaptionProps = {
  parts: readonly (ReactNode | null | undefined)[]
}

/** Joins the pieces of a progress-card caption with ` · `, skipping empty ones. */
export function PlanningCaption({ parts }: PlanningCaptionProps) {
  const visible = parts.filter(
    (part) => part !== null && part !== undefined && part !== ""
  )
  return (
    <>
      {visible.map((part, index) => (
        <Fragment key={index}>
          {index > 0 ? " · " : null}
          {part}
        </Fragment>
      ))}
    </>
  )
}
