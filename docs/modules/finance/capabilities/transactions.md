# Capacidad: transacciones (UI)

Rutas: `/finance/transactions` (lista paginada), `/finance/transactions/new`, `/finance/transactions/[transactionId]`, `/finance/transactions/[transactionId]/edit`, `/finance/transfers/new` y `/finance/transfers/[transferId]/edit`.

GET paginado con filtros del DTO. Detalle GET `:id`. Create DEBIT/CREDIT, transfers `POST /transfers` (nunca `type: TRANSFER` en create), PATCH, confirm, reverse, DELETE. La edición de una transferencia usa `PATCH /transfers/:id`.

Copy “Completado” = `CONFIRMED`. La etiqueta del destino sigue al tipo: “Desde” en un gasto, “Destino” en un ingreso. Las acciones del detalle viven en el ⋮ (`RecordOptionsSheet`): "Editar movimiento" o "Editar transferencia" navega a `/edit`, "Confirmar", "Marcar como pendiente" y "Reversar" aparecen cuando el movimiento lo permite y cada una confirma en su diálogo, y "Eliminar" confirma con un `AlertDialog`.

El detalle abre con su cabecera: logo del comercio o icono de la categoría, título, categoría como chip, estado, monto con su signo y fecha. Justo debajo va la tarjeta compacta del producto —la tarjeta si el movimiento la tiene y, si no, la cuenta—, visible sin desplegar «Detalles» y tocable para abrir su detalle. Debajo quedan los datos, la trazabilidad de la señal y los vínculos.

Alta guiada (solo en crear): la categoría abre primero; al elegirla, el monto toma el foco con el modo guardado en `module_config.finance.amountEntry` (teclado o calculadora persistente); al confirmar el monto abre el selector de cuenta o tarjeta. En una transferencia el orden es origen, destino y monto.

Antes de guardar un gasto, `assessExpenseBalance` compara el monto con el saldo de la cuenta elegida. En efectivo, si quedaría negativo, se bloquea con el saldo disponible; en una cuenta bancaria, un `AlertDialog` muestra el saldo resultante y pide confirmación. Solo aplica a gastos en la misma moneda de la cuenta; la conversión la resuelve el back.

Si la categoría tiene un presupuesto vigente en la fecha del movimiento y el gasto supera lo disponible, `budgetOverageForExpense` calcula el exceso y un `AlertDialog` pide confirmación antes de guardar. Cancelar conserva el formulario; registrar igual continúa. Solo compara importes en la moneda base, que es la de los presupuestos.

Las fechas se muestran con la abreviatura corta en español de la app (`18 sep 2026`), no con la forma del ICU (`sept`) ni en ISO. El detalle muestra el comercio tal como se escribió, aunque exista un nombre canónico. La URL del formulario de alta refleja el tipo elegido (`?type=DEBIT|CREDIT`).

La hora de un movimiento se lee en la zona horaria del perfil, también si el navegador está en otra zona: la lista, el detalle y el formulario muestran la misma hora del día y el mismo día local cerca de la medianoche (`toUserWallClock` sobre el instante que guarda el API).

Arriba de la lista de Movimientos aparece un banner compacto cuando `/finance/imports/review` tiene pendientes: «Tienes 1 movimiento por revisar» o «Tienes N movimientos por revisar», enlaza a `/finance/imports/review` y se oculta con 0 pendientes, con Finanzas apagado o si el endpoint responde 404 o falla. Esos imports no se mezclan con el diario.

La lista de Movimientos pinta la próxima cuota de cada préstamo y los cobros futuros de las suscripciones como avisos **Programados** dentro de la semana y el día en que están programados, antes de los movimientos de ese día, aunque el día no tenga otra fila. Solo aparecen en el mes calendario inmediatamente siguiente al mes actual: si hoy es diciembre, únicamente en enero; no en el mes en curso ni en meses posteriores. La consulta de suscripciones próximas y las cuotas de préstamos se limitan a ese mes. Son avisos: no cambian los saldos ni los totales del mes, y desaparecen cuando el pago registra la siguiente fecha. Una suscripción sin método de pago se distingue en la fila. Con filtros activos se ocultan.

