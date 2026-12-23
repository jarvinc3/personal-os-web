# Convenciones de módulo (web)

House style para mini-apps en `src/modules/` + rutas en `app/(app)/`. El único módulo con secciones hoy es Finanzas; Keep Awake es una hoja. Referencia de código: `FINANCE_APP_NAV`, `FinanceLayout`, `KeepAwakeLayout`.

Equivalente backend: `personal-os-back/docs/architecture/modules.md` (capas Nest). Aquí el equivalente es **chrome + carpeta de feature**, no `presentation/application/infrastructure`.

## Principios

1. Organizar por **feature** bajo `src/modules/<slug>/`. `app/` solo monta páginas delgadas que importan el módulo.
2. Un módulo con **≥2 pantallas** declara `ModuleAppNav` (`items` = secciones) y envuelve páginas con `ModuleSectionLayout`.
3. Un módulo **hoja** (Keep Awake) no tiene `items`: fila plana en el sidebar y layout propio, sin tab bar.
4. **No** copiar un tab bar solo de finance. El chrome vive en `src/shared/components/shell/`.
5. El título de página lo pinta el **shell header** (`AppHeader` + `usePageHeader`). No duplicar un H1 hero con el mismo título.
6. Contratos de dominio/API se enlazan al backend; este repo documenta rutas, UX y consumo.
7. Un módulo **hoja** sigue el UX de Keep Awake (hero + sheets). Un módulo **con secciones** sigue Finanzas (rutas + tab bar). No mezclar: tabs locales no sustituyen ni a las rutas ni al hero.

## Tipos (`src/shared/types/module-nav.types.ts`)

```ts
ModuleNavItem = {
  label, href, icon,
  matchExact?: boolean,          // Resumen de Finanzas: true (no activo en hijos)
  extraActiveHrefs?: string[],   // Productos también activo en categories, bank-charges, merchants, recycle-bin y wealth
  showInTabBar?: boolean,        // false = solo sidebar (Estadísticas)
}

ModuleAppNav = {
  slug?: ModuleSlug,             // opcional; finance usa "finance"
  rootHref, label, icon,
  items: ModuleNavItem[],
}
```

`moduleHasSections(nav)` es true si `items.length >= 1`. Evidencia: `src/shared/lib/nav/module-nav-active.ts` + spec.

## Cómo registrar un módulo con secciones

1. Constantes de nav en el módulo (`src/modules/<slug>/constants/nav.ts`).
2. Layout del módulo que pasa a `ModuleSectionLayout` solo los ítems con `showInTabBar !== false`.
3. Cada `app/(app)/<slug>/**/page.tsx` monta la screen por ruta directa; la screen compone con ese layout (o un layout de ruta).
4. Cablear `ModuleAppNav` en `src/shared/components/shell/app-sidebar.tsx` bajo **Aplicaciones**.
5. Añadir el prefijo de ruta a `proxy.ts` (`isProtectedAppPath`) y a `APP_ROUTES`.
6. Título: o bien `PAGE_TITLES` / `startsWith` en `shell/header/page-title.ts`, o `usePageHeader` en la página.
7. Documentar en `docs/modules/<slug>/` y listar en `docs/modules/README.md`.

Hoy el único `ModuleAppNav` cableado es `FINANCE_APP_NAV`. El Centro de ayuda (`/help`) tiene rutas propias, pero no es un módulo de producto: no declara nav ni tab bar.

## Chrome: dos superficies

| Superficie           | Dónde                                         | Comportamiento                                                                                                                                                                                                                                                                                                                    |
| -------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sidebar desktop      | `AppSidebar`                                  | Módulo con `items`: collapsible; hijos siempre visibles en el menú (incluye `showInTabBar: false`). Sidebar colapsado: dropdown a la derecha con **todas** las secciones.                                                                                                                                                         |
| Tab bar móvil        | `ModuleTabBar` vía `ModuleSectionLayout`      | `md:hidden`, fijo abajo, siempre visible (no se oculta al scroll). Filtra `showInTabBar === false`.                                                                                                                                                                                                                               |
| Tab bar en selección | `ModuleTabBar` + `useRegisterTabBarSelection` | La pantalla registra su modo selección; el header reemplaza su título por la cuenta con su icono y su detalle opcional, y el tab bar oculta pestañas y atajos, pinta solo los botones de acción y una X, y queda visible en móvil y escritorio (centrado abajo, con margen seguro). En escritorio el tab bar normal sigue oculto. |

