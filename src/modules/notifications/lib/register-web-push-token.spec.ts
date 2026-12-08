import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { urlBase64ToUint8Array } from "@/src/modules/notifications/lib/push-subscription"
import { registerWebPushTokenWithApi } from "./register-web-push-token.ts"

const VAPID_PUBLIC_KEY = "AQIDBA"
const PUSH_SUBSCRIPTION = {
  endpoint: "https://push.test/x",
  keys: { p256dh: "p256dh-key", auth: "auth-key" },
}

type RecordedCall = {
  url: string
  init: RequestInit | undefined
}

type PushSubscriptionStub = {
  toJSON: () => typeof PUSH_SUBSCRIPTION
}

type FetchRecorder = {
  /** Llamadas que el doble registró hasta ahora. */
  recordedCalls: () => RecordedCall[]
}

describe("registerWebPushTokenWithApi", () => {
  it("no registra nada donde el navegador no ofrece push", async () => {
    assert.deepEqual(await registerWebPushTokenWithApi(), {
      ok: false,
      reason: "unsupported",
    })
  })
})

describe("registerWebPushTokenWithApi en un navegador con push", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>
  let trackedChannels: BroadcastChannel[] = []
  const originalFetch = globalThis.fetch

  before(async () => {
    trackedChannels = installBroadcastChannelTracker()
    dom = await installTestDom()
  })

  after(async () => {
    globalThis.fetch = originalFetch
    delete process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
    // El cliente de Supabase abre un canal de pestañas que deja vivo el proceso.
    for (const channel of trackedChannels) {
      channel.close()
    }
    await dom?.cleanup()
  })

  it("pide permiso de avisos antes de registrar el token", async () => {
    installPushSupport("default")

    assert.deepEqual(await registerWebPushTokenWithApi(), {
      ok: false,
      reason: "permission-denied",
    })
  })

  it("avisa cuando falta la clave VAPID del servidor", async () => {
    installPushSupport("granted")
    delete process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY

    assert.deepEqual(await registerWebPushTokenWithApi(), {
      ok: false,
      reason: "vapid-not-configured",
    })
  })

  it("avisa cuando el service worker no se registra", async () => {
    prepareRegistration()

    assert.deepEqual(await registerWebPushTokenWithApi(), {
      ok: false,
      reason: "service-worker-unavailable",
    })
  })

  it("registra la suscripción nueva del navegador", async () => {
    const subscription = { toJSON: () => PUSH_SUBSCRIPTION }
    let requestedKey: unknown
    prepareRegistration({
      getSubscription: async () => null,
      subscribe: async (options?: PushSubscriptionOptionsInit) => {
        requestedKey = options?.applicationServerKey
        return subscription
      },
    })
    const fetchRecorder = installFetchStub()

    const registrationResult = await registerWebPushTokenWithApi()
    const token = JSON.stringify(PUSH_SUBSCRIPTION)
    const [call] = fetchRecorder.recordedCalls()

    assert.deepEqual(registrationResult, { ok: true, token })
    assert.deepEqual(
      [...urlBase64ToUint8Array(VAPID_PUBLIC_KEY)],
      [...(requestedKey as Uint8Array)]
    )
    assert.equal(fetchRecorder.recordedCalls().length, 1)
    assert.ok(call)
    assert.match(String(call.url), /\/notifications\/push-tokens$/)
    assert.deepEqual(JSON.parse(String(call.init?.body)), {
      platform: "web",
      token,
    })
  })

  it("reusa la suscripción que el navegador ya tenía", async () => {
    const subscription = { toJSON: () => PUSH_SUBSCRIPTION }
    let subscribed = 0
    prepareRegistration({
      getSubscription: async () => subscription,
      subscribe: async () => {
        subscribed += 1
        return subscription
      },
    })
    installFetchStub()

    const registrationResult = await registerWebPushTokenWithApi()

    assert.equal(registrationResult.ok, true)
    assert.equal(subscribed, 0)
  })

  it("explica cuándo el navegador no tiene servicio de push", async () => {
    prepareRegistration({
      getSubscription: async () => null,
      subscribe: async () => {
        throw Object.assign(new Error("Registration failed"), {
          name: "AbortError",
        })
      },
    })

    assert.deepEqual(await registerWebPushTokenWithApi(), {
      ok: false,
      reason: "push-service-unavailable",
    })
  })

  it("no oculta un fallo desconocido del registro", async () => {
    prepareRegistration({
      getSubscription: async () => {
        throw new Error("storage bloqueado")
      },
      subscribe: async () => ({ toJSON: () => PUSH_SUBSCRIPTION }),
    })

    assert.deepEqual(await registerWebPushTokenWithApi(), {
      ok: false,
      reason: "unknown",
    })
  })

  function prepareRegistration(pushManager?: {
    getSubscription: () => Promise<PushSubscriptionStub | null>
    subscribe: (
      options?: PushSubscriptionOptionsInit
    ) => Promise<PushSubscriptionStub>
  }): void {
    installPushSupport("granted")
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY = VAPID_PUBLIC_KEY
    Object.defineProperty(globalThis.navigator, "serviceWorker", {
      configurable: true,
      value: {
        register: async () => (pushManager ? { pushManager } : null),
      },
    })
  }

  function installFetchStub(): FetchRecorder {
    const calls: RecordedCall[] = []
    globalThis.fetch = (async (
      input: RequestInfo | URL,
      init?: RequestInit
    ) => {
      calls.push({ url: String(input), init })
      return new Response(JSON.stringify({ data: { ok: true } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    }) as typeof fetch

    return { recordedCalls: () => [...calls] }
  }
})

function installBroadcastChannelTracker(): BroadcastChannel[] {
  const channels: BroadcastChannel[] = []
  const OriginalBroadcastChannel = globalThis.BroadcastChannel

  globalThis.BroadcastChannel = class TrackedBroadcastChannel
    extends OriginalBroadcastChannel
    implements BroadcastChannel
  {
    constructor(name: string) {
      super(name)
      channels.push(this)
    }
  }

  return channels
}

function installPushSupport(permission: NotificationPermission): void {
  const browserWindow = globalThis.window as unknown as Record<string, unknown>

  Object.defineProperty(browserWindow, "PushManager", {
    configurable: true,
    value: class {},
  })
  Object.defineProperty(browserWindow, "Notification", {
    configurable: true,
    value: { permission },
  })
  Object.defineProperty(globalThis, "Notification", {
    configurable: true,
    value: { permission },
  })
  Object.defineProperty(globalThis.navigator, "serviceWorker", {
    configurable: true,
    value: {},
  })
}
