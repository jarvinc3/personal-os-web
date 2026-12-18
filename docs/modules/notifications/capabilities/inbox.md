# Capacidad: inbox

## Flujo

1. `useNotifications(readFilter)` lista paginada IN_APP con scroll incremental (`cursor`/`limit`, `Cargar más`). Cada pestaña tiene su propia lista en la caché (`["notifications","list",filtro]`).
2. Tabs `Todas` / `No leídas` / `Leídas`. La pestaña «No leídas» manda `unreadOnly=true` y la filtra el servidor, así que trae las no leídas aunque no estén en la primera tanda; «Leídas» se filtra en el cliente porque el contrato no tiene `readOnly`.
3. Los contadores de las pestañas no se calculan sobre lo cargado: «No leídas» usa `GET /notifications/unread-count`, el mismo número que la campana, y «Leídas» no muestra número porque el contrato no publica ese total.
4. El filtro por app ofrece todas las apps de `MODULE_SLUGS_ORDER`, no solo las que ya aparecieron en la primera tanda.
5. `groupNotificationsByDate` agrupa la UI; cada notificación es una fila-card independiente dentro de su grupo y las filas esqueleto copian esa forma en la primera carga.
6. Ícono y color: categoría del movimiento (`data.categoryIcon` / `data.categoryColor`) con respaldo al módulo.
7. Tap fila → `PATCH /notifications/:id/read`; si `data.transactionId`, abre `TransactionDetailSheet`. Una notificación sin leer ofrece además **Marcar como leída** en su menú contextual y al deslizarla; las ya leídas no tienen acciones propias y no abren menú contextual.
8. Menú header → marcar todas / abrir prefs (canales + quiet hours sheet).
9. Si `channels.inApp=false`, el backend devuelve lista vacía y no se muestra el toast; el canal compartido sigue conectado con la sesión para que el progreso de Gmail llegue a Inteligencia.

## Header

`variant: secondary` (back, sin campana duplicada).

## Criterios

- `AC-NTF-W-001` — Given IN_APP on, When llega `notification.new` y pathname no es `/notifications`, Then toast + invalidate list/unread.
- `AC-NTF-W-002` — Given ya en `/notifications`, When `notification.new`, Then invalidate **sin** toast (evita duplicar).

Evidencia: `notifications-screen.tsx`, `notification-row.tsx`, `notifications-blocked-state.tsx`, `use-notifications.ts`, `notification-visual.ts`, `group-notifications-by-date.ts`.