Regla de activo: `isModuleSectionActive(item, pathname)` — href (+ hijos si no `matchExact`) o `extraActiveHrefs`.

En escritorio, `ModuleSectionLayout` reserva 80 px a la derecha cuando la vista registra un botón flotante (`ExpandableFab`), para que el FAB no tape badges ni contadores de las filas que pasan por debajo. En móvil el FAB cuelga del tab bar y el carril no aplica.

En modo selección, `ModuleTabBar` sale de su `md:hidden` solo mientras la pantalla registra ese modo con `useRegisterTabBarSelection` (`src/shared/context/tab-bar-context.tsx`). Las pestañas y atajos se cambian por solo los botones de las acciones de la selección con `AnimatePresence`/`layout` y `useReducedMotion`; la cuenta con su icono reemplaza el título en `AppHeader` (con el detalle opcional debajo) y una X a la derecha sale de la selección. En anchos chicos las acciones son solo icono con `aria-label`/`title` y desde `520px` muestran su texto. La pantalla deja relleno inferior mientras dura la selección.

### Menú lateral en móvil

Menos de 768 px, `Sidebar` pinta un `Drawer` de `vaul` con dirección izquierda. Se abre con el botón del header, con Ctrl/Cmd + B o con un deslizamiento a la derecha que empieza dentro de los 32 px del borde izquierdo (`useSidebarEdgeSwipe`, montado en `PrimaryHeader` solo cuando el trigger visible). La decisión del gesto y sus constantes viven en `src/shared/lib/interaction/sidebar-edge-swipe.ts`, con su `.spec.ts`.

- Solo cuenta como gesto un movimiento horizontal de menos de 30° respecto de la horizontal, hacia la derecha, de 48 px o un lanzamiento de 0,4 px/ms con al menos 24 px. Un retroceso de más de 12 px lo cancela.
- No actúa con una hoja, un diálogo, un picker o un menú abierto, ni donde el toque empieza dentro de un componente con desplazamiento horizontal ya movido a la derecha de su inicio. Pestañas, pila de instituciones, selector de meses y ruedas de fecha además se marcan con `data-sidebar-swipe-ignore`.
- El gesto no deja «clic fantasma»: el clic que sigue a la apertura se descarta.
- Con `prefers-reduced-motion: reduce` el panel y su fondo cambian de estado sin animación (`app/globals.css`).

Finanzas (VERIFICADO runtime 2026-09-15):

| Ítem          | Tab bar | Sidebar | `extraActiveHrefs`                                        |
| ------------- | ------- | ------- | --------------------------------------------------------- |
| Movimientos   | sí      | sí      |                                                           |
| Planificación | sí      | sí      | presupuestos viven aquí                                   |
| Suscripciones | sí      | sí      |                                                           |
| Productos     | sí      | sí      | categories, bank-charges, merchants, recycle-bin y wealth |

La raíz `/finance` (Resumen) es el `rootHref` del `ModuleAppNav`; Estadísticas y el resto de subvistas no son ítems de la nav. La sincronización de Gmail ya no vive en Finanzas: se opera en `/intelligence`.

## Header

`usePageHeader(config)` escribe en `HeaderProvider`.

| `variant`           | Efecto                                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| `primary` (default) | Trigger sidebar + campana + menú usuario                                                                   |
| `secondary`         | Back (`onBack`); oculta trigger/campana/menú **y** el tab bar (`ModuleSectionLayout` lee `config.variant`) |

Usos `secondary`: detalle institución/cash, categorías, inbox de notificaciones y hojas; el chat configura su propio header.

## Layouts

| Módulo               | Layout                                            | Tab bar       |
| -------------------- | ------------------------------------------------- | ------------- |
| Finance              | `FinanceLayout` → `ModuleSectionLayout`           | sí (filtrado) |
| Keep Awake           | `KeepAwakeLayout` (max-width, padding)            | no            |
| Home / Settings      | padding local en la página                        | no            |
| Chat / Notifications | chat en overlay global; notifications `secondary` | no            |

