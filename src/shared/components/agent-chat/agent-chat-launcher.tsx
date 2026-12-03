"use client"

import { SparklesIcon } from "lucide-react"
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { Button } from "@/src/shared/components/ui/button"
import { cn } from "@/src/shared/lib/utils"

export type AgentChatLaunchOptions = {
  suggestionId?: string
}

type AgentChatLaunch = (options?: AgentChatLaunchOptions) => void
type AgentChatRegister = (launch: AgentChatLaunch) => () => void

type AgentChatLauncherValue = {
  available: boolean
  launch: AgentChatLaunch
  register: AgentChatRegister
  /** El host avisa cuando el chat está abierto para que el tab bar se transforme. */
  isOpen: boolean
  setOpen: (open: boolean) => void
  /** Hueco del tab bar donde el overlay monta el composer. */
  composerSlot: HTMLElement | null
  registerComposerSlot: (element: HTMLElement | null) => void
  /** Alto del dock (composer incluido) para que el panel no lo tape. */
  dockHeight: number
  setDockHeight: (height: number) => void
}

const AgentChatLauncherContext = createContext<AgentChatLauncherValue | null>(
  null
)

const MISSING_PROVIDER = "AgentChatLauncherProvider is missing"

/**
 * Fuera del shell autenticado no hay host del agente: los controles se ocultan
 * con `available: false`. Si alguien intenta usarlo igual, falla en el acto en
 * vez de simular que abrió el overlay.
 */
const UNAVAILABLE_LAUNCHER: AgentChatLauncherValue = {
  available: false,
  launch: () => {
    throw new Error(MISSING_PROVIDER)
  },
  register: () => {
    throw new Error(MISSING_PROVIDER)
  },
  isOpen: false,
  setOpen: () => {},
  composerSlot: null,
  registerComposerSlot: () => {},
  dockHeight: 0,
  setDockHeight: () => {},
}

/**
 * El shell pide abrir el overlay y el host de Inteligencia registra cómo.
 * Así el tab bar, el FAB y las hojas no importan el feature.
 */
export function AgentChatLauncherProvider({
  children,
}: {
  children: ReactNode
}) {
  const [launcher, setLauncher] = useState<AgentChatLaunch | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [composerSlot, setComposerSlot] = useState<HTMLElement | null>(null)
  const [dockHeight, setDockHeightState] = useState(0)
  const pending = useRef<AgentChatLaunchOptions | null>(null)

  const register = useCallback<AgentChatRegister>((next) => {
    setLauncher(() => next)
    const queued = pending.current
    if (queued) {
      pending.current = null
      next(queued)
    }
    return () => {
      setLauncher((current: AgentChatLaunch | null) =>
        current === next ? null : current
      )
    }
  }, [])

  const launch = useCallback<AgentChatLaunch>(
    (options) => {
      if (launcher) {
        launcher(options)
        return
      }
      pending.current = options ?? {}
    },
    [launcher]
  )

  const setDockHeight = useCallback((height: number) => {
    setDockHeightState((current) => (current === height ? current : height))
  }, [])

  const value = useMemo(
    () => ({
      available: launcher !== null,
      launch,
      register,
      isOpen,
      setOpen: setIsOpen,
      composerSlot,
      registerComposerSlot: setComposerSlot,
      dockHeight,
      setDockHeight,
    }),
    [
      launch,
      launcher,
      register,
      isOpen,
      composerSlot,
      dockHeight,
      setDockHeight,
    ]
  )

  return (
    <AgentChatLauncherContext.Provider value={value}>
      {children}
    </AgentChatLauncherContext.Provider>
  )
}

export function useAgentChatLauncher(): AgentChatLauncherValue {
  return useContext(AgentChatLauncherContext) ?? UNAVAILABLE_LAUNCHER
}

export function AgentChatTriggerButton({
  label = "Preguntar al agente",
  className,
  withLabel = false,
}: {
  label?: string
  className?: string
  withLabel?: boolean
}) {
  const { available, launch } = useAgentChatLauncher()

  if (!available) {
    return null
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={withLabel ? "default" : "icon-sm"}
      aria-label={label}
      data-agent-chat-opener=""
      onClick={(event) => {
        event.currentTarget.focus()
        launch()
      }}
      className={cn(withLabel && "w-full", className)}
    >
      <SparklesIcon />
      {withLabel ? label : null}
    </Button>
  )
}
