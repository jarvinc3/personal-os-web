# Overlay de chat del agente (#407)

El chat con el agente es una superficie global de la web autenticada. Se abre desde cualquier vista o sheet y no cambia de página: vive en la URL con `useSheetParam` (`?sheet=agent-chat`) y se cierra con Atrás.

## Apertura

- Pulsación larga en el `+` del tab bar o del FAB, con un anillo que se llena durante 500 ms. Un toque normal conserva la acción de crear.
- Clic derecho y pulsación larga con el clic izquierdo en desktop.
- `Ctrl/Cmd+K`.
- El ítem **Agente IA** de la barra lateral de escritorio.
- Si la vista con tab bar no registra acciones para el `+`, el tab bar muestra un botón del agente en su lugar.
- El header de las hojas de contenido muestra «?» cuando la hoja declara conceptos en `SHEET_GLOSSARY_TERMS`, y el icono del agente cuando no. Los pickers y las hojas de filtros no llevan ese botón.
- `AgentChatLauncherProvider` conecta esos controles del shell con `AgentChatHost` sin que `src/shared` importe el feature.

## Aspecto

- **Móvil: el tab bar se transforma en el composer.** El panel no tapa el dock: termina justo encima y el dock deja de pintar los atajos y el `+` para montar el campo «Pregúntale al agente…» con adjuntar, micrófono y enviar. La página de detrás queda difuminada y se reconoce.
- **Escritorio: modal centrado** de 720 px como máximo sobre el fondo difuminado, con la pista «Esc para cerrar · Ctrl/Cmd+K». No ocupa la pantalla completa.
- **Vistas sin tab bar:** el composer se monta al pie del panel y sube desde abajo.
- Header, de izquierda a derecha: historial, chip de contexto («Finanzas · Planificación»), chat nuevo y X. Quitar el contexto de un chat nuevo se hace con el control dentro del chip.
- La burbuja del usuario es neutral oscura, no el color primario. La respuesta del agente lleva su avatar verde, burbuja clara y la card de acción debajo.
- El composer usa `InputGroup` y `InputGroupTextarea`; adjuntar y micrófono se ven deshabilitados con el tooltip «Próximamente». El envío es el botón oscuro con flecha.
- Antes del primer token se ven tres puntos en la burbuja del agente. El estado del stream se anuncia por `aria-live`, sin una línea visible extra.
- El chat vacío usa `Empty` con el contexto actual.
- Con `prefers-reduced-motion` se reduce la animación y con `prefers-reduced-transparency` el panel se pinta opaco y sin desenfoque.

## Cierre

- X, Esc, Atrás y el tirón hacia abajo al final de la lista.
- El tirón solo aparece al final de una conversación que de verdad se desplaza. La pista «Suelta para cerrar» va debajo del último mensaje, sobre el composer. En un chat corto no hay zona de tirón, así que no se cierra por accidente; el scroll normal nunca cierra.
- No se cierra al tocar el fondo.
- El foco entra al campo al abrir, queda atrapado entre el panel y el dock del composer, y vuelve al control que abrió el overlay al cerrar.

## Contexto

Al abrir el overlay se guarda en `?agentContext=` el contexto de invocación: ruta, `view` o `sheet`, entidad de una ruta de detalle de Finanzas y filtros de la URL. Viaja al crear la conversación y en cada mensaje. El chip del header muestra la sección actual («Finanzas · Planificación»).

La clave de «la última conversación de esta vista» es **ruta + vista/hoja + entidad**, sin filtros, y se calcula igual que en el back: `agentInvocationContextKey` arma esa vista, ordena las claves, serializa en JSON canónico y devuelve su SHA-256 en hexadecimal. Los dos ejemplos de `budget-chat.md` (con y sin entidad) están fijados en `agent-chat-context.spec.ts`. Cambiar el mes, una búsqueda o un orden no cambia la clave, así que retoma la misma conversación; la caché de la consulta usa la misma vista como clave. Los filtros siguen viajando al agente en el contexto, pero no entran en la clave. `agentContextViewLabel` da el nombre corto de los textos de descarte.

## Conversaciones