`KeepAwakeProvider` está en `app/(app)/layout.tsx`: el lock **sobrevive** la navegación entre módulos autenticados.

## Módulo hoja (UX)

Referencia `VERIFICADO` 2026-09-18: [`keep-awake-screen.tsx`](../../src/modules/keep-awake/screens/keep-awake-screen.tsx) + [capabilities/session.md](../modules/keep-awake/capabilities/session.md). Controles: [ui-components.md](./ui-components.md).

La pantalla **es** la acción (Keep Awake, un timer, un recorder). No es un contenedor de mini-apps. Finanzas (`/finance/movimientos`) no usa este molde.

| Superficie                  | Qué va ahí                                                                                                                    |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Hero                        | Un estado, un número, la CTA. Centrado, `max-w-lg`.                                                                           |
| Chrome                      | Iconos izq/der que abren sheets (recordatorio, historial, ayuda). Sin tabs locales.                                           |
| Hoja con `Drawer` (edición) | Edición secundaria. Borrador; **Guardar** / **Aceptar** confirma, **Cerrar** descarta, **Quitar** / **Limpiar** es explícito. |
| Hoja flotante               | Evento: llegó la hora, terminó, falló. Poco texto, visual fuerte.                                                             |
| Popover                     | Un ajuste puntual (p. ej. duración), no un flujo entero.                                                                      |
| Página                      | Chip / punto / badge si hay algo activo. El usuario no abre el sheet para enterarse.                                          |

La screen **compone** (toolbar, hero, acciones, sheets) y habla con el contexto. Extraer un componente cuando tiene trabajo propio (ruedas, prompt con timers). No extraer un panel que solo reenvía props.

Copy: labels y estado, no manuales bajo cada control. Ayuda vive en su sheet.

**Prohibido en una hoja:** `Tabs*` locales; autosave sin Guardar; panel-puente; `<input type="date|time">`.

## Papeles de archivo y frontera

Un módulo es una carpeta de feature, no una mini-app con capas. Sin packages por feature y sin `presentation` / `application` / `infrastructure` / `domain`. Los papeles de abajo valen en todos los módulos.

| Papel  | Archivo                          | Qué contiene                                                                          |
| ------ | -------------------------------- | ------------------------------------------------------------------------------------- |
| Ruta   | `app/.../page.tsx`               | `Suspense` e importa la screen. Nada de UI, fetching ni reglas.                       |
| Screen | `screens/<nombre>-screen.tsx`    | Exporta `<Nombre>Screen`. Cero hooks. Monta el cuerpo y, si existe el corte, el gate. |
| Cuerpo | el mismo archivo, sin exportar   | `<Nombre>ScreenBody`. Header, navegación y datos de esa ruta.                         |
| UI     | kebab-case del bloque            | Un bloque visual. Recibe datos ya preparados o llama un hook de su feature.           |
| Regla  | `lib/<nombre>.ts` + su `spec.ts` | Zod, payloads, agrupaciones, dinero, fechas. Sin JSX.                                 |

El cuerpo existe para que el gate pueda devolver carga o “módulo apagado” sin ejecutar los hooks de la pantalla. No renombrar el papel a `Client`, `View` ni `Catalog`.

```text
src/modules/<slug>/
  index.ts                  # API pública: hooks, tipos, componentes chicos y constantes
  layout/<slug>-gate.tsx    # corte de sesión o módulo apagado, si existe
  screens/                  # una ruta por archivo *-screen.tsx, un solo *Screen por archivo
  components/               # bloques visuales; subcarpeta por bloque o dominio
  hooks/
  lib/                      # reglas puras + su .spec.ts al lado; subcarpeta por dominio si pasa de 25
  constants/                # nav, sheet keys, routes locales
  types/                    # solo *.types.ts (y su *.types.spec.ts)
  context/                  # solo si el estado es de shell (keep-awake)
```

Finanzas conserva la misma forma por capability:

```text
src/modules/finance/
  index.ts  layout/finance-gate.tsx
  shared/{components,hooks,lib,types,constants}/
  <capability>/{index.ts,screens,components,hooks,lib,types,constants}/
```

Reglas que aplica `scripts/check-structure.mjs` (corre dentro de `pnpm lint`, en error, y en CI):

