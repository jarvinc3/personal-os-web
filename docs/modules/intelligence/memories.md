# Memorias del agente (#659)

El agente puede recordar datos del dueño entre conversaciones («el café va en Comida»), pero solo los guarda cuando él los confirma. La web los muestra, los edita y los borra en **Ajustes → Agente e IA**, y pide la decisión en el chat con una tarjeta.

Modelo, reglas y endpoints pertenecen al back: [memories.md de personal-os-back](../../../../personal-os-back/docs/modules/intelligence/capabilities/memories.md). Aquí queda el consumo y la interfaz.

## API que consume

| Uso                 | Petición                                             | Respuesta                        |
| ------------------- | ---------------------------------------------------- | -------------------------------- |
| Lista de Ajustes    | `GET /api/intelligence/memories?status=CONFIRMED`    | `AiMemoryDto[]`                  |
| Editar un dato      | `PATCH /api/intelligence/memories/:id` `{ content }` | `AiMemoryDto` (queda confirmado) |
| Borrar un dato      | `DELETE /api/intelligence/memories/:id`              | `204`                            |
| Guardar propuesta   | `POST /api/intelligence/memories/:id/confirm`        | `AiMemoryDto`                    |
| Descartar propuesta | `POST /api/intelligence/memories/:id/discard`        | `204`                            |

Los tipos salen del contrato generado (`AiMemoryDto`, `AiMemoryProposalDto` y `UpdateAiMemoryDto`) en `types/memories.types.ts`. Los endpoints viven en `API_ENDPOINTS.INTELLIGENCE` y los hooks en `hooks/memories/use-agent-memories.ts`; la clave de caché es `AGENT_MEMORIES_QUERY_KEY`.

Un 409 al confirmar es el tope de 100 memorias confirmadas y se muestra con el mensaje que manda el back, en español. Un 404 al editar o borrar se explica como «Ese dato ya no está guardado.». El dato que la API rechaza por número de cuenta, tarjeta, contraseña o token llega con su motivo en español; la web no lo traduce ni lo reescribe.

## Ajustes → Agente e IA

La pantalla es `/settings/ai` (`AiSettingsScreen`) y el dueño del bloque es el módulo de inteligencia: `AgentMemoriesSection`, exportada por su `index.ts` y compuesta por la pantalla de Ajustes.

- La lista llega agrupada por app: primero **General** (los datos sin módulo) y después los módulos por nombre visible. El nombre del grupo sale del `moduleSlug`, que el back toma del primer tramo de la ruta de la vista (`finance` → Finanzas).
- Cada fila muestra el dato con el color y el icono de su app. Mantener presionada la fila o hacer clic derecho abre su menú contextual con **Editar** y **Borrar**; deslizarla hacia la izquierda revela esas mismas dos acciones. La fila no tiene botones sueltos: la edición y el borrado viven en el menú y en el gesto, alimentados por la misma lista de acciones.
- Editar abre una hoja por ruta `?sheet=intelligence-memory&sheetId=<id>`, con el mismo patrón que el resto de Ajustes. El campo corta en 280 caracteres, muestra el contador y solo habilita **Guardar** con cambios; cerrar con cambios pide confirmación. Guardar deja el dato confirmado y refresca la lista.
- Borrar abre un `AlertDialog` que repite el dato y avisa que no se puede deshacer. La lista se refresca al terminar.
- Estados: carga con esqueletos, error con reintento y vacío explicando que un dato aparece cuando se confirma en el chat.

## Tarjeta en el chat

Cuando un turno propone un dato, la respuesta trae `memoryProposal` con `id` y `content`; el historial de la conversación lo devuelve mientras siga pendiente, así que la tarjeta también vuelve a su sitio al recargar. Se pinta bajo la burbuja del agente con el componente `AgentMemoryProposalCard`.

- **Guardar** confirma la propuesta y la tarjeta queda «Guardado»; **Descartar** la borra y queda «Descartado». Los dos botones se bloquean mientras corre la petición.
- Un fallo deja el mensaje en la propia tarjeta y los botones disponibles para reintentar o descartar.
- Confirmar o descartar refresca la lista de Ajustes y el caché del chat.

## Marca «Sin usar»

`AiMemoryDto` publica `unused`: `true` cuando el dato lleva seis meses o más sin usarse, contados por el back desde `last_used_at` o, si nunca se usó, desde `created_at`. La fila de Ajustes muestra entonces una etiqueta discreta «Sin usar», con la explicación en el `title`; el texto de la sección aclara que esos datos siguen activos.

La marca es solo informativa: no borra, no desactiva y no cambia lo que el agente puede usar. Usar la memoria la quita. Los dos criterios se cubren en `agent-memory-row.spec.ts`.

## Pruebas

- `agent-memories.spec.ts`: agrupación por módulo, orden y mensajes de error.
- `agent-memory-row.spec.ts`: la marca «Sin usar» aparece solo cuando el back la publica y la fila no pinta botones sueltos.
- `agent-memory-actions.spec.ts`: la lista de acciones ofrece Editar y Borrar como acciones rápidas y marca Borrar como destructiva.
- `agent-memory-form.spec.ts`: tope de 280, campo vacío y normalización a una línea.
- `agent-memory-proposal.spec.ts`: estados de la tarjeta, avisos y cuándo se ofrecen los botones.
