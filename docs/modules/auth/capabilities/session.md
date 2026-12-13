# Capacidad: sesión

## Bootstrap

Montado en raíz (`AuthBootstrapProvider` → `useAuthBootstrap`):

1. `onAuthStateChange` (`INITIAL_SESSION`, refresh, sign-in/out).
2. Fallback 3s si no llegó `INITIAL_SESSION`.
3. Con sesión: `establishAuthenticatedSession` → `hydrateAuthUser` (`GET /users/me`) → store + `PROFILE_QUERY_KEY`.
4. `TOKEN_REFRESHED` con perfil ya hidratado: solo actualiza tokens, no re-fetch.
5. `bootstrapped=true` al terminar (o al fallar y limpiar). Hasta entonces `useAuthGuard().isLoading`.
6. En `/login` no se hidrata la sesión guardada: el proxy ya no encontró claims. El formulario se muestra sin esperar a `bootstrapped`, y un login o registro exitoso marca `bootstrapped=true` aunque el bootstrap siga pendiente.

## Login / registro

| Flujo                                    | Resultado                                                               |
| ---------------------------------------- | ----------------------------------------------------------------------- |
| Login OK                                 | Hidrata perfil → toast → la vista pedida (`next`) o `/home`             |
| Registro con sesión inmediata            | Igual: la vista pedida (`next`) o `/home`                               |
| Registro pendiente de email              | code `REGISTER_PENDING_VERIFICATION` → `/verify-email?email=`           |
| Perfil backend inválido o error HTTP/red | `BackendProfileUnavailableError` → `revokeAuthSession`; no entra al app |

Google: `loginWithGoogle({ next })` → redirect IdP → `GET /auth/callback?code&next=`. `next` se usa tal cual en el redirect post-exchange (p. ej. `/settings` en delete). Sin `code` o error de exchange → `/login`.

## Volver a la vista pedida

Un enlace a una vista interna sin sesión no se pierde. La guarda manda a `/login?next=<ruta>` y el login devuelve a esa ruta, con correo y contraseña, registro o Google.

- El `next` se lee de la URL al iniciar sesión (`loginNextTarget`), no con `useSearchParams`: así el formulario sigue saliendo completo en el HTML (#345).
- Solo se acepta una ruta propia del mismo origen, que esté detrás de la sesión y que exista en `app/` (`resolveLoginNextTarget` en `auth-redirect.ts` + `isKnownAppPath`). Con otro origen, `//`, `\`, una pantalla de acceso o una ruta que ya no existe se entra a `/home`.
- `/login` abierto a mano, sin `next`, entra a `/home`.

El formulario se pinta desde el HTML: la pantalla no lee la URL y los sheets de móvil viven en su propio `Suspense` con `useSheetParam`. Mientras React hidrata, campos y botones están deshabilitados y el botón principal dice «Preparando…» (`useHydrated` + `resolveAuthFormGate`); antes el formulario no existía en el primer pintado y un clic en ese hueco se perdía sin error (#345). `LoginForm` y `RegisterForm` son `<form>` reales con `type="submit"`, así Enter envía desde la contraseña y el correo solo mueve el foco a la contraseña.

## Errores y contraseña

- El texto de Supabase nunca llega al usuario: cada código conocido tiene su mensaje en español y un código desconocido deja el respaldo de la operación.
- Credenciales inválidas no dicen si falló el correo o la contraseña.
- Registro y login exigen antes de enviar la misma política que Supabase: 6 caracteres como mínimo, con mayúscula, minúscula y número.

## Recuperación de contraseña

1. En el login, «¿Olvidaste tu contraseña?» abre `/forgot-password` (desktop y sheet del teléfono).
2. `resetPasswordForEmail(email, { redirectTo })`; el correo lo manda Supabase y vuelve a `/auth/callback?next=/reset-password`.
3. El callback canjea el `code` y deja la sesión; `/reset-password` la lee con `useRecoverySession` (no usa `useAuthGuard`, que exige perfil hidratado).
4. La contraseña nueva se valida con la misma política que el registro y se guarda con `updateUser({ password })`.
5. Se cierra la sesión y se vuelve a `/login` con un aviso: entrar con la contraseña nueva es el último paso.

- Un correo sin cuenta responde igual que uno con cuenta: Supabase devuelve `user_not_found` y la pantalla no lo distingue, para no revelar qué correos están registrados.
- Sin sesión (enlace vencido, ya usado o abierto en otro navegador que el que lo pidió) la pantalla dice que el enlace ya no sirve y ofrece pedir otro.
- Si el cierre de sesión falla después de guardar, no se navega y se explica: ir a `/login` con la sesión abierta acabaría rebotando a `/home`.

Evidencia: `password-recovery.ts`, `use-password-recovery.ts`, `forgot-password-form.tsx`, `reset-password-form.tsx`, `app/auth/callback/route.ts`.

## 401

`api-client` en 401 emite `authEvents.emitUnauthorized` (salvo `suppressUnauthorizedEvent`). Bootstrap: clear store, quita `PROFILE_QUERY_KEY`, `signOut`, toast “Sesión expirada”.

## Logout

1. `deactivatePushTokenIfPresent`
2. `supabase.auth.signOut`
3. `clearAuthState` + remove profile queries → `/login`

## Delete account

- Password: sheet en Settings reautentica y `DELETE /users/me`.
- Google-only: `sessionStorage.pendingAccountDeletion='1'` + OAuth `next=/settings` → `PendingAccountDeletionHandler` → `deleteAfterReauth`. Alternativa pública `/delete-account`.

## Criterios

- `AC-AUTH-001` — Given JWT válido y fila `users`, When login, Then store tiene `user.profile` y navegación a la vista pedida (`next`) o a `/home`.
- `AC-AUTH-005` — Given un `next` que sale de la app o apunta a una ruta que no existe, When login, Then navegación a `/home`.
- `AC-AUTH-002` — Given 401 del API sin `suppressUnauthorizedEvent`, When `apiGet`/`apiPost`, Then sign-out + toast “Sesión expirada”.
- `AC-AUTH-003` — Given `/users/me` 404/4xx/5xx o body sin `id`+`email`, When hidratar, Then no queda sesión de app.
- `AC-AUTH-004` — Given el HTML de `/login` antes de hidratar, When el usuario intenta escribir o enviar, Then los controles están deshabilitados y el envío no se pierde en silencio.

Evidencia: `use-auth.ts`, `use-auth-bootstrap.ts`, `hydrate-auth-user.ts`, `app/auth/callback/route.ts`, `proxy.ts`.
