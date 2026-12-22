# AGENTS.md — personal-os-web

Instrucciones para agentes y reviewers que trabajan en el cliente web de Personal OS.

## Orden de lectura

1. Este archivo.
2. [CODING_GUIDELINES.md](CODING_GUIDELINES.md) — antes de escribir o cambiar código. Si choca con la sección Estructura de este archivo o con [`.cursor/rules/`](.cursor/rules), manda el repo.
3. [docs/README.md](docs/README.md) — mapa del repositorio.
4. [docs/documentation-standard.md](docs/documentation-standard.md).
5. El módulo bajo `docs/modules/` o la arquitectura en `docs/architecture/`.
6. Código y pruebas citados. No inferir desde nombres.
7. [docs/reference/changelog-guide.md](docs/reference/changelog-guide.md) — antes de cerrar la sesión, para el CHANGELOG y la versión.
   - [docs/versionado.md](docs/versionado.md) - política de versionado beta `0.x` (obligatoria; manda sobre la guía del changelog).

Si una afirmación no está `VERIFICADO`, no la trates como comportamiento vigente: compruébala en código o abre un issue.

## Flujo de trabajo obligatorio

1. **Antes de codear:** lee el issue correspondiente. Si no existe, busca duplicados y créalo según [docs/issue-conventions.md](docs/issue-conventions.md). Todo issue nuevo, incluidos los de auditoría y QA, entra al Project 3 en el mismo momento con Status `Todo`, Priority y Size: `pwsh scripts/project3.ps1 new -Repo <back|web> -Number <N> -Priority <High|Medium|Low> -Size <S|M|L>`. Al tomarlo, ejecuta `pwsh scripts/project3.ps1 start -Repo <back|web> -Number <N>`: verifica que esté en el Project 3 con Priority y Size (si falta, pásalos con `-Priority`/`-Size`), lo pone en `In Progress` y llena **Start date** con el día de hoy (UTC-4) si está vacía. No empieces a codear si el comando falla.
2. **Repo y rama:** trabaja en una rama corta por issue (`fix/<n>-<slug>`, `feat/<n>-<slug>`) o por fase del refactor (`refactor/<fase>`), dentro de una copia temporal en `C:\dev\personal\personal-os\temp\` creada con `git worktree add`. Nunca trabajes en la carpeta principal del repo ni compartas una copia con otro agente. Commitea solo tus archivos (`git add <rutas>`, nunca `git add -A`). Integra a `develop` por PR: el CI debe pasar y, en la web, QA prueba la preview de Vercel del PR y deja su OK en un comentario; recién ahí el agente hace el merge. En el back (sin preview) alcanza con el CI en verde, y QA lo verifica en `develop` justo después del merge.
   - **Alias fijo de QA:** antes de pedir QA, Developer apunta con el conector de Vercel el alias fijo `qa-personal-os.vercel.app` a la preview del PR. QA prueba solo en ese alias, con un único login guardado. En el alias hay un solo PR a la vez. El alias está incluido en `CORS_ORIGIN_PATTERNS` del back de develop.
3. **Límites:** no toques `master`, producción, `.env` ni despliegues; los merges a `master` los decide Jarvin. Las migraciones se ejecutan solo en DEV.
4. **Antes del commit:** revisa el diff contra los criterios de aceptación del issue, busca huecos o implementaciones faltantes y corrígelos. Luego ejecuta format, lint, typecheck y pruebas.
5. **Cierre:** commit en español con `Closes #N` o `Refs #N` y push. Al abrir el PR, el issue sigue en `In Progress` y el PR también: `pwsh scripts/project3.ps1 start -Repo <r> -Number <N> -Pr <PR>`. Después del merge a `develop`, cierra el issue a mano con un comentario (`gh issue close <N> -R jarvinc3/personal-os-<r> -c "Implementado en #<PR>, CI verde en develop"`) y ejecuta `pwsh scripts/project3.ps1 done -Repo <r> -Number <N> -Pr <PR>`, que exige el issue cerrado, lo pasa a `Done` y pasa el PR a `Done`. La fecha de cierre es el campo **Closed**, que GitHub llena al cerrar; por eso siempre se cierra el issue, no basta con moverlo. `Closes` solo cierra solo cuando el cambio llega a `master`.

### Project 3 siempre al día