- La raíz de un módulo o capability solo tiene `index.ts` y carpetas. Las carpetas válidas son `screens`, `layout`, `components`, `hooks`, `lib`, `types`, `constants`, `context`, más `providers`/`services` donde ya existen.
- Toda screen de ruta vive en una carpeta `screens/` y exporta un solo componente `*Screen`.
- Máximo 25 archivos directos por carpeta. Al pasarse, se agrupa por dominio en subcarpetas. La única excepción es `src/shared/components/ui` (shadcn).
- Prohibidas las carpetas `utils/`, `helpers/`, `__tests__/` y `mock/`. Los datos de prueba van en `fixtures/`.
- Cada `.spec.ts(x)` vive junto a su `X.ts(x)`. Las excepciones documentadas (pruebas que cruzan varios archivos) están en el script.
- Un archivo que renderiza un `Sheet`/`Drawer` se llama `*-sheet.tsx` y renderiza uno solo. Se exceptúan `src/shared/components/ui/**`, los demos y las fichas de la galería.
- Todo archivo dentro de una carpeta `types/` lleva sufijo `.types.ts`; su prueba, `*.types.spec.ts`.
- `index.ts` expone la API pública y nunca screens ni formularios pesados. Las páginas de `app/**` importan la screen por ruta directa.

### Nombres

- kebab-case en archivos. Sin repetir el nombre del módulo dentro de su carpeta: `categories-screen.tsx` dentro de finance, no `finance-categories.tsx`.
- El export coincide con el archivo: `categories-screen.tsx` exporta `CategoriesScreen`.

### Qué puede vivir en un `.tsx`

- Header, atrás, gate y qué query disparar.
- Estado local de un control (sheet abierto, tab, drag).
- Componer componentes.

Schemas Zod, armado del body del API, agrupación, orden, dinero y fechas van en un `.ts` con spec (`node --test` sobre `*.spec.ts`). Un schema dentro de un client component no entra ahí. Un helper que solo usa ese componente puede quedarse en el `.tsx`.

### Gate y header

Un gate solo si el cuerpo no debe montarse hasta tener sesión o hasta que el módulo esté encendido. Ahí hay un solo nombre: `FinanceGate`, `SettingsGate`, `KeepAwakeGate` y el equivalente donde ese corte ya existe hoy. Login no gana un gate vacío. Home sigue el shell autenticado de `app/(app)` si ese shell ya impide montar el cuerpo.

