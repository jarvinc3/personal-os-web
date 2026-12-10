"use client"

import { useState } from "react"
import { CodeIcon, EyeIcon, RotateCcwIcon, ShuffleIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/shared/components/ui/card"

import type { ChartGalleryVariant } from "@/src/modules/galleries/chart-gallery/catalog/types"

type ChartDemoCardProps = {
  variant: ChartGalleryVariant
}

/** One chart variant with replay, data change and the code that builds it. */
export function ChartDemoCard({ variant }: ChartDemoCardProps) {
  const [replayKey, setReplayKey] = useState(0)
  const [dataVersion, setDataVersion] = useState(0)
  const [showCode, setShowCode] = useState(false)

  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>{variant.label}</CardTitle>
        <CardAction>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={showCode ? "Ocultar código" : "Ver código"}
            aria-pressed={showCode}
            onClick={() => setShowCode((current) => !current)}
          >
            {showCode ? <EyeIcon /> : <CodeIcon />}
            {showCode ? "Ocultar" : "Código"}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex min-h-56 min-w-0 items-center justify-center overflow-hidden">
        {variant.render({ replayKey, dataVersion })}
      </CardContent>
      {showCode ? (
        <CardContent>
          <pre className="max-h-64 overflow-auto rounded-xl bg-muted p-3 text-xs leading-relaxed">
            <code>{variant.code}</code>
          </pre>
        </CardContent>
      ) : null}
      <CardFooter className="gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-1"
          aria-label={`Repetir ${variant.label}`}
          onClick={() => setReplayKey((current) => current + 1)}
        >
          <RotateCcwIcon />
          Repetir
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-1"
          aria-label={`Cambiar datos de ${variant.label}`}
          onClick={() => {
            setDataVersion((current) => current + 1)
            setReplayKey((current) => current + 1)
          }}
        >
          <ShuffleIcon />
          Cambiar datos
        </Button>
      </CardFooter>
    </Card>
  )
}