- Antes de tomar un issue y después de cada merge: `pwsh scripts/project3.ps1 check`. Debe responder «Project 3 en orden»; si lista desajustes de tus issues, corrígelos antes de seguir y avisa al PM de los ajenos.
- Reglas que valida: todo issue tiene Status, Priority y Size; issue cerrado (completado) → `Done`; issue cerrado como `not planned` → `Cancelado`; issue abierto nunca en `Done` ni `Cancelado`; `In Progress` siempre con Start date; PR abierto → `In Progress`; PR fusionado → `Done`; ningún issue abierto queda fuera del proyecto.
- Prioridad y talla según «Prioridad y talla» de `docs/issue-conventions.md` (High = bloquea la entrega u otro trabajo o es de seguridad; Medium por defecto; Low = mejora sin fecha. S = un par de archivos sin migración ni contrato; M = contrato HTTP, migración o más de un paquete; L = cruza back y web o no cabe en un PR: partirlo).
- Sin el script, los comandos equivalentes son (Project `PVT_kwHOCEz1bc4Bfrj8`):
  - Agregar: `gh project item-add 3 --owner jarvinc3 --url https://github.com/jarvinc3/personal-os-<r>/issues/<N> --format json` (devuelve el `id` del item).
  - Item id de un issue existente: `gh api graphql -f query='query{repository(owner:"jarvinc3",name:"personal-os-<r>"){issue(number:<N>){projectItems(first:10){nodes{id project{number}}}}}}'`
  - Status: `gh project item-edit --project-id PVT_kwHOCEz1bc4Bfrj8 --id <ITEM> --field-id PVTSSF_lAHOCEz1bc4Bfrj8zhZ8v54 --single-select-option-id <Backlog b070983b | Todo 8e44795f | In Progress 52bf9d38 | In review c2e740b7 | Done f4ab08c7 | Cancelado: leer su id con gh project field-list>`
  - Priority: `--field-id PVTSSF_lAHOCEz1bc4Bfrj8zhZ8wKE --single-select-option-id <High 54221f4c | Medium 76acede5 | Low f0f54546>`
  - Size: `--field-id PVTSSF_lAHOCEz1bc4Bfrj8zhZ8wKI --single-select-option-id <S fa801935 | M 30acb7ee | L d412f5d6>`
  - Start date: `--field-id PVTF_lAHOCEz1bc4Bfrj8zhZ8wKQ --date AAAA-MM-DD`

**Limpieza al terminar:** al integrar la rama, bórrala (local y remota), elimina la copia de `temp` (`git worktree remove` y `git worktree prune`) y pon al día `develop` y la carpeta principal del repo en el workspace (`git pull`). Los merges a `master` y los deploys siguen siendo decisión de Jarvin.

**Credenciales:** nunca adivines ni pruebes contraseñas, tokens o claves (bases de datos, APIs, cuentas). Usa solo las credenciales que el repo documenta o que Jarvin entregó; si falta una, detente y pregunta. Nunca imprimas ni commitees secretos.

Lo decidido y no implementado se abre como issue con label `roadmap`; no se deja como `REV-*` suelto en los documentos.

## Fuentes canónicas

| Tema                                         | Dónde                                                                                                                                                                                                                              |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rutas, UX, estado, navegador, consumo de API | este repositorio                                                                                                                                                                                                                   |
| Dominio, REST, ledger, eventos, Prisma       | `personal-os-back`                                                                                                                                                                                                                 |
| Rutas de app                                 | `src/shared/constants/app-routes.ts` + `app/`                                                                                                                                                                                      |
| Endpoints HTTP usados por el cliente         | `src/shared/constants/api-endpoints.ts`                                                                                                                                                                                            |
| Tipos de request y respuesta del API         | [docs/infrastructure/api-contract.md](docs/infrastructure/api-contract.md) — generados desde el contrato del back en `src/config/api-contract/api-schema.ts`                                                                       |
| App (interfaz) vs módulo (código)            | [docs/glosario.md](docs/glosario.md)                                                                                                                                                                                               |
| Defaults de preferencias                     | `src/modules/settings/constants/user-settings-defaults.ts`                                                                                                                                                                         |
| Chrome de módulo                             | [docs/architecture/module-conventions.md](docs/architecture/module-conventions.md) — hoja (Keep Awake: hero + sheets) vs secciones (Finanzas: rutas + tab bar)                                                                     |
| Estructura de carpetas                       | [docs/architecture/module-conventions.md](docs/architecture/module-conventions.md) — `screens/`, máximo 25 archivos directos, `types/*.types.ts`; lo verifica `scripts/check-structure.mjs` dentro de `pnpm lint`                  |
| Fecha/hora y UI compartida                   | [docs/architecture/ui-components.md](docs/architecture/ui-components.md) — `TimePairWheels` / `DurationWheels` / `DateWheels`, no inputs nativos; composición de hoja (`Drawer` + `SheetHeader`) vs `FLOATING_SHEET_CONTENT_CLASS` |
| Reglas de UI obligatorias                    | [`.cursor/rules/`](.cursor/rules) — una regla por archivo `.mdc`; se leen antes de crear o cambiar un control                                                                                                                      |
| Sesión / 401 / proxy                         | [docs/modules/auth/](docs/modules/auth/README.md) + [docs/infrastructure/auth-session.md](docs/infrastructure/auth-session.md)                                                                                                     |
| Oficio del código                            | [CODING_GUIDELINES.md](CODING_GUIDELINES.md) — efectos, queries, formularios, frontera server/client                                                                                                                               |
| Money                                        | [docs/decisions/ADR-002-money-strings.md](docs/decisions/ADR-002-money-strings.md) — el API manda string; el cliente parsea a number solo para editar o escribir                                                                   |
| Cliente HTTP                                 | [docs/infrastructure/api-client.md](docs/infrastructure/api-client.md) — envelope `{ data, meta }`, `ApiError`, 401. No abras otro `fetch`                                                                                         |

