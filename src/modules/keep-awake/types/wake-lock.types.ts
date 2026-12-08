export type { KeepAwakePhase } from "@/src/modules/keep-awake/lib/session-status"

export type WakeLockNavigator = Navigator & {
  wakeLock?: WakeLock
}

export type DocumentPipWindow = Window & {
  documentPictureInPicture?: DocumentPictureInPicture
}

export type WakeLockHandle = {
  released: boolean
  release: () => Promise<void>
  addEventListener: (type: "release", listener: () => void) => void
  removeEventListener?: (type: "release", listener: () => void) => void
}

export type ActivateOptions = {
  durationMs?: number
}
