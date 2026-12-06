/**
 * Memoria por pestaña en `sessionStorage`: recuerda la última pestaña activa de
 * una ruta aunque el usuario recargue o vuelva desde otra pantalla.
 */
const TAB_MEMORY_PREFIX = "personal-os:tab:"

type TabMemoryInput = {
  pathname: string
  persistKey: string
}

type TabMemoryWriteInput = TabMemoryInput & {
  value: string
}

function tabMemoryKey({ pathname, persistKey }: TabMemoryInput): string {
  return `${TAB_MEMORY_PREFIX}${pathname}:${persistKey}`
}

function reportTabStorageFailure(
  action: "read" | "write",
  error: unknown
): void {
  if (process.env.NODE_ENV !== "development") {
    return
  }
  console.warn(`[tabs] sessionStorage ${action} failed: ${String(error)}`)
}

export function readTabMemory({
  pathname,
  persistKey,
}: TabMemoryInput): string | null {
  try {
    return sessionStorage.getItem(tabMemoryKey({ pathname, persistKey }))
  } catch (error) {
    reportTabStorageFailure("read", error)
    return null
  }
}

export function writeTabMemory({
  pathname,
  persistKey,
  value,
}: TabMemoryWriteInput): void {
  try {
    sessionStorage.setItem(tabMemoryKey({ pathname, persistKey }), value)
  } catch (error) {
    reportTabStorageFailure("write", error)
  }
}