El selector de mes de la cabecera es el `MonthPicker` compartido con la variante `default`, `align="center"` y el locale del perfil. Su hoja ofrece «Ir al mes», que actualiza el mes activo y hace scroll al banner del mes sin confirmar un día; la acción solo aparece cuando la pantalla la pasa. El timeline genera meses sin tope al hacer scroll hacia arriba o hacia abajo, conserva la posición al extender el rango y, al elegir una fecha lejana en la hoja, reabre una ventana de meses alrededor de esa fecha y salta al día elegido; las flechas de mes llevan al mes correspondiente y el scroll manual actualiza el mes activo sin mover el scroll. Cuando el mes activo no es el mes calendario actual, un botón flotante con chevron salta al banner del mes en curso: apunta hacia abajo si el actual queda debajo y hacia arriba si queda arriba, y desaparece al estar en el mes actual.

Cada mes pinta su imagen con el nombre encima; si no hay movimientos ni compromisos programados de ese mes, la imagen dice «Sin movimientos».

En la lista, mantener presionada una fila o pedir su menú contextual abre las mismas acciones del movimiento —Editar, Confirmar o Marcar como pendiente, Reversar y Eliminar— con «Seleccionar» al final; «Seleccionar» entra al modo selección con ese movimiento marcado. Deslizar la fila revela como máximo dos acciones rápidas: Confirmar o Marcar como pendiente, según el estado, y Eliminar. Reversar y Eliminar piden confirmación con `AlertDialog`; Eliminar mueve a la papelera y ofrece «Deshacer», y Confirmar y Marcar como pendiente también se pueden deshacer desde el aviso. Las acciones aparecen en las demás listas de movimientos (búsqueda, historial de institución, presupuesto y comercio).

Los ids de la selección quedan en la URL (`?seleccion=`) como en Cobros, así que recargar no los pierde. La cabecera dice cuántos hay y ofrece salir; la barra fija en modo selección ocupa dos líneas: arriba la cuenta con un icono de selección y abajo Confirmar, Pendiente, Reversar y Eliminar, con el icono en el tono semántico de cada acción (verde, ámbar, azul y destructivo) y botones visibles con contorno. En móvil los botones son solo icono con `aria-label` y `title` cuando no cabe el texto. Cada acción se habilita solo si todos los elegidos la aceptan, con la misma regla del detalle del movimiento, y todas quedan deshabilitadas hasta que termina la última llamada. Reversar y Eliminar piden confirmación con `AlertDialog`. Cada movimiento viaja en su propia llamada: si una falla, el aviso dice cuáles quedaron sin aplicar y las demás ya se guardaron, y solo los fallidos siguen seleccionados. Eliminar mueve a la papelera.

Un movimiento `REVERSED` lleva la etiqueta “Revertido” en la lista y el detalle, sin sumar a los totales; si tiene un movimiento vinculado, el detalle enlaza al original.

El detalle muestra un solo producto bajo la cabecera: la tarjeta compacta si el movimiento tiene tarjeta y, si no, la cuenta compacta; nunca las dos. La tarjeta abre el detalle del producto y una cuenta sin institución abre el de efectivo. Si el producto no está en el catálogo cargado, se muestra el nombre que trae el movimiento, sin enlace. En una transferencia no se agrega esa tarjeta: el origen y el destino van en la sección «Transferencia». La sección «Detalles» guarda solo la categoría y el comercio.

Un pago de tarjeta (`CARD_PAYMENT`) se muestra como «Pago de tarjeta» en el encabezado de la pantalla, su subtítulo, el título de la sección y el campo Tipo; conserva la ruta origen → destino y las dos tarjetas de producto (cuenta de origen y tarjeta de destino). Como todavía no tiene formulario de edición propio, su menú no ofrece Editar y las rutas de edición de transferencia y movimiento lo rechazan.

El detalle muestra `planningLink` y permite vincular el movimiento a una cuota de préstamo, un cobro o una meta (`POST/DELETE /transactions/:id/link`). Vincular no crea un movimiento nuevo y quitar el vínculo revierte el efecto.

Cuando el movimiento se importó desde una señal, el detalle muestra su id de señal y el correo de origen usando `aiMetadata.signalId` y `aiMetadata.sourceEmailMessageId`. El correo abre su detalle por la hoja de Inteligencia en la URL; cerrar la hoja vuelve al movimiento de origen. Si el movimiento no tiene señal, la sección explica que no hay trazabilidad de correo. El id de la señal va debajo de «Señal de correo» y se parte en varias líneas en móvil, así que la etiqueta se lee completa.

Evidencia: `src/modules/finance/transactions/`, `src/modules/finance/shared/hooks/transactions/use-transactions.ts`, `src/modules/finance/shared/lib/ledger/form/ledger-form.ts` + specs.
