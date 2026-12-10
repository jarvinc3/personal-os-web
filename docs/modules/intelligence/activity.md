# Actividad del agente (#661)

Ajustes → Agente e IA muestra lo que el agente hizo con los datos del dueño: cada acción con su antes y después, el módulo que cambió, de dónde salió, su estado y un **Deshacer** cuando el back lo permite. Es la vista completa; la línea dentro del chat es [agent-overlay.md](./agent-overlay.md) (#660).

Reglas de dominio, ventana de 3 días y motivos del back: [actions.md de personal-os-back](../../../../personal-os-back/docs/modules/intelligence/capabilities/actions.md).

## API que consume

| Uso      | Petición                                                      | Respuesta                                            |
| -------- | ------------------------------------------------------------- | ---------------------------------------------------- |
| Lista    | `GET /api/intelligence/actions?module=&state=&limit=&cursor=` | `AiActionPageDto` (`items`, `nextCursor`, `hasMore`) |
| Deshacer | `POST /api/intelligence/actions/:actionId/undo`               | `AiActionResultDto`                                  |

- El cursor es opaco y **no guarda los filtros**: cada página repite `module` y `state`. Se piden 20 por página (`AGENT_ACTIVITY_PAGE_SIZE`).
- `state` acepta `pending`, `applied`, `failed`, `cancelled` y `undone`. El filtro por módulo usa `module`, el slug del módulo que cambió.
- Cada paso de una acción entre módulos es una fila propia y se deshace por separado; la web no los agrupa.
- Un 409 al deshacer trae el motivo en español: «El plazo para deshacer venció.», «El registro cambió después», «Esta acción no se puede deshacer», etc. Se muestra en un toast y la lista se refresca para actualizar el motivo de la fila.

Los tipos viven en `types/agent-activity.types.ts`. El contrato declara `undoBlockedReason` como objeto porque el DTO del back no fija su tipo; el alias local lo corrige a texto y lo documenta.

## La sección

`AgentActivitySection` (módulo de inteligencia, exportada por su `index.ts`) se compone dentro de la pantalla de `/settings/ai`, debajo de las memorias.

- **Fila**: el `title` con antes y después que arma el back («Tope de Comida 6,500 → 8,000»), el módulo con su icono y color, el origen (`Chat`, `Sugerencia`, `Correo`, `Otro`), la fecha y hora en la zona del usuario y el modelo que procesó la acción con su proveedor cuando el back lo registró («Modelo: qwen/qwen3.8-27b · Groq»). Si el modelo no está registrado, la fila dice «Modelo no registrado»: nunca se inventa uno. El estado es una etiqueta: Pendiente, En proceso, Aplicada, Falló, Cancelada o Deshecha.
- **Deshacer** solo aparece en una acción aplicada. Si el back publica `undoable: false`, el botón queda deshabilitado y el motivo se lee debajo, enlazado con `aria-describedby` para que también llegue con teclado y en móvil. Mientras corre, el botón se bloquea y dice «Deshaciendo…».
- **Filtros** de módulo y estado, dentro de la misma tarjeta. Las opciones de módulo salen de las filas ya cargadas más el módulo elegido, porque el API no publica un catálogo de módulos; así el filtro nunca pierde su valor. Los filtros viven en el estado de la sección, no en la URL: ninguna hoja se abre aquí.
- **Paginación**: scroll infinito con `useInfiniteQuery` y `InfiniteListSentinel`. Si falla la siguiente tanda, se conserva lo cargado y aparece el aviso con reintento.
- **Estados**: esqueletos con la forma de la fila mientras llega la primera tanda; `Empty` sin acciones, que ofrece quitar los filtros cuando hay alguno activo; error reintentable si falla la primera carga.

Deshacer invalida el chat, el caché de Finanzas y la actividad, igual que aplicar `#660`: la fila pasa a «Deshecha» y la acción original del dominio sigue existiendo (una acción que mueve saldo crea su movimiento compensatorio).

## Pruebas

- `agent-activity.spec.ts`: estado de la fila desde `status`/`outcome`, cuándo se ofrece Deshacer, motivo del back con respaldo, texto del modelo registrado o «Modelo no registrado» y estado de la sección.
- `agent-activity-filters.spec.ts`: opciones de módulo y estado, validación del estado elegido y ruta de cada página con su cursor.
- `agent-activity-undo.spec.ts`: botón activo, deshabilitado con motivo y «Deshaciendo…» leídos del HTML.