El cuerpo declara el header con `usePageHeader` (ver [Header](#header)). El layout no vuelve a inferir “vista secundaria” leyendo el pathname. El objeto `{ currency, showCents, compactNumbers }` se arma en un solo hook de finance y lo consumen las screens.

### Capabilities (solo Finanzas)

Cada capability tiene sus components, hooks, reglas, types y screens. La screen de un detalle vive en su capability, no en un cajón `pages/` ni como `*-view.tsx` suelto bajo `components/`: **cuentas, presupuestos, tarjetas, catálogo, dashboard, importaciones por revisar, instituciones, integridad, préstamos, comercios, planificación, propuestas de producto, productos, cobros, conciliación, papelera, metas de ahorro, ajustes, estados de cuenta, suscripciones, movimientos y patrimonio**. Cada capability exporta su API en su `index.ts`; otra capability la importa solo desde ahí. Un símbolo agnóstico vive en `finance/shared/` de este módulo, no en `src/shared/`. Auth, settings, notifications, intelligence, agenda, health, projects y home no se parten en capabilities. `FINANCE_CAPABILITIES` en `eslint.config.mjs` se genera leyendo `src/modules/finance/`: si agregas una carpeta, su frontera queda activa sin editar el config.

### Frontera

Cada `index.ts` exporta solo la API pública que no es pantalla: hooks, tipos, componentes chicos y constantes. Nunca screens, páginas ni formularios pesados. Las páginas de `app/**` importan las screens por ruta directa —quedan exentas de la frontera— para no compilar las demás rutas del módulo. Dentro de `src/modules`, un módulo importa de otro solo su `index.ts`, salvo los genéricos de settings listados en `eslint.config.mjs` (`hooks`, `types`, `lib`, `constants`, `components/layout`, `components/profile-ui`, `settings-gate`), que se pueden tomar por ruta directa. En Finanzas, cada capability exporta su API en su `index.ts`; dentro de una capability los archivos se importan entre sí y otra capability la importa solo desde su `index.ts`, y puede importar `finance/shared`. ESLint aplica la frontera y la excepción de settings.

La galería es la única excepción de frontera: sus demos montan los componentes reales de Finanzas y Notificaciones, así que `src/modules/galleries/**` puede importarlos por ruta directa. Está documentado en `eslint.config.mjs`; el resto de módulos no tiene ese permiso. `src/shared` no importa features; el nav del sidebar se registra desde la composición de la app.

Un archivo se borra cuando la screen nueva lo reemplaza y ningún import lo usa.

## Settings vs módulo de producto

`MODULE_REGISTRY` incluye `finance`, `agenda`, `projects`, `health` y `keepAwake`; `keepAwake` se muestra siempre en el sidebar y no tiene `user_modules` ni configuración guardada. Un módulo sin pantallas de producto no declara `ModuleAppNav`: su ruta monta un `Empty` con el icono y el nombre del módulo y el enlace a su ajuste.

| Slug                     | App routes                                    | Nav                                                           |
| ------------------------ | --------------------------------------------- | ------------------------------------------------------------- |
| `finance`                | `/finance/*`                                  | `FINANCE_APP_NAV` con secciones                               |
| agenda, projects, health | `/agenda`, `/projects`, `/health` (en camino) | entrada plana en el sidebar; su configuración vive en Ajustes |
| `keepAwake`              | `/keep-awake`                                 | entrada plana fija, sin `user_modules` ni ajustes guardados   |

Home e Inteligencia no son slugs de `MODULE_REGISTRY`: son entradas propias del menú principal (`/home` e `/intelligence`).

## Fuera de alcance de estas convenciones

- Inventar tab bar para un módulo de una sola pantalla.
- Usar `Tabs*` locales en un módulo hoja (Keep Awake es el molde: hero + sheets).
- Duplicar `ModuleTabBar` dentro del feature.
- Inventar una constante `APP_ROUTES` sin `page.tsx` (los presupuestos de finance viven en `/finance/planning`).

## PR checklist (módulo nuevo)

- [ ] Rutas en `APP_ROUTES` + `proxy.ts`.
- [ ] Páginas bajo `app/(app)/` montan la screen del módulo por ruta directa.
- [ ] Con secciones: `ModuleAppNav` + `ModuleSectionLayout`; sin copiar tab bar de finance.
- [ ] Hoja: sin `items`; fila sidebar.
- [ ] Header vía shell / `usePageHeader`; sin título duplicado en el body.
- [ ] Título en `shell/header/page-title.ts` o header hook.
- [ ] Docs en `docs/modules/<slug>/` siguiendo [_templates/module](../_templates/module/README.md).
- [ ] Specs de match de nav si hay `extraActiveHrefs` / `matchExact`.

Hoja (además):

- [ ] Un hero (estado + número/CTA); secundario en una hoja (`Drawer` + `SheetHeader`), no en `Tabs*`.
- [ ] Edición = borrador hasta Guardar/Aceptar; Cerrar descarta.
- [ ] Estado activo visible en la página (chip, punto, badge).
- [ ] Eventos en hoja flotante (`Drawer` con `FLOATING_SHEET_CONTENT_CLASS`).
- [ ] La screen compone; sin panel que solo reenvía props.

## Evidencia

- Tipos: `src/shared/types/module-nav.types.ts`
- Match: `src/shared/lib/nav/module-nav-active.ts` + `module-nav-active.spec.ts`
- Layout: `shell/module-section-layout.tsx`, `shell/module-tab-bar.tsx`, `shell/app-sidebar.tsx`, `shell/header/app-header.tsx`
- Finance: `src/modules/finance/shared/constants/nav.ts`, `shared/components/layout/layout.tsx`
- Keep Awake (hoja): `KeepAwakeLayout`, `src/modules/keep-awake/screens/keep-awake-screen.tsx`
- Shell autenticado: `app/(app)/layout.tsx`
- Placeholder: `app/(app)/agenda/page.tsx`, `app/(app)/projects/page.tsx` y `app/(app)/health/page.tsx`
