# Runbook web

## Requisitos

- Node.js 24 (versión que usa el CI), pnpm
- Backend Nest en `personal-os-back`
- Proyecto Supabase Auth (email + Google)
- CLI de Infisical con sesión iniciada (`infisical login`). El repo ya incluye `.infisical.json`.

## Variables de entorno

Los valores viven en Infisical (entornos `local` o `dev`, carpeta `/web`). Esta tabla lista los nombres.

| Variable                                                                       | Uso                                                                            |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`                                                     | Supabase                                                                       |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`                                         | Anon key                                                                       |
| `NEXT_PUBLIC_API_URL`                                                          | Origin API, ej. `http://localhost:3100`                                        |
| `NEXT_PUBLIC_API_PREFIX`                                                       | `api`                                                                          |
| `NEXT_PUBLIC_URL`                                                              | Origin de esta app (OAuth returnTo, CORS)                                      |
| `NEXT_PUBLIC_APP_URL`                                                          | Origin canónico de la app para metadata y enlaces                              |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`                                                 | Web Push                                                                       |
| `NEXT_PUBLIC_LOGO_DEV_PUBLISHABLE_KEY`                                         | Vista previa de marcas en el buscador de logos                                 |
| `NEXT_PUBLIC_APP_NAME`                                                         | Branding; la versión sale de `package.json` vía `next.config.mjs`              |
| `NEXT_PUBLIC_ENV`                                                              | Etiqueta de entorno para Ajustes y Sentry (default `"preview"` si falta)       |
| `NEXT_PUBLIC_APP_VERSION`                                                      | Versión mostrada en Ajustes; la inyecta `next.config.mjs` desde `package.json` |
| `NEXT_PUBLIC_LANDING_URL`                                                      | Origen de la landing; sin valor usa la publicada                               |
| `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE` y `SENTRY_*` | Sentry (opcional); sin DSN la SDK no se inicializa                             |

## Variables de entorno y secretos

Infisical es la fuente de verdad: proyecto `personal-os`, entornos `local`, `dev` y `prod`, carpetas `/back` y `/web`. Local usa el entorno `local`, una copia de `dev` con las URLs de localhost (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL` y `NEXT_PUBLIC_URL`). Vercel preview y production, y Railway development, siguen usando sus entornos (`dev` o `prod`). Vercel (web) y Railway (back) se llenan con sus Secret Syncs, así que no edites variables directo en esas plataformas y no instales la CLI ahí. Los syncs tienen activado el borrado: cualquier variable de Railway o Vercel que no exista en Infisical se elimina en el siguiente sync, y los cambios manuales se sobrescriben. Las variables nuevas se agregan solo en Infisical. Si agregas un secreto nuevo en `dev`, agrégalo también en `local`.

El repo ya trae `.infisical.json` con el `workspaceId` y `defaultEnvironment: local`. No hace falta volver a correr `infisical init`. Ese valor solo aplica al CLI en esta máquina; el CI, Railway y Vercel no leen este archivo.

### Instalar la CLI e iniciar sesión

En Windows (PowerShell), el camino más simple es el mismo paquete npm que ya se usa en la PC de casa:

```powershell
npm install -g @infisical/cli
infisical login
```

También puedes instalarla con `winget install infisical` o, si usas Scoop, `scoop install infisical`. En WSL:

```bash
npm install -g @infisical/cli
infisical login
```

La sesión es personal. Si `infisical profile list` muestra `SESSION expired`, vuelve a correr `infisical login`. No inicies sesión en nombre de otra persona ni guardes tokens en el repo.

### Cómo correr en local

```bash
cd personal-os-web
pnpm install
pnpm dev
```

`pnpm dev` envuelve Next con `infisical run --env=local --path=/web`. Los secretos entran en el proceso; no se escribe un `.env`. `pnpm build`, `pnpm start`, `pnpm test` y el CI de Vercel no usan la CLI: reciben las variables de su propio entorno.

App típica: `http://localhost:3000`. CORS del API debe incluir ese origin.

Cuando el arranque con Infisical te funcione, puedes borrar el `.env.local` (y un `.env` si lo tienes). Mientras existan, Next puede leerlos, pero no pisa una variable que Infisical ya inyectó. No los commitees ni pongas valores reales en la documentación o en los tests; la fuente de verdad es Infisical.

`pnpm env:pull` sigue disponible si una herramienta necesita un archivo `.env`; no forma parte del arranque diario.

### Nota para agentes (pi)

Los agentes que corran `pnpm dev` necesitan la sesión de Infisical de esa PC. Si la sesión está vencida o no hay login, el comando falla: pídele a Jarvin que corra `infisical login` en esa máquina. No crees machine identities ni exportes tokens.

Las pruebas (`pnpm test` y `pnpm test:coverage`) no usan Infisical: cargan valores de prueba con `scripts/test-env.mjs`.

## Pruebas

`pnpm test` corre node:test con `scripts/test-env.mjs` (variables públicas de prueba), `scripts/alias-register.mjs` (alias `@/`, relativos sin extensión y subpaths de `next/*`) y `scripts/tsx-register.mjs` (compila los `.tsx` con el `typescript` del repo, stubea los `.css` y deja source maps para la cobertura). Una prueba `.spec.ts` puede importar una pantalla completa; para renderizarla, las que usan hooks de router necesitan props o un stub. Las pruebas que simulan interacción usan jsdom: `installTestDom` (`src/shared/lib/fixtures/test-dom.ts`) monta el DOM, renderiza con `act` y expone `pressKey` y `waitForScreen`, y `TestNextRouter` (`src/shared/lib/fixtures/test-next-router.tsx`) da los contextos de `next/navigation`. Instala el DOM antes de importar `react-dom/client` o `next/dynamic`: ambos deciden al cargar si hay navegador. No hay Testing Library. `pnpm test:coverage` usa el mismo setup y aplica los umbrales de `package.json`.

Los estados de una pantalla se prueban afirmando textos, roles y el botón de reintento, sin snapshots de HTML completo. Ejemplos: `src/modules/settings/components/usage/usage-state-view.spec.ts` y `scripts/tsx-loader.spec.ts`. La prueba que abre el chat del agente como el usuario, `src/modules/intelligence/components/agent/overlay/agent-chat-host.spec.ts`, monta el host con sus proveedores, pulsa Ctrl/Cmd+K y espera la hoja.

## Troubleshooting

- API 401 → sign-out automático.
- Push no registra → permiso denegado o VAPID mismatch; no es Expo Go.
- OAuth Gmail en Inteligencia: `CORS_ORIGIN` del API debe incluir `NEXT_PUBLIC_URL`.
- Sentry no reporta → falta DSN o el token de source maps; el build no falla por eso.
- `pnpm dev` falla por autenticación de Infisical → la sesión expiró; corre `infisical login`.
