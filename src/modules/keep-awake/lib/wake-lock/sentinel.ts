import type { WakeLockHandle } from "@/src/modules/keep-awake/types/wake-lock.types"

type WakeLockSentinelOptions = {
  requestWakeLock: () => Promise<WakeLockHandle>
  onReleased: () => void
}

export type WakeLockSentinel = {
  attach: (handle: WakeLockHandle) => void
  detach: (release: boolean) => Promise<void>
  request: () => Promise<WakeLockHandle>
  isHeld: () => boolean
}

export function createWakeLockSentinel({
  requestWakeLock,
  onReleased,
}: WakeLockSentinelOptions): WakeLockSentinel {
  let current: WakeLockHandle | null = null
  let releaseListener: (() => void) | null = null

  function attach(handle: WakeLockHandle) {
    current = handle
    releaseListener = () => {
      if (current !== handle) {
        return
      }
      current = null
      onReleased()
    }
    handle.addEventListener("release", releaseListener)
  }

  async function detach(release: boolean) {
    const handle = current
    current = null
    if (!handle) {
      return
    }
    if (releaseListener && handle.removeEventListener) {
      handle.removeEventListener("release", releaseListener)
    }
    releaseListener = null
    if (release && !handle.released) {
      // El navegador puede haber soltado el bloqueo por su cuenta y hacer
      // rechazar `release()`: la sesión continúa igual.
      await Promise.allSettled([handle.release()])
    }
  }

  async function request() {
    const handle = await requestWakeLock()
    attach(handle)
    return handle
  }

  return {
    attach,
    detach,
    request,
    isHeld: () => current !== null,
  }
}
