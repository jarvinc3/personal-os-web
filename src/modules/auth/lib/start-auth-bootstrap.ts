import { queryClient } from "@/src/config/query-client"
import { getSupabaseBrowserClient } from "@/src/config/supabase/client"
import { shouldHydrateStoredSession } from "@/src/modules/auth/lib/auth-bootstrap-state"
import { resolveAuthStateChangeDecision } from "@/src/modules/auth/lib/auth-state-change"
import { establishAuthenticatedSession } from "@/src/modules/auth/lib/establish-auth-session"
import { PROFILE_QUERY_KEY } from "@/src/modules/auth/lib/hydrate-auth-user"
import { mapSupabaseSession } from "@/src/modules/auth/services/supabase-auth.service"
import { authEvents } from "@/src/shared/events/auth-events"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { useAppStore } from "@/src/shared/store/app-store"
import type { AuthChangeEvent, Session } from "@supabase/supabase-js"
import type { RefObject } from "react"

const AUTH_CALLBACK_DEFER_MS = 0
const BOOTSTRAP_FALLBACK_MS = 3_000

type AuthBootstrapRefs = {
  inFlight: RefObject<Promise<void> | null>
  bootstrapped: RefObject<boolean>
  initialScheduled: RefObject<boolean>
}

type StartAuthBootstrapInput = {
  supabase: ReturnType<typeof getSupabaseBrowserClient>
  refs: AuthBootstrapRefs
  onBootstrapped: () => void
  onSessionError: () => void
}

async function resolveSessionBootstrap(session: Session | null): Promise<void> {
  if (!session) {
    useAppStore.getState().clearAuthState()
    return
  }

  if (!shouldHydrateStoredSession(window.location.pathname)) {
    return
  }

  await establishAuthenticatedSession(session)
}

type AuthStateChangeActions = {
  markBootstrapped: () => void
  runBootstrap: (session: Session | null) => Promise<void>
  scheduleDeferred: (task: () => Promise<void>) => void
  scheduleInitial: (session: Session | null) => void
  clearSession: () => void
  clearSessionIfMounted: () => void
}

function applyAuthStateChange({
  event,
  session,
  actions,
}: {
  event: AuthChangeEvent
  session: Session | null
  actions: AuthStateChangeActions
}): void {
  const decision = resolveAuthStateChangeDecision({
    event,
    session,
    currentUser: useAppStore.getState().user,
  })

  switch (decision.kind) {
    case "clear-session":
      actions.clearSession()
      actions.markBootstrapped()
      return
    case "initial-session":
      actions.scheduleInitial(decision.session)
      return
    case "keep-session":
      useAppStore.getState().setAuthState({
        session: mapSupabaseSession(decision.session),
        user: decision.user,
      })
      return
    case "establish-session":
      actions.scheduleDeferred(async () => {
        try {
          await actions.runBootstrap(decision.session)
        } catch {
          actions.clearSessionIfMounted()
        }
      })
      return
    case "clear":
      actions.clearSession()
      return
    default: {
      const unhandledDecision: never = decision
      throw new Error(
        `Decisión de sesión no manejada: ${String(unhandledDecision)}`
      )
    }
  }
}

type BootstrapRunner = {
  runBootstrap: (session: Session | null) => Promise<void>
  markBootstrapped: () => void
  clearSessionIfMounted: () => void
}

/** Respaldo del primer montaje: pide la sesión guardada y cierra el gate. */
async function runFallbackBootstrap(
  supabase: StartAuthBootstrapInput["supabase"],
  runner: BootstrapRunner
): Promise<void> {
  try {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession()

    if (error) {
      throw error
    }

    await runner.runBootstrap(session)
  } catch {
    runner.clearSessionIfMounted()
  } finally {
    runner.markBootstrapped()
  }
}

/**
 * Arranca el bootstrap de sesión y devuelve cómo detenerlo. Vive fuera del hook
 * para que el efecto solo monte y desmonte: los refs cruzan el desmontaje a
 * propósito, así un doble montaje no repite la sesión inicial.
 */
export function startAuthBootstrap({
  supabase,
  refs,
  onBootstrapped,
  onSessionError,
}: StartAuthBootstrapInput): () => void {
  let isMounted = true

  const markBootstrapped = () => {
    if (!isMounted || refs.bootstrapped.current) {
      return
    }
    refs.bootstrapped.current = true
    onBootstrapped()
  }

  const runBootstrap = async (session: Session | null) => {
    if (refs.inFlight.current) {
      await refs.inFlight.current
      return
    }

    const task = resolveSessionBootstrap(session).finally(() => {
      refs.inFlight.current = null
    })
    refs.inFlight.current = task
    await task
  }

  const clearSessionIfMounted = () => {
    if (isMounted) {
      onSessionError()
    }
  }

  const clearSession = () => {
    onSessionError()
    void queryClient.removeQueries({ queryKey: PROFILE_QUERY_KEY })
  }

  const scheduleDeferred = (task: () => Promise<void>) => {
    setTimeout(() => {
      if (!isMounted) {
        return
      }
      void task().finally(markBootstrapped)
    }, AUTH_CALLBACK_DEFER_MS)
  }

  const scheduleInitial = (session: Session | null) => {
    if (refs.initialScheduled.current) {
      return
    }
    refs.initialScheduled.current = true

    scheduleDeferred(async () => {
      try {
        await runBootstrap(session)
      } catch {
        clearSessionIfMounted()
      }
    })
  }

  const fallbackTimer = setTimeout(() => {
    if (
      !isMounted ||
      refs.bootstrapped.current ||
      refs.initialScheduled.current
    ) {
      return
    }

    void runFallbackBootstrap(supabase, {
      runBootstrap,
      markBootstrapped,
      clearSessionIfMounted,
    })
  }, BOOTSTRAP_FALLBACK_MS)

  const unsubscribeUnauthorized = authEvents.onUnauthorized(() => {
    if (!isMounted) {
      return
    }
    clearSession()
    void supabase.auth.signOut()
    appToast.info({
      text1: "Sesión expirada",
      text2: "Inicia sesión de nuevo para continuar.",
    })
  })

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    if (!isMounted) {
      return
    }

    applyAuthStateChange({
      event,
      session,
      actions: {
        markBootstrapped,
        runBootstrap,
        scheduleDeferred,
        scheduleInitial,
        clearSession,
        clearSessionIfMounted,
      },
    })
  })

  return () => {
    isMounted = false
    clearTimeout(fallbackTimer)
    unsubscribeUnauthorized()
    subscription.unsubscribe()
  }
}
