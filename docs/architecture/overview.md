# Arquitectura — overview

**Personal OS web** es un cliente Next.js 16 (App Router) + React 19. No es el backend ni la app React Native.

```text
Browser  →  proxy.ts (sesión Supabase)
         →  app/(auth) | (app)
         →  src/modules/*  +  src/shared  +  src/providers
         →  Nest API  (NEXT_PUBLIC_API_URL + API_PREFIX)
```

## Principios vigentes (producto)

- Multi-usuario: el API exige JWT; el cliente hidrata `GET /users/me`.
- La IA del back se consume desde Intelligence y desde el overlay global del agente (`?sheet=agent-chat`), con streaming y acciones confirmables.
- Módulos desacoplados en `src/modules/` con chrome compartido ([module-conventions.md](./module-conventions.md)).
- La conexión y sincronización de Gmail se opera desde Intelligence; las reglas y el contrato viven en el backend.

## Stack de este repo (VERIFICADO)

| Capa            | Tecnología                                                                  |
| --------------- | --------------------------------------------------------------------------- |
| Framework       | Next.js 16, React 19, Turbopack (`pnpm dev`)                                |
| Auth            | `@supabase/ssr` + `@supabase/supabase-js`                                   |
| Datos servidor  | Nest envelope vía `src/config/api-client.ts`                                |
| Estado servidor | TanStack Query                                                              |
| Estado UI       | Zustand `app-store`                                                         |
| Estilos         | Tailwind 4 + componentes en `src/shared/components/ui`                      |
| Tiempo real     | socket.io-client namespace `/notifications`                                 |
| Push            | Web Push + `public/sw.js` + VAPID                                           |
| Errores         | Sentry (cliente, servidor, edge) + `app/error.tsx` y `app/global-error.tsx` |

> [!WARNING]
> **REV-WEB-001** (`CONTEXTO_NO_APLICABLE`) — `docs/project-guide.md` declaraba React Native como cliente principal, Frankfurter FX, parsers regex de email e IMAP. El cliente activo es este Next.js; FX es exchangerate.host en backend; ingestión es LLM. [Registro archivado](../archive/review-register.md)

## Estructura y frontera

Un solo app Next.js. `app/` solo compone rutas; cada feature vive en `src/modules/<slug>/`. Sin packages por feature y sin capas `presentation` / `application` / `infrastructure` / `domain`. Del backend se copia la disciplina de frontera pública (un `index.ts` por módulo y lint que la hace fallar), no el árbol de Nest ni el monorepo.

| Path             | Rol                                     |
| ---------------- | --------------------------------------- |
| `src/providers/` | Query, AuthBootstrap, Theme, AppEffects |
| `src/config/`    | api-client, supabase                    |
| `proxy.ts`       | Refresh de sesión + guards de rutas     |

Papeles de archivo (ruta, screen, cuerpo, UI, regla), nombres, gate/header y capabilities: [module-conventions.md](./module-conventions.md) y [AGENTS.md](../../AGENTS.md). Cada `index.ts` exporta solo la API pública que no es pantalla; otro módulo y `src/shared` importan solo ese `index.ts`, y las screens se importan por ruta directa desde `app/`. `src/shared` no importa features. Finanzas es el único módulo con capabilities.

## Grupos de rutas

| Grupo                        | Layout                               | Auth                                         |
| ---------------------------- | ------------------------------------ | -------------------------------------------- |
| `(auth)`                     | login / verify-email                 | público; login redirige a home si hay sesión |
| `(app)`                      | sidebar + header + KeepAwakeProvider | `proxy.ts` + `useAuthGuard`                  |
| `app/auth/callback/route.ts` | Route Handler                        | intercambio OAuth                            |

`/` redirige a `/home` con sesión y a `/login` sin ella. La landing (Astro) vive en el repo `personal-os-landing`; aquí solo quedan redirecciones permanentes a sus rutas públicas. Las reglas de redirección están en `src/shared/lib/nav/proxy-routes.ts` y las aplica `proxy.ts`. Los términos y la política de privacidad también son páginas de la landing: la app enlaza `/terms` y `/privacy` desde el alta y desde `Ajustes → Información`, con las rutas nombradas en `LANDING_LEGAL_PATHS` (`src/shared/constants/landing.mjs`).

Rutas protegidas (`isProtectedAppPath`): home, settings, notifications, keep-awake, agenda, projects, health, intelligence, finance y help (y subpaths).

## Providers (árbol)

`app/layout.tsx` (raíz):

1. `QueryProvider`
2. `AuthBootstrapProvider`
3. `ThemeProvider`
4. `AppEffectsProvider` — tema, canal compartido de notificaciones y progreso de IA, registro Web Push (`usePushToken`)
5. Tooltip / Toaster

`app/(app)/layout.tsx`: `TabBarVisibilityProvider` → `AgentChatLauncherProvider` → `SidebarProvider` → `AppSidebar` → `HeaderProvider` → `AppHeader` + `main` → `KeepAwakeProvider` + `PendingAccountDeletionHandler` + `PendingDataWipeHandler` + `ReleaseNotes`; fuera del `main` monta `AgentChatHost`.

Detalle de sesión: [../infrastructure/auth-session.md](../infrastructure/auth-session.md). API: [../infrastructure/api-client.md](../infrastructure/api-client.md).

## Módulos (docs atómicos)

| Área                                      | Doc                                                             |
| ----------------------------------------- | --------------------------------------------------------------- |
| Auth (bootstrap, guards, 401)             | [../modules/auth/](../modules/auth/README.md)                   |
| Notifications (inbox, socket, push)       | [../modules/notifications/](../modules/notifications/README.md) |
| Intelligence (correo, revisión, agente)   | [../modules/intelligence/](../modules/intelligence/README.md)   |
| Settings, Home, Finance, Keep Awake, Help | [../modules/](../modules/README.md)                             |
| Galleries (referencia visual)             | [../modules/galleries/](../modules/galleries/README.md)         |
| AI histórico (chat retirado en AI-0)      | [../modules/ai/](../modules/ai/README.md)                       |

## Errores y observabilidad

Sentry corre en cliente, servidor y edge (`instrumentation-client.ts`, `instrumentation.ts`, `sentry.*.config.ts`). Sin DSN la SDK no se inicializa. Los fallos de render los pintan `app/error.tsx` y `app/global-error.tsx`.

## CI

`.github/workflows/ci.yml` corre en PRs y pushes a `develop`, `main` y `master`: typecheck, lint, format, tests con cobertura, build, comparación del contrato OpenAPI y audit de producción no bloqueante.

## Evidencia

`package.json`, `app/layout.tsx`, `app/(app)/layout.tsx`, `proxy.ts`, `src/providers/`.
