<p align="center">
  <img src="./.github/assets/banner.png" alt="Personal OS: tu sistema operativo personal con IA">
</p>

<h1 align="center">Personal OS — Web</h1>

<p align="center">
  Finanzas personales, inteligencia de correo, notificaciones y ajustes de tus apps en un solo cliente web.
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white">
  <img alt="Estado: beta" src="https://img.shields.io/badge/estado-beta-6E7681">
  <img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-3DA639">
</p>

**Estado:** beta (`0.x`). Política de versiones en [docs/versionado.md](./docs/versionado.md).

## Qué es

Personal OS reúne en una sola cuenta las áreas de tu vida que suelen vivir en hojas de cálculo y apps sueltas. Este repositorio es el cliente web: la interfaz que abre la persona. La API y el dominio viven en [personal-os-back](https://github.com/jarvinc3/personal-os-back).

La app principal es **Finanzas**, pensada para cuentas en pesos dominicanos y dólares en bancos como Popular, BHD, Banreservas, Qik y APAP. Agenda, Proyectos y Salud se activan y configuran desde Ajustes; sus rutas `/agenda`, `/projects` y `/health` muestran el aviso de que están en camino y enlazan a su configuración.

## Apps y funciones

| App                                   | Qué hace                                                                                                                                                                                                        | Rutas                             |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Finanzas                              | Instituciones, cuentas, tarjetas, movimientos, transferencias, estados de cuenta, presupuestos, metas de ahorro, préstamos, cobros, suscripciones, importación de extractos, comercios, analítica y patrimonio. | `/finance/*`                      |
| Inteligencia                          | Correo de Gmail conectado, revisión con verificación humana, conocimiento, roles, análisis, memorias, actividad y overlay global del agente con chat y acciones confirmables.                                   | `/intelligence`                   |
| Notificaciones                        | Bandeja dentro de la app, push del navegador y avisos en tiempo real.                                                                                                                                           | `/notifications`                  |
| Keep Awake                            | Mantiene la pantalla despierta durante una sesión, con recordatorios y ventana flotante.                                                                                                                        | `/keep-awake`                     |
| Inicio                                | Entrada después del login con accesos a tus apps.                                                                                                                                                               | `/home`                           |
| Ajustes                               | Perfil, apariencia, apps activas, finanzas, agenda, proyectos, salud, privacidad, notificaciones, región y borrado de datos.                                                                                    | `/settings/*`                     |
| Ayuda                                 | Guías, preguntas frecuentes y glosario de la app.                                                                                                                                                               | `/help/*`                         |
| Agenda, Proyectos y Salud (en camino) | Se activan y configuran desde Ajustes; sus rutas muestran el aviso de que la app está en camino y enlazan a su configuración.                                                                                   | `/agenda`, `/projects`, `/health` |

## Stack

| Pieza              | Tecnología                                                        |
| ------------------ | ----------------------------------------------------------------- |
| Framework          | Next.js 16 (App Router) y React 19                                |
| Estilos            | Tailwind CSS 4 y componentes shadcn en `src/shared/components/ui` |
| Datos del servidor | TanStack Query sobre el envelope `{ data, meta }` de la API       |
| Estado del cliente | Zustand                                                           |
| Autenticación      | Supabase con `@supabase/ssr`; la sesión se refresca en `proxy.ts` |
| Tiempo real        | `socket.io-client`, namespace `/notifications`                    |
| Push               | Web Push con VAPID y `public/sw.js`                               |
| Errores            | Sentry en cliente, servidor y edge                                |
| Pruebas            | `node --test` con cobertura, sin framework adicional              |

## Arranque

```bash
pnpm install
pnpm dev
```

El cliente queda en `http://localhost:3000`. `pnpm dev` inyecta las variables desde Infisical (entorno `local`, carpeta `/web`); hace falta la CLI y `infisical login`. El detalle está en [docs/operations/runbook.md](./docs/operations/runbook.md). Los nombres de las variables están en Infisical (entornos `local` o `dev`, carpeta `/web`) y en la [tabla del runbook](./docs/operations/runbook.md#variables-de-entorno). Sin DSN de Sentry, la SDK no se inicializa.

## Scripts

| Script                    | Qué hace                                                          |
| ------------------------- | ----------------------------------------------------------------- |
| `pnpm dev`                | Next en desarrollo con Turbopack e Infisical (`local`, `/web`)    |
| `pnpm build`              | Build de producción                                               |
| `pnpm start`              | Sirve el build de producción                                      |
| `pnpm lint`               | ESLint y `scripts/check-structure.mjs`                            |
| `pnpm format:check`       | Prettier sobre `ts`, `tsx` y `md`                                 |
| `pnpm typecheck`          | Genera tipos del contrato (`api:generate`) y corre `tsc --noEmit` |
| `pnpm api:contract`       | Sincroniza `openapi/swagger-spec.json` desde el back              |
| `pnpm api:contract:check` | Falla si la copia versionada del contrato difiere del back        |
| `pnpm api:generate`       | Regenera `src/config/api-contract/api-schema.ts`                  |
| `pnpm test`               | Pruebas de reglas con `node --test`                               |
| `pnpm test:coverage`      | Las mismas pruebas con umbral de cobertura                        |

## Arquitectura

`app/` solo compone rutas: `(auth)` para entrar y `(app)` para la aplicación con sidebar y header. Cada app vive en `src/modules/<slug>/` y expone su API pública desde `index.ts`; lo compartido está en `src/shared/`. `proxy.ts` refresca la sesión de Supabase y protege las rutas privadas. Un único cliente HTTP habla con la API NestJS.

```mermaid
flowchart LR
  B[Navegador] --> P["proxy.ts<br/>sesión Supabase"]
  P --> A["app/(auth)"]
  P --> G["app/(app)"]
  G --> M["src/modules/*"]
  M --> API["API NestJS<br/>personal-os-back"]
```

Detalle en [docs/architecture/overview.md](./docs/architecture/overview.md) y reglas de módulo en [docs/architecture/module-conventions.md](./docs/architecture/module-conventions.md).

## Documentación

| Documento                                                  | Para qué                                           |
| ---------------------------------------------------------- | -------------------------------------------------- |
| [docs/README.md](./docs/README.md)                         | Mapa completo de la documentación                  |
| [docs/architecture/](./docs/architecture/README.md)        | App Router, frontera de módulos y UI compartida    |
| [docs/modules/](./docs/modules/README.md)                  | Una guía por app: alcance, reglas y contratos      |
| [docs/operations/runbook.md](./docs/operations/runbook.md) | Arranque, variables y diagnóstico                  |
| [docs/glosario.md](./docs/glosario.md)                     | Qué se llama App en la interfaz y módulo en código |
| [AGENTS.md](./AGENTS.md)                                   | Flujo de trabajo y fuentes canónicas               |
| [docs/issue-conventions.md](./docs/issue-conventions.md)   | Cómo se escriben los issues                        |

## Repositorios

| Repositorio                                                            | Rol                                 |
| ---------------------------------------------------------------------- | ----------------------------------- |
| [personal-os-web](https://github.com/jarvinc3/personal-os-web)         | Cliente web (este repositorio)      |
| [personal-os-back](https://github.com/jarvinc3/personal-os-back)       | API NestJS, dominio y base de datos |
| [personal-os-landing](https://github.com/jarvinc3/personal-os-landing) | Sitio público y páginas legales     |

## Licencia

MIT. Ver [LICENSE](./LICENSE).
