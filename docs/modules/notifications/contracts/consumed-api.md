# Notifications — contrato HTTP/WS (consumo)

Dueño: `personal-os-back/docs/modules/notifications/`.

| Cliente                                    | Backend                                                                                                  |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `GET /notifications`                       | lista cursor-paginada `{ items, nextCursor, hasMore }`; query `cursor`, `limit`, `channel`, `unreadOnly` |
| `GET /notifications/unread-count`          | `{ count }`                                                                                              |
| `PATCH /notifications/:id/read`            | marca una notificación como leída                                                                        |
| `PATCH /notifications/read-all`            | marca todas como leídas                                                                                  |
| `POST /notifications/push-tokens`          | `platform: web` + JSON PushSubscription                                                                  |
| `DELETE /notifications/push-tokens/:token` | Desactiva el token (el PATCH antiguo queda como alias)                                                   |
| WS `notification.new`                      | room `user:{sub}`                                                                                        |

Query keys: `NOTIFICATIONS_QUERY_KEY`, `NOTIFICATIONS_UNREAD_QUERY_KEY` (`['notifications','list']`, `['notifications','unread-count']`).

`useNotifications` usa `useInfiniteQuery` con cursor opaco: la primera página no manda `cursor`, `limit` es 20 por defecto y `getNextPageParam` avanza con `nextCursor` mientras `hasMore` sea verdadero.
