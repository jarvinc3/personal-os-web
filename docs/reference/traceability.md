# Matriz de trazabilidad — personal-os-web

Cada fila: documentación destino y evidencia de código. El seguimiento de estado, roadmap y hallazgos vive en GitHub Issues del repositorio (label `roadmap`).

| Área                     | Doc                                                                                                | Código                                                                                            |
| ------------------------ | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Auth                     | `modules/auth/`                                                                                    | `src/modules/auth/`, `app/(auth)`, `app/auth/callback`                                            |
| Settings                 | `modules/settings/`                                                                                | `src/modules/settings/`, `app/(app)/settings/**`                                                  |
| Notifications            | `modules/notifications/`                                                                           | `src/modules/notifications/`, `public/sw.js`                                                      |
| Intelligence             | `modules/intelligence/`                                                                            | `src/modules/intelligence/`, `app/(app)/intelligence/**`                                          |
| Overlay del agente       | `modules/intelligence/agent-overlay.md`                                                            | `src/modules/intelligence/components/agent/**`, `src/shared/components/agent-chat/`               |
| Finance                  | `modules/finance/`                                                                                 | `app/(app)/finance/**`, `src/modules/finance/**`                                                  |
| Keep Awake               | `modules/keep-awake/`                                                                              | `src/modules/keep-awake/`, provider en `app/(app)/layout.tsx`                                     |
| Home                     | `modules/home/`                                                                                    | `app/(app)/home/page.tsx`, `src/modules/home/screens/home-screen.tsx`                             |
| Help                     | `modules/help/`                                                                                    | `app/(app)/help/**`, `src/modules/help/`                                                          |
| Galleries                | `modules/galleries/`                                                                               | `app/(app)/settings/appearance/**`, `src/modules/galleries/`                                      |
| Agenda, Proyectos, Salud | `modules/README.md`                                                                                | `app/(app)/{agenda,projects,health}/page.tsx`, ajustes en `src/modules/{agenda,projects,health}/` |
| AI histórico             | `modules/ai/` — chat retirado en AI-0; el actual vive en `modules/intelligence/`                   | —                                                                                                 |
| Landing                  | repo `personal-os-landing` (Astro)                                                                 | `next.config.mjs` (redirecciones permanentes)                                                     |
| API client               | `infrastructure/api-client.md`                                                                     | `src/config/api-client.ts`                                                                        |
| Routes                   | este mapa                                                                                          | `src/shared/constants/app-routes.ts`, `app/`                                                      |
| Defaults prefs           | settings overview                                                                                  | `src/modules/settings/constants/user-settings-defaults.ts`                                        |
| Auth reglas              | `modules/auth/rules/session.md`                                                                    | `BR-AUTH-001`–`008`                                                                               |
| NTF cliente              | `modules/notifications/rules/channels.md`                                                          | `BR-NTF-W-*`; dominio quiet hours = backend `BR-NTF-001`                                          |
| Finance UI               | `modules/finance/rules/gate.md`                                                                    | `BR-FIN-W-*`; ledger = backend `BR-FIN-*`                                                         |
| Keep Awake               | `modules/keep-awake/rules/session.md`                                                              | `BR-KAW-001`–`005`                                                                                |
| Docs cerrados            | `archive/` (pendientes, registro de revisión, auditorías y mockups)                                | histórico; no es fuente de comportamiento vigente                                                 |
| Trabajo abierto          | [Issues con label `roadmap`](https://github.com/jarvinc3/personal-os-web/issues?q=label%3Aroadmap) | sin código todavía                                                                                |

La landing vive en el repo hermano `personal-os-landing`; este cliente solo redirige sus rutas públicas (ver `src/shared/constants/landing.mjs`).
