# Módulos (web)

Implementados en `src/modules/` con rutas en `app/`.

| Módulo          | Código                       | Doc                                         | Rutas                                                                              |
| --------------- | ---------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| Auth            | `src/modules/auth/`          | [auth/](./auth/README.md)                   | `/login`, `/verify-email`, `/forgot-password`, `/reset-password`, `/auth/callback` |
| Settings        | `src/modules/settings/`      | [settings/](./settings/README.md)           | `/settings/**`                                                                     |
| Notifications   | `src/modules/notifications/` | [notifications/](./notifications/README.md) | `/notifications`                                                                   |
| Intelligence    | `src/modules/intelligence/`  | [intelligence/](./intelligence/README.md)   | `/intelligence/**`, overlay global del agente (`?sheet=agent-chat`)                |
| Finance         | `src/modules/finance/`       | [finance/](./finance/README.md)             | `/finance/**`, `/c/[token]` (pública)                                              |
| Keep Awake      | `src/modules/keep-awake/`    | [keep-awake/](./keep-awake/README.md)       | `/keep-awake`                                                                      |
| Home            | `src/modules/home/`          | [home/](./home/README.md)                   | `/home`                                                                            |
| Centro de ayuda | `src/modules/help/`          | [help/](./help/README.md)                   | `/help`, `/help/glossary`, `/help/guides`, `/help/faq`                             |
| Galerías        | `src/modules/galleries/`     | [galleries/](./galleries/README.md)         | `/settings/appearance/{cards,charts,components}`                                   |
| AI (histórico)  | —                            | [ai/](./ai/README.md)                       | chat retirado en AI-0; el overlay vigente vive en Intelligence                     |

## Apps en camino y solo Settings

**Agenda**, **Proyectos** y **Salud** se activan y configuran desde Ajustes (`/settings/{agenda,projects,health}`). Sus rutas `/agenda`, `/projects` y `/health` existen con un aviso «en camino» y enlace a su configuración; todavía no tienen pantallas de producto. Suscripciones dejó de ser un módulo aparte: su sección vive en los ajustes de Finanzas (`/settings/finance#suscripciones`), `/settings/subscriptions` redirige allí y su gestor está en `/finance/subscriptions`.

Chrome transversal: [architecture/module-conventions.md](../architecture/module-conventions.md).