- La última conversación del contexto se retoma al abrir. Si no hay, el overlay arranca vacío.
- El historial abre una hoja (`Drawer`) por URL (`?picker=agent-history`) con las conversaciones del dueño; elegir una cambia `sheetId` y nuevo chat deja el overlay sin conversación.
- «Nuevo chat» ignora la última conversación cacheada: el primer mensaje crea una conversación nueva y los mensajes viejos no reaparecen (#641).
- Un chat nuevo usa el contexto actual por defecto y permite quitarlo antes del primer mensaje.
- El título sale del primer mensaje.

## Respuesta y estados

- El envío usa `POST /intelligence/conversations/:id/messages` con `stream: true` y un `clientMessageId` UUID por turno. El back responde SSE (`start`, `status`, `chunk`, `reset`, `done`, `error`); el cliente pinta los trozos en el mismo mensaje y limpia el texto parcial cuando llega `reset`.
- Si el stream termina sin `done`, la app intenta **una vez** recuperar el turno con el mismo `clientMessageId`: el back reanuda o devuelve la respuesta guardada, sin duplicar el mensaje del usuario. Si vuelve a fallar, deja el error visible.
- Los fallos se explican en español y conservan el código real para el log: corte del stream, evento `error` del proveedor, 408, 429, 402, 503, red caída y sesión expirada. El texto técnico del proveedor no se pinta.
- «Reintentar» reenvía el mismo `clientMessageId` y el mismo texto. Mientras responde, el composer se bloquea.
- La vista no se hidrata del refetch de la conversación mientras hay un turno local en curso o recién terminado: la respuesta recién transmitida no desaparece cuando el refetch llega antes de cerrar el envío (#640).

## Herramientas del turno

- El stream suma dos eventos: `tool_start` (`callId`, `capabilityId`, `moduleSlug?`, `effect?`, `label`) y `tool_end` (`callId`, `capabilityId`, `ok`, `label`, `summary`, `actionId?`). El `label` llega ya redactado en español; el cliente nunca pinta ids, argumentos ni errores del proveedor.
- Cada llamada es una línea `Trace` en el mensaje del asistente, en el orden en que llegaron: mientras corre brilla con `shimmer` («Consultando presupuestos de diciembre…») y al cerrar pasa al pasado («Consulté presupuestos de diciembre»). Una llamada fallida pinta su etiqueta en rojo, sin romper la respuesta.
- Con una sola consulta queda su línea. Con dos o más se agrupan en «Consulté N cosas» (y «, 1 falló» si alguna falla): el grupo se ve abierto mientras alguna corre y queda plegado al terminar; se abre al tocarlo.
- El historial devuelve las mismas llamadas en `toolCalls` del mensaje del asistente, con etiqueta y resultado redactados, y el mensaje las pinta en estado final.
- Si una llamada creó una acción (`actionId`), la card «Aplicar» sale de las `actions` del turno como siempre: la línea de la herramienta explica qué pasó y no duplica la card.
- Accesibilidad: las líneas en curso van en una región `aria-live="polite"` y el estado general del turno sigue en su región aparte, así que solo se anuncia lo que cambia. El brillo y el plegado respetan `prefers-reduced-motion`.

## Uso diario de IA

- El medidor vive **encima del composer**, en el panel de escritorio y en el dock del tab bar (lo monta `AgentChatOverlayComposer`): es el punto donde el dueño decide enviar, así que ve su margen antes de escribir. Muestra el anillo y «74 % usado hoy» con `Context`; al tocarlo, el detalle con la barra y la etiqueta del cupo.
- Los datos salen de `GET /intelligence/conversations/usage` (`usedPercent`, `remainingPercent`, `state`, `resetAt`). La consulta tiene su propia clave, fuera de la caché del chat, para que el refetch de la conversación no la repita.
- Cada `done` trae el mismo objeto en `usage`; el cliente lo escribe en esa caché y no hace otra petición por turno.
- El estado lo decide el back y el cliente no recalcula umbrales: `normal` no muestra aviso, `warning` pinta el medidor en aviso y «Vas por el N % de tu uso de IA de hoy», y `exhausted` lo pinta en destructivo con «El agente sigue respondiendo consultas, pero no hará cambios hasta mañana». Al 100 % el composer **no** se bloquea: el agente sigue consultando y el back frena solo las escrituras.
- Nunca se muestran dólares, tokens ni cantidad de mensajes.
- Mientras carga o si la consulta falla no se pinta nada: el chat funciona igual sin el medidor.
- El aviso de estado va también en una región `aria-live` con un texto que solo cambia con el estado, no con el porcentaje, así no se repite en cada turno.

## Preguntas

- Cuando falta un dato, el turno termina con una pregunta: el stream emite `question` con `id`, `prompt`, `field`, `kind`, `entityType`, `options`, `allowFreeText` y `status`, y el `done` la repite. El historial la devuelve en `question` de cada mensaje, con su estado y su respuesta.
- Se pinta con `Questionnaire` bajo la burbuja: el texto en `QuestionnaireTitle` y las opciones del back como `QuestionnaireChoice`. Con `kind` `amount` o `date` y `allowFreeText`, el control es `FinanceMoneyField` y `FinanceDateField`, los mismos de los formularios de Finanzas; el texto libre es `QuestionnaireInput`. No se inventa un control nuevo.
- Las opciones de `kind: entity` son las que manda el back, con `value` y `label`: se pintan como filas de opción con el icono de la entidad (cuenta, tarjeta, categoría o institución). La card de la entidad no se puede pintar porque el contrato no envía sus campos, solo el nombre.
- **Vigencia:** solo se responde la última pregunta pendiente. Si el usuario escribió algo después, la pregunta queda de solo lectura con el motivo («La pregunta ya no está vigente: escribe el dato en un mensaje nuevo.»), que es el mismo rechazo del back. Una respondida muestra «Respondiste: …» con la opción elegida y no se puede editar.
- Responder envía un turno normal con `answerToQuestionId` y el valor como contenido: la opción elegida, el texto, el monto con las reglas del libro o la fecha ya legible. El composer sigue libre: escribir sin responder es un turno más y no borra la pregunta.
- La respuesta se valida antes de enviar con las mismas reglas de los formularios: la opción tiene que ser de la pregunta, el monto pasa por `moneyAmountField` y la fecha tiene que existir. Con un error no se envía nada y el motivo se lee en la pregunta.
- El bloque se anuncia con `aria-live="polite"` y se nombra con la pregunta; las opciones son radios nativos, con flechas y Enter. No se lleva el foco al aparecer: puede haber texto a medio escribir en el composer.

## Acciones y card «Aplicar»

- El `done` y cada mensaje del asistente del historial traen `actions[]` con el estado vigente de la propuesta; también una sugerencia puede traer `action`. La app lee el `payload` que publica `budget-chat.md` (`budgetId`, `categoryName`, `currency`, `spentAmount`, `currentLimit`, `proposedLimit`, `periodStart`, `periodEnd`, `reason`, montos como cadena decimal) y pinta la card «Presupuesto …» con la barra y los dos topes.
- **Aplicar** llama a `POST /intelligence/actions/:id/confirm`; **Descartar propuesta** llama a `/cancel`. Se muestran los estados pendiente, aplicando, aplicada, en proceso (`ALREADY_CLAIMED`), ya aplicada (`ALREADY_EXECUTED`), descartada y error. Al aplicar o descartar se invalidan el chat y el caché de Finanzas para que la tarjeta y el presupuesto muestren el estado nuevo.
- La card del historial sale de las `actions` del propio mensaje, no de una lista aparte: vuelve a su sitio al recargar y conserva el estado que devuelve el back. La misma card pinta la acción de una sugerencia seleccionada, si la trae.
- Si la propuesta nació de un correo, la acción trae `source` con la referencia mínima (`subject`, `sender`, `receivedAt`, `link`) y la card la pinta con `Sources`: el asunto en la fila, y «remitente · fecha» debajo, con el `formatDateTime` del perfil. El enlace del back es absoluto con el dominio público; la card navega a su ruta interna y abre la vista del correo, así que no sale de la app. Con `source` en `null` no se pinta nada nuevo; con los cuatro campos en `null` va «El correo de origen ya no está disponible» en su lugar y la propuesta se confirma igual. Nunca se pide ni se muestra el cuerpo del correo.

### Vista previa de lo que va a afectar (#675)

El back calcula y redacta lo que una acción masiva o destructiva va a tocar (`preview` con `summary`, `total`, `examples` y `warnings`). La card lo pinta para **toda** propuesta pendiente que traiga `preview`, no solo la de presupuesto; una acción sin vista previa sigue como antes y no pinta card, salvo las tres acciones irreversibles de planificación que el back aún no publica con `preview` (`finance_loan_pay_installment`, `finance_loan_prepay` y `finance_receivable_payment_record`): para ellas la card muestra el aviso local de que no se puede deshacer, con icono de alerta, hasta que el back envíe su `preview` con los `warnings`.

- Encabezado: el icono del módulo de la acción (`targetModule`), el nombre del módulo como título y el subtítulo «Requiere tu confirmación». La tarjeta de presupuesto conserva «Presupuesto …» y «Propuesta del agente». Una acción irreversible lleva además el icono de alerta: cuando hay vista previa se reconoce el aviso que el back ya escribe y ese mismo texto se pinta tal cual; las tres acciones de planificación sin `preview` usan el aviso local de #769.
- Cuerpo, en este orden: el `summary`, los `examples` como lista compacta (etiqueta y detalle atenuado) y los `warnings` como avisos. El `total` no se repite aparte porque el resumen ya lo dice. La web no reordena ni reescribe esos textos.
- `ai_knowledge_delete` agrega el botón «Exportar conocimiento» a `/intelligence/knowledge`, junto al aviso de exportar que llega en `warnings`. Saltarlo es confirmar con el botón de siempre: no hay un paso nuevo.
- **La vista previa cambió** (`PREVIEW_CHANGED`): el back no aplicó nada, la propuesta sigue `PENDING` y la respuesta trae la vista previa nueva. La card reemplaza el bloque, avisa «Cambió lo que afecta esta propuesta. Revísala de nuevo y confirma si sigue siendo lo que quieres.» y vuelve a ofrecer Aplicar y Descartar.
- **La propuesta falló** (`FAILED` al confirmar, porque su vista previa ya no se puede calcular): la card muestra «La propuesta falló y ya no se puede aplicar.» y no ofrece aplicar otra vez. Una propuesta que llega ya fallida desde el historial se pinta igual. Reintentar sigue siendo el botón de una tarjeta de presupuesto cuyo fallo no cerró el back.
- **Contrato:** `AiActionPreviewDto` y `PREVIEW_CHANGED` salen de los tipos generados del contrato sincronizado. `readActionPreview` sigue comprobando la forma que llega, como hace el back con la vista previa guardada: una fila anterior o un back viejo no pintan un bloque a medias.

## Dato para recordar

- El `done` y el historial traen `memoryProposal` (`id` y `content`) cuando el agente propone guardar un dato del dueño; el historial lo devuelve mientras la propuesta siga pendiente. La tarjeta `AgentMemoryProposalCard` se pinta bajo la burbuja, después de las acciones.
- **Guardar** llama a `POST /intelligence/memories/:id/confirm`; **Descartar** llama a `/discard`, que borra la propuesta. La tarjeta muestra guardado, descartado y el mensaje del fallo; el 409 del tope llega en español desde el back. Los botones se bloquean mientras corre la petición y vuelven si falla.
- Confirmar o descartar refresca el caché del chat y la lista de **Ajustes → Agente e IA**. La sección de Ajustes y el resto de reglas están en [memories.md](./memories.md).

### Deshacer una acción aplicada

- Cada acción aplicada del turno tiene su línea junto a las herramientas: el texto legible que arma el back (`title`, por ejemplo «Tope de Comida 6,500 → 8,000») con el prefijo «Apliqué:» y un botón **Deshacer**. La línea consulta `GET /intelligence/actions/:id` para saber si la acción se puede deshacer ahora y por qué no; el chat no calcula el plazo ni el conflicto.
- **Deshacer** llama a `POST /intelligence/actions/:id/undo`. Mientras corre, el botón queda deshabilitado con «Deshaciendo…»; al terminar, la línea pasa a «Deshice: …» y se invalidan el chat y Finanzas, igual que al aplicar. El botón desaparece: deshacer dos veces no repite el efecto.
- Si el back marca la acción como no deshacible (`undoable: false`), el botón se ve deshabilitado y debajo se lee `undoBlockedReason` en español, también en móvil y con teclado. El cliente no arma ese texto.
- Un conflicto al deshacer (409) muestra el mensaje del back bajo la línea y deja la acción como estaba; un 404 dice que la acción ya no existe.
- El historial repite la línea con su estado final: una acción ya deshecha se ve como «Deshice: …» al reabrir la conversación. La card «Aplicar» todavía no distingue `UNDONE` y sigue diciendo «Aplicada»; la línea es la que muestra el deshacer.

## Propuesta desde una notificación

- Tocar la notificación de una propuesta proactiva (`AI_PROACTIVE_SUGGESTION`, con `data.actionId`) abre el overlay con `?sheet=agent-chat&action=<id>` en la ruta actual, así que Atrás cierra el overlay y vuelve a la notificación.
- El panel lee `?action=` y pide `GET /intelligence/actions/:actionId`, que responde la propuesta del dueño con su estado vigente, incluidas las resueltas, y 404 si no existe o es de otra cuenta. Se pinta la misma card «Aplicar»; una propuesta ya resuelta muestra su estado final y un 404 muestra «La propuesta ya no existe». Una propuesta con vista previa pinta su bloque de lo afectado (#675); una que no la trae y no es de presupuesto conserva el aviso de que no se puede aplicar desde el chat.
- Confirmar o descartar reutiliza los mismos `POST` y la misma invalidación del chat y de Finanzas. La notificación queda leída: al tocar la fila la marca la lista, y desde el aviso en la app la marca el propio aviso al abrirse.
- Al cerrar el overlay se limpia `?action=` junto con `?agentContext=` y `?suggestion=`.
- El push del navegador abre la ruta que traiga `data.url` cuando no hay ventana abierta; hoy el back no envía una para la propuesta, así que ese camino queda fuera de este alcance.

## Patrones de shadcn AI Elements

El chat usa los patrones de AI Elements como código local, no el paquete del AI SDK:

- `message` y `bubble` (en `src/shared/components/ai-elements/`) para los turnos.
- `message-scroller` para mantener la posición al final durante el stream y para saber si la lista está al final, que es la condición del tirón.
- `InputGroup` para el composer; `Item` con acciones como base de la card de confirmación; `Empty` para el chat vacío.
- `trace`, `tool` y `shimmer` para contar lo que el agente consulta o aplica; `chain-of-thought` y `context` están instalados para los siguientes issues del chat.

No se usa `useChat` ni el AI SDK: el cliente SSE propio sigue siendo la fuente del stream. La utilidad `shimmer` llega con `@import "shadcn/tailwind.css"` y se apaga con `prefers-reduced-motion`; los puntos de escritura siguen para el primer token.

## Código

- `src/modules/intelligence/components/agent/overlay/agent-chat-host.tsx` — estado de URL, registro del launcher, atajo de teclado y aviso de apertura al tab bar.
- `agent-chat-overlay.tsx`, `agent-chat-header.tsx`, `agent-chat-thread.tsx`, `agent-chat-message.tsx`, `agent-chat-composer.tsx`, `agent-chat-suggestions-area.tsx`, `question/agent-question.tsx`, `suggestion-discard-dialog.tsx`, `agent-chat-markdown.tsx`, `agent-chat-history-sheet.tsx`.
- `action-card/` — la card de confirmación: `agent-action-card.tsx` (qué pinta y qué decide), `agent-action-card-header.tsx`, `agent-action-amounts.tsx` (el tope del presupuesto), `agent-action-preview-block.tsx` (lo afectado y los avisos), `agent-action-state-notice.tsx` y `agent-action-decision.tsx`.
- `src/modules/intelligence/hooks/agent/use-agent-chat-session.ts` — conversación, envío, recuperación y acciones del historial.
- `use-agent-chat.ts`, `use-agent-actions.ts` y `use-agent-proposal.ts` — queries, creación, envío, confirmar, cancelar y el estado de cada propuesta (`PREVIEW_CHANGED` y `FAILED`).
- `src/modules/intelligence/lib/agent/agent-chat-context.ts`, `agent-chat-stream.ts`, `agent-chat-errors.ts`, `agent-chat-pull.ts`, `agent-actions.ts`, `questions/agent-questions.ts`, `agent-chat-tools.ts`, `view-suggestion-label.ts` — reglas puras con sus specs.
- `agent-chat-tool-lines.tsx` pinta las líneas `Trace` del turno y su grupo plegable.
- `src/shared/components/agent-chat/agent-chat-launcher.tsx` — puente del shell, hueco del composer y alto del dock.
- `src/shared/components/shell/module-tab-bar.tsx` — morph del tab bar y medición del dock.
- `src/shared/components/shell/app-sidebar.tsx` — ítem «Agente IA».
- `src/config/api-client.ts` — `apiPostEventStream` sin reintento automático.

Implementación del back: [personal-os-back#421](https://github.com/jarvinc3/personal-os-back/issues/421).
