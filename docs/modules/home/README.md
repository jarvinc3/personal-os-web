# Home

Página de inicio post-login: saludo con nombre de perfil y las secciones de Finanzas (resumen mensual y semanal) y Keep Awake. No es `ModuleAppNav`; no tiene tab bar.

## Alcance

- Ruta `/home` bajo `app/(app)`.
- `useAuthGuard` + redirect a login si no hay sesión.
- Header: subtítulo `Hola, bienvenido` + `fullName` (perfil o user store).

## Fuera de alcance

- Dashboard financiero completo (eso es `/finance`).
- Lista de notificaciones (eso es `/notifications`).
- Atajos a Notificaciones o Configuración: el shell ya los ofrece en header y sidebar.

## Dependencias

`useProfile` (`GET /users/me`), `usePageHeader`, `APP_ROUTES`, shell `(app)`, `FinanceHomeMonthSummary`, `FinanceHomeWeeklySummary` y `KeepAwakeHomeSection`.

## Flujo del hub

1. Guard de auth del shell autenticado.
2. Título de header = nombre resuelto del perfil o usuario.
3. Monta `FinanceHomeMonthSummary`, `FinanceHomeWeeklySummary` y `KeepAwakeHomeSection`.

| ID           | Condición | Resultado                                                | Evidencia                                      |
| ------------ | --------- | -------------------------------------------------------- | ---------------------------------------------- |
| `BR-HOM-001` | Nombre    | `profile.fullName` else `user.fullName` else `"Usuario"` | `lib/display-name.ts` + `display-name.spec.ts` |

## Criterios

- `AC-HOM-001` — Given sesión, When `/home`, Then se ven el saludo y las secciones de Finanzas y Keep Awake.

## Evidencia

`src/modules/home/screens/home-screen.tsx`, `src/modules/home/lib/display-name.ts`, `app/(app)/home/page.tsx`.

Estado y trabajo pendiente: GitHub Issues del repo (`roadmap`).
