# AI — contrato (consumo)

> **Histórico.** Lo consumía el chat retirado en AI-0; los endpoints descritos se retiraron. El contrato vigente está en `personal-os-back/docs/modules/intelligence/contracts/http.md`.

Dueño: `personal-os-back/docs/modules/intelligence/contracts/http.md`.

| Cliente                                                | Backend                                                 |
| ------------------------------------------------------ | ------------------------------------------------------- |
| `GET /ai/providers`                                    | Settings (`useAiProviders`, query `['ai','providers']`) |
| `GET/POST /ai/sessions`, `GET/DELETE /ai/sessions/:id` |                                                         |
| `POST /ai/chat`                                        | fallback                                                |
| `POST /ai/chat/stream`                                 | SSE                                                     |
| `POST /ai/actions/:id/execute\|cancel`                 |                                                         |
| WS `ai.response`                                       | namespace `/notifications`                              |

Query keys: `['ai','sessions']`, `['ai','session', id]`, `['ai','providers']`.
