# Sugerencias del agente por vista (#408)

La fila muestra hasta tres sugerencias activas del back para la vista actual. Consume `GET /api/intelligence/view-suggestions` y `DELETE /api/intelligence/view-suggestions/:id` de back #358.

## Dónde aparece

- **Fuera del overlay:** una fila horizontal en todas las vistas principales, en móvil y en escritorio, siempre que no haya un sheet, un picker ni el chat abiertos. Se excluyen los formularios de alta y edición, el paso a paso de aprobar una propuesta, Ajustes y la administración de Inteligencia (`shouldShowViewSuggestions`, #770).
- En **móvil** flota encima del tab bar cuando la vista lo tiene y, si no, sobre el borde inferior con el área segura.
- En **escritorio** vive en un pie del shell, fuera del área que hace scroll: no tapa el contenido ni los controles de la vista.
- **Dentro del overlay:** la misma fila va encima del composer, siempre con las sugerencias activas.
- La fila tiene scroll horizontal y un fundido en los bordes cuando el contenido no cabe. No lleva paginación.
- La fila fija mide su alto y lo publica en `--view-suggestions-offset`; el shell autenticado suma ese alto al relleno inferior del contenido en móvil y `ModuleSectionLayout` lo suma al fundido del tab bar, así no tapa la última tarjeta (#468).
- Tocar un badge precarga su prompt en el composer; **no lo envía**. Tocar uno dentro del overlay hace lo mismo sin cerrar nada.
- La fila se oculta mientras hay una hoja (`Drawer`) abierta para no quedar detrás de la hoja. La vista con sheet se atiende dentro del overlay, que calcula su alcance con `route + sheet`.

## Datos del badge

Cada sugerencia conserva `label` y `prompt`. Cuando el back manda un `badge` estructurado, la fila pinta el dato real:

- `kind: "budget_usage"` con `categoryName` y `percentUsed` → «Alimentación 117%», con un decimal como máximo (117.5).
- `kind: "budget_limit"` con `limit` y `currency` → «Tope RD$ 6,500» con `money.ts`.

La forma la publica el contrato (`ViewSuggestionBadgeDto`): `percentUsed` es un número y `limit` una cadena decimal, así que no hay campos opcionales que suplir. Si el `badge` falta, la sugerencia la generó el modelo y se usa su `label`. La regla es `viewSuggestionText` y tiene su spec.

## Descartar

- **Cada badge lleva su X**, también en la fila de la página. La X abre el `AlertDialog` «¿Descartar esta sugerencia?» con el cuerpo «No volverá a aparecer en <vista>. Esta acción no se puede deshacer.» y los botones Cancelar / Descartar (rojo).
- Cancelar no cambia nada. Descartar llama al `DELETE`, quita la sugerencia de todas las cachés de la fila y el back no la vuelve a generar para esa vista.
- Un fallo al descartar deja el diálogo abierto, muestra un toast y permite reintentar.
- Ya no existe una X de sesión que oculte la fila entera: el descarte es por sugerencia y persistente.
- Un fallo al cargar sugerencias deja la fila vacía sin bloquear el chat ni el resto de la vista.

## Acción de una sugerencia

El back manda `action` en el chip «Tope de …» de Planificación (`finance_budget_update_limit` en `PENDING`); el chip de uso y las sugerencias del modelo pueden traerla o no. Al seleccionar una sugerencia con acción, la card «Presupuesto …» aparece encima de la fila y ofrece Aplicar y Descartar con el mismo cliente de `/api/intelligence/actions` que usa el turno.

- Tocar un chip de la fila de afuera abre el overlay con esa sugerencia ya elegida: el prompt se precarga, el chip queda marcado y su card aparece encima de la fila. Tocar un chip dentro del overlay hace lo mismo sin cerrar nada.
- Tocar un chip sin acción solo precarga el prompt: no aparece card ni se marca acción.
- La acción no se ejecuta sola: Aplicar confirma la propuesta y Descartar la cancela sin cambiar el presupuesto.
- Si el back responde un fallo (por ejemplo, el tope cambió desde que se propuso), la card muestra el error y no se da por aplicada.
- Al confirmar o cancelar se invalidan las consultas de Finanzas, las sugerencias de la vista y la actividad del agente, así el badge y el tope nuevos se ven sin recargar.

## Alcance

`buildViewSuggestionScope` usa `route` más `view` (el tab de la URL) o `sheet`. No incluye filtros ni entidad, igual que el recurso del back. `viewSuggestionScopeFromContext` reutiliza el contexto del overlay para que las sugerencias de un sheet sean las del sheet.

## Código

- `src/modules/intelligence/components/suggestions/view-suggestions-bar.tsx` — fila exterior y descarte con confirmación.
- `view-suggestions-row.tsx` — fila reutilizable, scroll, fundido, badges y X.
- `suggestion-discard-dialog.tsx` — diálogo compartido con la fila exterior y el overlay.
- `src/modules/intelligence/hooks/use-view-suggestions.ts` — consulta, descarte e invalidación de caché.
- `src/modules/intelligence/lib/suggestions/view-suggestions.ts` — alcance y query string, con su spec.
- `src/modules/intelligence/lib/suggestions/view-suggestions-visibility.ts` — vistas que muestran la fila exterior y exclusiones de captura y configuración, con su spec.
- `src/modules/intelligence/lib/suggestions/view-suggestion-label.ts` — texto del badge con dato real, con su spec.
- `agent-chat-overlay.tsx` — fila interior, precarga desde `?suggestion=` y descarte.

Back: [personal-os-back#358](https://github.com/jarvinc3/personal-os-back/issues/358).