Este cliente es **Next.js 16**, no React Native. ADR-001 está resumido en esa frase.

La app móvil (`personal-os-app`) está fuera de servicio: no la cites como cliente.

Al arrancar o diagnosticar el cliente, lee [docs/operations/runbook.md](docs/operations/runbook.md). Al tocar Web Push, lee [docs/infrastructure/web-push.md](docs/infrastructure/web-push.md).

## Reglas de UI

Viven en [`.cursor/rules/`](.cursor/rules), una regla por archivo `.mdc`. Rigen para cualquier agente, no solo Cursor: se leen antes de crear o cambiar un control.

Los iconos son obligatorios en la web: todo botón lleva un icono representativo (el texto es opcional) y todo campo lleva icono líder ([`icons-required.mdc`](.cursor/rules/icons-required.mdc)). Las listas usan scroll infinito, no botones de página ([`list-infinite-scroll.mdc`](.cursor/rules/list-infinite-scroll.mdc)). Todo bottom-sheet se abre por ruta con `useSheetParam`, un selector anidado suma `?picker=` con `usePicker` y una confirmación no lleva ruta ([`sheet-url-route.mdc`](.cursor/rules/sheet-url-route.mdc)); esa regla no lleva prohibición en `eslint.config.mjs` por decisión del proyecto. Cada patrón usa su componente canónico: la tabla patrón → componente está en [ui-components.md](docs/architecture/ui-components.md#una-sola-fuente-de-verdad), las galerías de Ajustes → Apariencia (`/settings/appearance/components`, `/settings/appearance/cards` y `/settings/appearance/charts`) son la referencia viva, y la regla es [`ui-single-source.mdc`](.cursor/rules/ui-single-source.mdc).

- En formularios y filtros, Categoría, Comercio/Origen, Cuenta/Tarjeta y cualquier catálogo largo se eligen con el drawer de su entidad (`CategoryPickerSheet`, `MerchantPickerSheet`, `DestinationPickerSheet`); nunca con un `Select` inline. El `Select` queda para listas cortas y cerradas (Tipo, Estado), su `SelectTrigger` lleva `icon` líder obligatorio en TypeScript y, en filtros, cada opción del desplegable lleva su icono representativo. Los encabezados de picker indican propósito/acción (y paso cuando es flujo guiado).

Una entidad de Finanzas se pinta con su card y la variante que corresponda: completa en listas y detalle, compacta cuando es un dato de otra cosa, inline en una mención. La tabla de entidades y el detalle viven en [docs/architecture/ui-components.md](docs/architecture/ui-components.md#cards-por-entidad); la regla, en [`entity-cards.mdc`](.cursor/rules/entity-cards.mdc).

```yaml
---
description: One line, in English, with what the rule demands.
globs: "**/*.{ts,tsx}" # solo si la regla aplica a archivos concretos
alwaysApply: true # si la regla no debe perderse nunca
---
```

El cuerpo va en español: la regla, el caso que la rompe y un ejemplo corto. `description` en inglés, como los archivos que ya están.

Si la regla se puede detectar en el código, agrega además la prohibición en [eslint.config.mjs](eslint.config.mjs). Una regla en prosa se ignora sin que nada avise.

## Skills

Viven en [`.agents/skills/`](.agents/skills). Abre solo el `SKILL.md` cuyo disparador coincida con el cambio. No leas la carpeta entera. Si una skill contradice [`.cursor/rules/`](.cursor/rules) o [docs/architecture/ui-components.md](docs/architecture/ui-components.md), manda la regla de este repo.

| Skill                                                   | Ábrela cuando                              |
| ------------------------------------------------------- | ------------------------------------------ |
| `shadcn`, `tailwind-v4-shadcn`, `tailwind-css-patterns` | tocas `src/shared/components/ui` o estilos |
| `react-hook-form`, `zod`                                | tocas un formulario o un schema            |
| `react-best-practices`, `composition-patterns`          | partes o escribes un componente            |
| `accessibility`                                         | creas un control                           |
| `next-best-practices`                                   | tocas `app/`                               |
| `seo`                                                   | tocas metadata o el SEO                    |
| `next-upgrade`                                          | el trabajo es subir Next                   |
| `next-cache-components`                                 | el trabajo es `use cache` o PPR            |
| `migrate-radix-to-base`                                 | se pide migrar de Radix a Base UI          |

`frontend-design` y `typescript-advanced-types` están en la carpeta y no se abren para el trabajo de este cliente.

## Pruebas obligatorias

Todo cambio corre, antes de darlo por terminado:

1. `pnpm format:check`
2. `pnpm lint` — incluye `scripts/check-structure.mjs` (estructura de carpetas, en error)
3. `pnpm typecheck`
4. `pnpm test`

No hay excepción por tamaño ni por tipo: un cambio de documentación también corre los cuatro. Un test en rojo significa que el cambio no está terminado, y no se abre un PR con la suite en rojo.

## Changelog y versión

Toda sesión de agente cierra con un release: `CHANGELOG.md` actualizado y `version` de `package.json` subida. Antes de escribirlo, lee [docs/reference/changelog-guide.md](docs/reference/changelog-guide.md) completo; ahí están las reglas, las secciones y un ejemplo.

La versión sigue **estrictamente** [docs/versionado.md](docs/versionado.md): beta `0.MINOR.PATCH`, nunca bajar de versión, `1.0.0` solo cuando el usuario lo decida y los hitos de módulo como nombre de release.

- Un release por sesión, aunque el cambio sea pequeño. El bump es el más alto de la sesión: `MAJOR` si rompe un contrato o los datos guardados, `MINOR` si agrega una capacidad visible y `PATCH` en el resto.
- El CHANGELOG va en español, de la versión más nueva a la más vieja, con la fecha en `AAAA-MM-DD`.
- Cierra con `chore(release): vX.Y.Z` y crea el tag `vX.Y.Z`.
- La documentación también pasa prettier: `pnpm format:check` cubre `ts`, `tsx` y `md`.
- `personal-os-app` está fuera de servicio y no sigue esta regla.

## Fechas

Usa siempre la fecha real del sistema (`date`) para changelogs y documentos. No adelantes la fecha para "ordenar" artefactos; en el backend el nombre de la carpeta de una migración Prisma define su posición en el historial.

## Errores y observabilidad

Sentry corre en cliente, servidor y edge (`instrumentation*.ts`, `sentry.*.config.ts`) y no se inicializa sin DSN. `app/error.tsx` y `app/global-error.tsx` muestran el fallo. `next.config.mjs` sube source maps con `SENTRY_AUTH_TOKEN`; sin token el build no falla.

## CI

`.github/workflows/ci.yml` corre en PRs y pushes a `develop`, `main` y `master`: typecheck, lint, format, tests con cobertura, build, comparación del contrato OpenAPI y audit de producción no bloqueante.

## Checklist al cambiar comportamiento

- [ ] Actualizar el documento dueño (capacidad, contrato UI o arquitectura).
- [ ] Enlazar al backend cuando el contrato sea de dominio/API; no copiar tablas Prisma.
- [ ] `agenda` / `projects` / `health` tienen ruta en `app/` con el aviso «en camino» y su configuración en Settings; todavía no tienen pantallas de producto.
- [ ] Keep Awake es client-only: no inventar endpoints.
- [ ] Si tocaste UI, leíste [`.cursor/rules/`](.cursor/rules) y cumples cada regla.
- [ ] Si cambiaste código, leíste [CODING_GUIDELINES.md](CODING_GUIDELINES.md) y el cambio cumple sus límites, su tipado, sus reglas de componentes y sus reglas de accesibilidad.
- [ ] Si el cambio coincide con un disparador de Skills, leíste ese `SKILL.md`.
- [ ] Si el runtime contradice el doc, abre un issue con el detalle.
- [ ] Correr los cuatro comandos de pruebas obligatorias; un test en rojo bloquea el cierre.
- [ ] Actualizar `CHANGELOG.md` y subir `version` en `package.json`; cerrar con `chore(release): vX.Y.Z` y el tag.

## Estructura de código

Un solo app Next.js. Sin packages por feature y sin capas `presentation` / `application` / `infrastructure` / `domain`. `app/` solo compone rutas; cada feature vive en `src/modules/<slug>/` y otro módulo importa solo su `index.ts`, que nunca exporta screens ni formularios pesados.

```text
app/                 # rutas delgadas: Suspense + screen del módulo por ruta directa
src/modules/         # agenda, architecture, auth, finance, galleries, health, help, home, intelligence, keep-awake, notifications, projects, settings
src/shared/          # chrome, rutas, api-endpoints, primitivos de UI; no importa features
src/providers/
src/config/          # api-client, supabase
proxy.ts             # refresh de sesión + guards de rutas
```

### Papeles de un archivo

Valen en todos los módulos. Detalle y checklist: [docs/architecture/module-conventions.md](docs/architecture/module-conventions.md).

| Papel  | Archivo                            | Qué contiene                                                                          |
| ------ | ---------------------------------- | ------------------------------------------------------------------------------------- |
| Ruta   | `app/.../page.tsx`                 | `Suspense` e importa la screen. Nada de UI, fetching ni reglas.                       |
| Screen | `<nombre>-screen.tsx`              | Exporta `<Nombre>Screen`. Cero hooks. Monta el cuerpo y, si existe el corte, el gate. |
| Cuerpo | el mismo archivo, sin exportar     | `<Nombre>ScreenBody`. Header, navegación y datos de esa ruta.                         |
| UI     | kebab-case del bloque              | Un bloque visual. Recibe datos ya preparados o llama un hook de su feature.           |
| Regla  | `<nombre>.ts` + `<nombre>.spec.ts` | Zod, payloads, agrupaciones, dinero, fechas. Sin JSX.                                 |

El cuerpo existe para que el gate pueda devolver carga o “módulo apagado” sin ejecutar los hooks de la pantalla. Consérvalo. No lo renombres `Client`, `View` ni `Catalog`.

### Nombres

- kebab-case en archivos. Sin repetir el nombre del módulo dentro de su carpeta: `categories-screen.tsx` dentro de finance, no `finance-categories.tsx`.
- El export coincide con el archivo: `categories-screen.tsx` exporta `CategoriesScreen`.

### Qué puede vivir en un `.tsx`

- Header, atrás, gate y qué query disparar.
- Estado local de un control (sheet abierto, tab, drag).
- Componer componentes.

Schemas Zod, armado del body del API, agrupación, orden, dinero y fechas van en un `.ts` con `*.spec.ts` (`node --test`). Un helper que solo usa ese componente puede quedarse en el `.tsx`.

### Gate y header

Un gate solo si el cuerpo no debe montarse hasta tener sesión o hasta que el módulo esté encendido. Ahí hay un solo nombre: `FinanceGate`, `SettingsGate`, `KeepAwakeGate` y el equivalente donde ese corte ya existe hoy. Login no gana un gate vacío. Home sigue el shell autenticado de `app/(app)`.

El cuerpo declara el header con `usePageHeader`. El layout no vuelve a inferir “vista secundaria” leyendo el pathname. El objeto `{ currency, showCents, compactNumbers }` se arma en un solo hook de finance y lo consumen las screens.

### Capabilities (solo Finanzas)

Cada capability tiene sus components, hooks, reglas, types y screens. La screen de un detalle vive en su capability, no en un cajón `pages/` ni como `*-view.tsx` suelto bajo `components/`: cuentas, presupuestos, tarjetas, catálogo, dashboard, importaciones por revisar, instituciones, integridad, préstamos, comercios, planificación, propuestas de producto, productos, cobros, conciliación, papelera, metas de ahorro, ajustes, estados de cuenta, suscripciones, movimientos y patrimonio. Cada capability exporta su API en su `index.ts`; otra capability la importa solo desde ahí. Un símbolo agnóstico (dinero, error, tipos, primitivas de formulario) vive en `finance/shared/`, no en `src/shared/`. Auth, settings, notifications, intelligence, agenda, health, projects, home, help, galleries y keep-awake no se parten en capabilities.

### Frontera

Cada `index.ts` exporta solo la API pública que no es pantalla (hooks, tipos, componentes chicos, constantes); las páginas de `app/.../page.tsx` importan la screen por ruta directa y quedan exentas de la frontera. En Finanzas, cada capability exporta su API en su `index.ts` y otra capability la importa solo desde ahí; las capabilities pueden importar `finance/shared`. ESLint rechaza cualquier import profundo hacia otro módulo o hacia otra capability, con la excepción de los genéricos de settings listados en `eslint.config.mjs`. El nav del sidebar se registra desde la composición de la app, no desde `src/shared`.
