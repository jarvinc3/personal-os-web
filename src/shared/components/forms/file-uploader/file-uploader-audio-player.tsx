"use client"

import { useMemo, useRef, useState } from "react"

import { audioWaveBars, formatAudioTime } from "./lib/file-uploader-categories"
import { FileUploaderProgressRing } from "./file-uploader-progress"
import { cn } from "@/src/shared/lib/utils"
import { PauseIcon, PlayIcon } from "lucide-react"

const WAVE_BAR_COUNT = 28
const PLAY_LABEL = "Reproducir audio"
const PAUSE_LABEL = "Pausar audio"

type FileUploaderAudioPlayerProps = {
  src: string
  /** La misma semilla pinta siempre la misma onda. */
  seed: string
  /** Nombre del archivo, para anunciar qué se reproduce. */
  name: string
  isBusy: boolean
  progress: number
}

export function FileUploaderAudioPlayer({
  src,
  seed,
  name,
  isBusy,
  progress,
}: FileUploaderAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const bars = useMemo(() => audioWaveBars(seed, WAVE_BAR_COUNT), [seed])
  const playedRatio = duration > 0 ? currentTime / duration : 0
  const playbackLabel = `${isPlaying ? PAUSE_LABEL : PLAY_LABEL}: ${name}`
  const PlaybackIcon = isPlaying ? PauseIcon : PlayIcon

  function togglePlayback(): void {
    const audio = audioRef.current
    if (!audio || isBusy) {
      return
    }
    if (audio.paused) {
      void audio.play()
      return
    }
    audio.pause()
  }

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false)
          setCurrentTime(0)
        }}
        onTimeUpdate={(event) =>
          setCurrentTime(event.currentTarget.currentTime)
        }
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
      />

      <div
        className="flex h-8 min-w-0 flex-1 items-center gap-[3px]"
        aria-hidden="true"
      >
        {bars.map((height, index) => {
          const isPlayed = index / bars.length < playedRatio
          return (
            <span
              key={index}
              className={cn(
                "w-[3px] shrink-0 origin-center rounded-full transition-colors duration-200 motion-reduce:transition-none",
                isPlayed ? "bg-foreground" : "bg-border"
              )}
              style={{
                height: `${height}%`,
                animation: isPlaying
                  ? `file-upload-wave 0.9s ease-in-out ${(index % 6) * 0.12}s infinite`
                  : undefined,
              }}
            />
          )
        })}
      </div>

      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
        {formatAudioTime(duration)}
      </span>

      <button
        type="button"
        onClick={togglePlayback}
        disabled={isBusy}
        aria-label={playbackLabel}
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background shadow-md transition-transform duration-200 hover:scale-105 active:scale-90 disabled:opacity-40 motion-reduce:transition-none motion-reduce:hover:scale-100"
      >
        {isBusy ? (
          <FileUploaderProgressRing value={progress} size={16} />
        ) : (
          <PlaybackIcon aria-hidden className="size-4" />
        )}
      </button>
    </div>
  )
}
