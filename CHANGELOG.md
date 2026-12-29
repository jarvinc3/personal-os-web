# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es/1.1.0/) y [SemVer](https://semver.org/lang/es/). Reglas y ejemplo en [docs/reference/changelog-guide.md](./docs/reference/changelog-guide.md).

## [0.138.1] - 2026-12-29

### Cambiado

- La dirección por defecto de la landing ahora es `https://www.personalos.colladostudio.dev`.

## [0.138.0] - 2026-12-28

### Agregado

- Al ajustar el saldo de una cuenta de inversión puedes marcar la diferencia como rendimiento o pérdida según el saldo suba o baje; la cuenta y su meta dedicada se actualizan sin contarlo como ingreso ni gasto.
- El historial de una meta dedicada muestra los rendimientos y pérdidas de la cuenta con su etiqueta propia, distinta de aporte.

## [0.137.0] - 2026-12-28

### Agregado

- Las metas de ahorro admiten el modo dedicado: la cuenta de inversión o de ahorros completa es la meta y su progreso sigue el saldo de la cuenta, sin aportes ni retiros manuales.
- La hoja de nueva meta permite elegir el modo y crear la institución y la cuenta de inversión o de ahorros sin salir de la hoja, dejando la cuenta seleccionada.

### Cambiado

- Las cuentas con meta dedicada no se ofrecen para metas apartadas (EARMARK) y el detalle de una meta dedicada no muestra agregar aporte ni retirar.
- La confirmación de eliminar una meta dedicada aclara que la cuenta y su dinero se conservan.
- Los conflictos de cuenta o de modo dedicado que rechaza el API se muestran con el mensaje traducido de Finanzas.

## [0.136.0] - 2026-12-28

### Agregado

- El alta de institución consume el catálogo global del API con pestañas de Bancos, Cooperativas, Fondos e inversiones y Billeteras y fintech; incluye Alcanza y los fondos, y el buscador de marcas respeta el tipo de la entrada (Qik queda como banco y los fondos ya no nacen como banco).
- El alta de cuenta se guía por el tipo de institución: un fondo o casa de bolsa abre una cuenta de inversión con «Referencia» opcional, y una billetera digital deja el número de cuenta opcional. Los bancos (incluido Qik) siguen pidiendo número en corriente y ahorros.
- Desde la hoja de nueva meta se puede crear la institución y la cuenta sin abandonar la meta.

### Cambiado

- El tipo de institución `broker` se muestra como «Fondo o casa de bolsa», y al terminar de crear un fondo o casa de bolsa se ofrece agregar una inversión.
- Los textos de institución y cuenta dejan de decir «bancaria».

## [0.135.20] - 2026-12-28

### Corregido

- Al crear una transferencia hacia una cuenta con metas de ahorro incompletas, el aviso de aporte ahora nombra la meta cuando hay una sola y, cuando hay varias, ofrece «Elegir meta» para registrar el aporte en la meta que elijas.

## [0.135.19] - 2026-12-28

### Cambiado

- Las secciones desplegables del menú lateral y los demás bloques plegables abren y cierran con una transición de altura de 200 ms; la flecha del disparador gira en sincronía y, con la preferencia de movimiento reducido, el cambio es inmediato.

## [0.135.18] - 2026-12-28

### Corregido

- La confirmación de eliminar una meta de ahorro ya no dice que no se puede deshacer: ahora avisa que puedes deshacerlo después, tanto en el detalle como en Planificación.

## [0.135.17] - 2026-12-22

### Cambiado

- En Movimientos, al entrar en modo selección desaparece la franja de la cabecera con la cuenta y «Salir»; el título del header se reemplaza por la cuenta con su icono y la cápsula del tab bar muestra solo los botones de acción, sin repetir la cuenta.
- En Planificación → Cobros el header reemplaza su título por el icono, la cuenta y el pendiente total, y el tab bar concentra las acciones «Compartir» y «Todos de …» más la X para salir.
- En la cola de Revisión de Inteligencia el título del header muestra la cuenta con su icono mientras dura la selección de correos.

### Eliminado

- La franja de selección de la cabecera de Movimientos y la barra flotante de selección de Cobros; las acciones de selección viven en el tab bar compartido.

## [0.135.16] - 2026-12-22

### Cambiado

- En Movimientos, la cápsula de selección del tab bar centra la cuenta y su icono en la parte superior y suma más separación entre filas, botones y bordes. Las cuatro acciones usan botones contorneados de 48 px, del mismo tamaño que el círculo para cerrar la selección, y muestran su texto desde 520 px.

## [0.135.15] - 2026-12-22

### Agregado

- En Movimientos, la hoja del selector de fecha suma «Ir al mes», que cierra la hoja y lleva al banner del mes elegido sin confirmar un día; «Confirmar» sigue sirviendo para ir a un día concreto.
- Cuando el mes activo no es el mes calendario actual, un botón flotante con chevron salta al banner del mes en curso: apunta hacia abajo si el actual queda debajo (meses pasados) y hacia arriba si queda arriba (meses futuros). Tiene fondo translúcido con blur e icono del color primario con trazo grueso, se coloca debajo del chrome sticky sin tapar el resumen de ingresos y gastos y deja aire por encima de las sugerencias y del tab bar.

### Cambiado

- En Movimientos, la barra de selección muestra arriba la cuenta con un icono de selección y debajo las acciones en botones contorneados con su icono semántico: Confirmar verde, Pendiente ámbar, Reversar azul y Eliminar en rojo.
- Los programados de Movimientos se muestran solo en el mes calendario en curso, desde hoy, y en el mes inmediatamente siguiente: si hoy es diciembre de 2026 se ven diciembre de 2026 y enero de 2027, y febrero de 2027 en adelante ya no los repite.
- La búsqueda fija de los selectores compartidos llega hasta el borde superior real del área de scroll y tapa por completo el contenido que pasa por detrás.
- La marca de sistema o personal de las cards de categoría se muestra solo en la vista dedicada de Categorías; desaparece de selectores, detalle, comercios y demás vistas.
- En todas las hojas, `SheetHeader` ajusta la separación entre título y descripción y mantiene la descripción con interlineado compacto.
- En móvil, el toggle Completado/Recibido/Pagado queda debajo de fecha y hora y, al abrir la rueda, pasa debajo del panel desplegable; en escritorio sigue en fila con el selector.
- Las acciones principales de las hojas pasan al pie como botón primario: Entendido en Novedades, Marcar vistas en Alertas, Agregar en el día de Suscripciones, Registrar corte en Estado de cuenta, Pagar cuota en Cuota y Nuevo chat en Conversaciones. El menú de tres puntos queda solo para acciones secundarias o destructivas y no duplica acciones del pie.
- Los drawers de filtros de Movimientos, de movimientos de un producto y de revisión reemplazan Cancelar por Limpiar filtros en el pie y quitan su menú de tres puntos; la X del encabezado cierra sin aplicar.

### Corregido

- En el detalle de un movimiento o transferencia, el título de la card grande superior hace salto de línea y se ve completo aunque sea largo, sin cortarse con puntos suspensivos.
- El diálogo de búsqueda de movimientos deja margen horizontal en móvil en lugar de ocupar todo el ancho.

### Eliminado

- La descripción de los drawers de filtros de Movimientos, de movimientos de un producto y de revisión.

## [0.135.14] - 2026-12-22

### Agregado

- En la vista Comercios, el botón Nuevo comercio abre el formulario de alta y refresca la lista al guardar.
- En el formulario de comercio u origen se puede elegir y subir un logo propio desde la creación, con una card de vista previa que se actualiza mientras escribes y muestra el logo de marca o dominio, el logo propio, las iniciales, la categoría y los alias.
- El selector de categoría muestra las pestañas Gasto e Ingreso dentro del drawer cuando no tiene un tipo fijo, y el de comercio u origen muestra Comercios y Orígenes cuando no tiene un tipo fijo.

### Cambiado

- En Movimientos, los resultados de la búsqueda usan la misma card del timeline (borde, redondeo, separación, hover y cursor) y al cerrar la búsqueda se limpian el texto y los resultados anteriores.
- En el drawer de filtros de Movimientos, el pie queda con Limpiar filtros y Aplicar filtros; se quita Cancelar y la X del encabezado solo cierra sin aplicar. Categoría y Comercio u origen abren su picker con pestañas cuando el filtro de tipo es todos.
- Los selectores compartidos de categoría, comercio u origen, cuenta o tarjeta, moneda y país muestran la fila de «Todas» como una card con icono en fondo redondeado y sin chevron; la búsqueda queda fija arriba con el fondo del drawer; las categorías padre e hijas comparten la misma card con el tinte de su color.
- En móvil, las cabeceras de las hojas colocan la X a la izquierda y las acciones a la derecha en posición absoluta, sin ocupar layout, con título y descripción centrados.
- En el detalle de un movimiento o transferencia, el badge de estado muestra icono y colores según el estado; las cards de categoría y «Sin categoría» llevan borde, redondeo y fondo propio; las etiquetas de Fecha, Descripción, Notas y Tasa quedan fuera de la card; Trazabilidad muestra el asunto, el remitente y la fecha del correo de origen, y «Ver correo» lleva chevron; el botón de vincular planificación es más grande y ocupa todo el ancho en móvil.
- El formulario de comercio u origen se reduce a dos secciones (datos y categoría) con la vista previa fuera de ellas, quita la descripción inicial de nombres alternativos, usa textos de origen en lugar de comercio cuando el tipo es origen y el selector de categoría lleva sus pestañas dentro del drawer.

### Corregido

- En el selector de categorías, las categorías padre con hijas usan el mismo fondo y tinte que las hijas, sin cambiar a un color distinto.
- El campo de búsqueda de los selectores compartidos ya no se mueve al hacer scroll ni tiene un fondo distinto al del drawer.

## [0.135.13] - 2026-12-21

### Cambiado

- Los logos de institución y red de tarjeta en las cards de producto, la cara de la tarjeta, las filas de movimiento y la búsqueda se muestran apilados y ligeramente superpuestos, con un anillo del color de la superficie que separa ambos logos.
- En Suscripciones, el calendario apila con el mismo componente los dos logos de un día con dos cobros.

## [0.135.12] - 2026-12-21

### Agregado

- En Nueva transacción, Comercio u Origen se elige desde un selector con búsqueda y la card del comercio elegido; el picker permite crear un comercio u origen nuevo con su `kind` (`MERCHANT` u `ORIGIN`) y deja el creado seleccionado.
- Los pickers de Nueva transacción y Nueva transferencia muestran el paso y su propósito («Paso 1 de 3 · …») y conservan el nombre de la institución como subtítulo al entrar en ella.
- En Nueva transferencia, el campo Comisión incluye una ayuda breve.

### Corregido

- En el selector de categorías, las categorías padre tienen un chevrón accesible para expandir y colapsar sus hijas sin cerrar el drawer ni seleccionar al padre; al buscar, los grupos con hijas coincidentes se abren y se pueden colapsar.
- Cambiar entre Gasto e Ingreso en Nueva transacción limpia el comercio u origen elegido y los datos asociados.

## [0.135.11] - 2026-12-21

### Cambiado

- En el detalle de un movimiento, la categoría se ve como su card (o la card «Sin categoría» si falta) y queda debajo de Comercio/Origen; la fecha, la descripción, las notas y los campos de texto del detalle se muestran en bloques con borde, fondo y padding.
- La planificación sale de la sección Movimiento y queda al final del detalle como un solo botón para vincular o quitar el vínculo, sin etiqueta ni contenedor.
- Trazabilidad ahora es una sección plegable cerrada por defecto: muestra solo el correo de origen con «Ver correo» o «No disponible» y ya no pinta la señal del correo.
- En el detalle de una transferencia, la tarjeta superior dice «Monto recibido» y usa el monto y la moneda recibidos cuando existen; los pagos de tarjeta conservan «Monto».

### Eliminado

- En una transferencia se quitan el campo Ruta y el Monto recibido duplicado del cuerpo.

## [0.135.10] - 2026-12-21

### Agregado

- En Movimientos, la lupa abre una paleta de búsqueda modal con input enfocado, una sola X para limpiar, ayuda inicial, carga con skeleton, resultados con la fila canónica de movimiento, vacío con opción de limpiar, error con reintento y selección con clic o teclado que navega al detalle. Usa el componente `Command` de shadcn adaptado a Base UI y suma la dependencia `cmdk`.

### Cambiado

- En el drawer de filtros de Movimientos, Categoría, Comercio u origen y Cuenta o tarjeta dejan de ser selects inline y se eligen en el drawer de su entidad, anidado sobre el filtro y conservando el borrador; se elimina el campo Buscar comercio inline. Tipo y Estado mantienen su select con icono líder y cada opción del desplegable lleva su icono representativo.
- `SelectTrigger` exige `icon` en TypeScript en todos los usos del repo y se quitan los iconos manuales duplicados dentro de los disparadores. La regla de que Categoría, Comercio/Origen, Cuenta/Tarjeta y los catálogos largos se eligen en su drawer de entidad, también en filtros, queda explícita en `AGENTS.md`, `.cursor/rules` y `docs/architecture/ui-components.md`.
- Se agrega la ficha de `Command` a la galería de componentes de Apariencia.

### Corregido

- En la búsqueda de Movimientos, el campo de búsqueda ya no muestra dos X: usa un input de texto y un solo botón para limpiar el contenido.

## [0.135.9] - 2026-12-21

### Cambiado

- En Movimientos, las tarjetas quedan más compactas: el icono o logo se acerca al texto sin pegarse al borde ni desalinear el monto y el chevron.
- En el modo selección de Movimientos, la marca circular ocupa el lugar del icono de cada fila y las acciones viven en la barra de pestañas general en lugar de una barra flotante. La barra oculta pestañas y atajos, muestra cuántos movimientos llevas, las acciones Confirmar, Pendiente, Reversar y Eliminar y una X para salir, y también se muestra centrada abajo en escritorio.
- Las sugerencias del agente se ocultan con una animación mientras hay una selección activa en Movimientos y vuelven al salir, sin dejar espacio reservado.

### Corregido

- La acción rápida de deslizar una fila de Movimientos para marcarla pendiente ahora dice «Pendiente» y cabe entera en la tira sin desbordar ni partirse.

## [0.135.8] - 2026-12-21

### Agregado

- En Nueva transacción, el flujo guiado ahora pide categoría, luego cuenta o tarjeta y después enfoca el monto o abre la calculadora.
- El campo Comercio en un gasto y Origen en un ingreso permite elegir uno existente desde un drawer con búsqueda, filtrado por tipo, sin quitar la opción de escribir uno nuevo.
- En Nueva transacción se puede vincular el movimiento a una cuota de préstamo, una meta de ahorro o un cobro compatible; el vínculo se aplica después de guardar y avisa si falla.

### Corregido

- El selector de cuenta o tarjeta dice «Seleccionar institución», lleva el botón Atrás al pie y en un ingreso solo muestra cuentas.
- Al crear una transferencia, elegir la cuenta de origen abre enseguida el selector de destino sin cerrar el drawer.
- Un ingreso ya no se puede guardar asignado a una tarjeta.

## [0.135.7] - 2026-12-21

### Cambiado

- El detalle de un movimiento pinta su encabezado y su tarjeta principal con el color de su tipo (gasto, ingreso, transferencia, pago de tarjeta o reajuste), muestra el tipo como texto en lugar del chip de categoría y deja el monto con la etiqueta a la izquierda y el valor a la derecha, sin la fecha en la tarjeta principal.
- La tarjeta o cuenta, la categoría, el comercio o el origen y la planificación pasan a ser campos de la sección Movimiento, junto con la fecha, la descripción y las notas; desaparecen las secciones Detalles y Planificación separadas y los campos Tipo y En moneda base.
- El menú de opciones del movimiento permite vincular la planificación o quitar el vínculo según su estado.
- La sección Trazabilidad usa el mismo formato de campos y muestra la señal del correo y el correo de origen, con «Ver correo» cuando está disponible y «No disponible» cuando falta uno.
- El detalle de transferencia y de pago de tarjeta sigue la misma estructura del detalle de movimiento y conserva sus productos, ruta, tasa y monto recibido.

## [0.135.6] - 2026-12-21

### Agregado

- En Movimientos, la lupa de la cabecera abre una hoja para buscar por comercio o descripción; muestra la ayuda inicial, la carga, los resultados, el vacío y el error, y al elegir un resultado abre su detalle.
- En Movimientos, el botón de filtros abre una hoja para acotar por tipo, estado, categoría, cuenta o tarjeta, comercio u origen y rango de monto. Los filtros se aplican a todos los meses, al resumen y a los totales; con filtros activos se ocultan los programados y, si no queda ningún movimiento, se ofrece limpiar los filtros. El botón muestra cuántos filtros hay activos.

### Cambiado

- En Movimientos, el selector de mes queda a la izquierda, sin flechas de cambio de mes, y a su derecha aparecen los botones de búsqueda y filtros. El buscador deja de estar incrustado en la cabecera.
- Las tarjetas de gasto e ingreso sin categoría se tiñen con su color correspondiente (rojo o verde), igual que las transferencias.
- Los movimientos programados usan la misma estructura que las tarjetas de movimiento y ya no repiten el día en la descripción.

## [0.135.5] - 2026-12-21

### Corregido

- Al iniciar sesión en otro dispositivo, entrar a una ruta protegida sin sesión ya no deja una URL de login rota con «%3F» ni devuelve un 404: el login conserva la vista pedida y vuelve a ella al iniciar sesión.
- El botón de volver de la página 404 ahora regresa a la pantalla anterior y, si no hay historial, va a Inicio en lugar de la landing.

## [0.135.4] - 2026-12-21

### Corregido

- En una tarjeta con saldos en varias monedas, abrir «Conciliar» desde un pendiente de Productos, del detalle de la tarjeta o de la lista de irregularidades usa la moneda del pendiente en lugar de la principal y muestra el saldo en la app de esa moneda.
- La hoja de conciliación de una tarjeta con varias monedas permite elegir el saldo por moneda; al cambiarlo se actualizan el saldo mostrado, el objetivo de conciliación y los valores del formulario.

## [0.135.3] - 2026-12-21

### Corregido

- En Movimientos, un pago de tarjeta se muestra como «Pago de tarjeta» con la ruta de la cuenta de origen a la tarjeta de destino y las dos tarjetas de producto, en lugar de aparecer como una transferencia entre la misma cuenta.
- Un pago de tarjeta ya no ofrece Editar, porque todavía no tiene formulario propio de edición y abrir el de transferencia mostraba datos incorrectos.

## [0.135.2] - 2026-12-20

### Cambiado

- El contrato versionado del API sigue al back: `POST /api/finance/imports/review/{id}/resolve` acepta `CONFIRM_CARD_PAYMENT` con `cardId` y/o `accountId` opcionales. Los tipos regenerados en `src/config/api-contract/api-schema.ts` ya traen la acción y el tipo local que la añadía se elimina; la app se comporta igual ([personal-os-back#743](https://github.com/jarvinc3/personal-os-back/pull/743)).

## [0.135.1] - 2026-12-20

### Corregido

- En Imports en revisión, al enlazar un reverso con su movimiento original, reintentar la carga después de un error pide la página que faltó en lugar de recargar la lista desde el inicio.

## [0.135.0] - 2026-12-19

### Agregado

- En Imports en revisión, tocar un import abre una hoja para resolverlo según el motivo: confirmar el pago de una tarjeta, asignar cuenta o tarjeta, fijar la fecha, enlazar el reverso con su movimiento original o descartarlo con un motivo obligatorio. Si el servidor mantiene el import en revisión, la hoja sigue abierta y muestra el motivo nuevo.
- Movimientos muestra arriba un aviso con la cantidad de imports pendientes por revisar, que enlaza a la cola y desaparece cuando no queda ninguno.

### Cambiado

- En Movimientos, la cabecera usa el selector de mes compartido y la línea de tiempo suma meses sin tope al hacer scroll; al elegir una fecha lejana salta a ese día.
- En Propuestas, la nota sobre las sugerencias ahora habla de correos de tus bancos ya guardados.

## [0.134.8] - 2026-12-18

### Corregido

- En Productos, al deslizar la pila de instituciones solo se mueve la tarjeta de adelante; las de atrás quedan quietas y, al soltar, la de adelante pasa atrás y la siguiente queda al frente.
- Las notificaciones y las demás listas de filas con acciones muestran cada fila como una pieza independiente, sin contenedores externos con divisores ni bordes duplicados: movimientos, cuotas, comercios al unir, conocimiento, roles y datos del agente.

## [0.134.7] - 2026-12-18

### Cambiado

- Los diagramas de la galería de Arquitectura se actualizan con el código actual de la web y del back: se revisan los existentes, se suman el flujo del agente en la web y el de propuestas, confirmación y deshacer en el back, y el manifest refleja las revisiones actuales.

## [0.134.6] - 2026-12-17

### Corregido

- Las tarjetas con deslizar ahora son opacas y sus acciones quedan ocultas hasta que se desliza, así que los botones de atrás ya no se ven antes de tiempo (#739).
- El deslizamiento de una fila solo se activa con un gesto claramente horizontal y respeta el scroll vertical; dentro de las pestañas que cambian deslizando, el gesto horizontal pertenece a la pestaña.
- En Productos, el carrusel de instituciones mueve todas las tarjetas juntas y un deslizamiento rápido ya no abre el detalle de la siguiente.

## [0.134.5] - 2026-12-17

### Cambiado

- La documentación se alinea con el código actual de `develop`: se actualizaron rutas, navegación, módulos, Finanzas, Inteligencia, Notificaciones, Ajustes, contrato OpenAPI, runbook, assets públicos y trazabilidad, y se corrigieron enlaces rotos. Sin cambios visibles en la app (#787).

## [0.134.4] - 2026-12-17

### Corregido

- Tocar una tarjeta de institución en Productos abre su detalle sin caer en la vista de error: la cabecera de la institución ya no entra en un bucle de renders.
- Las acciones «Editar» de un presupuesto, una meta de ahorro, un cobro y un comercio, y «Pagar cuota» de un préstamo, abren su hoja desde el detalle sin cerrar antes la de opciones; ese doble cambio de ruta impedía que el formulario se abriera.

## [0.134.3] - 2026-12-17

### Corregido

- Editar una institución con logo guardado o sin logo ya no entra en un bucle de renders ni muestra «Algo salió mal»: el formulario abre con sus datos y el logo actual (#780).

## [0.134.2] - 2026-12-17

### Corregido

- El detalle de un movimiento vuelve a abrir sin mostrar «Algo salió mal» ni entrar en un bucle de actualizaciones al cargar la cabecera (#779).

## [0.134.1] - 2026-12-17

### Cambiado

- El contrato versionado del API sigue al back: agrega la ruta `POST /api/intelligence/admin/signals/replay` y los esquemas `ReplayRoutedSignalsDto`, `AiSignalReplayFiltersDto`, `AiSignalReplayCountsDto`, `AiSignalReplayItemDto` y `AiSignalReplayResponseDto`, con los tipos regenerados en `src/config/api-contract/api-schema.ts`. La app no usa esa ruta de administración, así que no hay cambios visibles (#784).

## [0.134.0] - 2026-12-16

### Agregado

- La fila de sugerencias del agente aparece en todas las vistas principales, en móvil y en escritorio, salvo los formularios de alta y edición, el paso a paso de aprobar una propuesta, Ajustes y la administración de Inteligencia. En escritorio vive en un pie del shell que no tapa el contenido; en móvil conserva su lugar sobre el tab bar o el borde inferior y se oculta mientras el chat, una hoja o un selector están abiertos.

## [0.133.0] - 2026-12-16

### Cambiado

- El detalle de un movimiento muestra la tarjeta compacta de su tarjeta o cuenta justo debajo de la cabecera, visible sin desplegar «Detalles»: la abre al tocarla, una cuenta sin institución abre el detalle de efectivo y «Detalles» queda solo con la categoría y el comercio. La cabecera ya no repite el nombre del producto y las transferencias no agregan esa tarjeta extra.

## [0.132.0] - 2026-12-16

### Agregado

- El chip «Tope de …» de las sugerencias de Planificación propone el cambio de tope del presupuesto listo para confirmar: al tocarlo se abre el agente con la tarjeta «Presupuesto …» encima de la fila para Aplicar o Descartar, con el mismo flujo de acciones del agente. El chip de uso («Alimentación 117%») sigue precargando solo su pregunta.

## [0.131.0] - 2026-12-15

### Agregado

- Mantener presionada una fila o pedir su menú contextual abre las acciones de la entidad en Movimientos, Comercios, Categorías, Suscripciones, patrones detectados y Papelera; deslizar la fila revela hasta dos acciones rápidas de la misma lista. En Movimientos el menú incluye «Seleccionar» al final y el deslizar muestra Confirmar o Marcar como pendiente y Eliminar (#757).

### Cambiado

- Las acciones de fila dejan de ser botones sueltos: «Quitar como subcategoría» en categorías, «Confirmar» y «Descartar» en patrones detectados y «Restaurar» en la papelera pasan al menú contextual y al deslizar. Las acciones destructivas piden confirmación y las reversibles ofrecen «Deshacer». Movimientos, comercios, suscripciones y categorías reutilizan su lista única de acciones en todas las superficies.

### Corregido

- El detalle de un comercio y su lista comparten el mismo texto al eliminar; las categorías y los patrones mantienen sus acciones disponibles sin botones sueltos en la fila.

## [0.130.0] - 2026-12-15

### Agregado

- El detalle de una suscripción abre sus acciones desde el menú de tres puntos del encabezado: «Editar suscripción» primero, Pausar, Reanudar o Reactivar según su estado, «Registrar pago» y «Cancelar suscripción» al final, en rojo y con confirmación. La lista única de acciones vive junto a la suscripción y alimenta ese menú; el menú contextual y el deslizar de la lista la reutilizan (#754).

### Cambiado

- Se quitan los botones de estado al final del detalle de la suscripción y el botón «Registrar pago» de la pestaña de pagos. Pausar y cancelar conservan sus diálogos de confirmación.

## [0.129.2] - 2026-12-15

### Corregido

- La tarjeta de confirmación del agente avisa que pagar la próxima cuota de un préstamo, prepagar capital o registrar el pago de un cobro no se puede deshacer, aunque el back todavía no envíe vista previa.

## [0.129.1] - 2026-12-15

### Cambiado

- El selector del catálogo de instituciones pinta cada entrada con la card compacta de institución, con su logo, nombre, tipo y país.
- La papelera pinta archivados y eliminados como tarjetas compactas con su logo o icono, tipo, fecha y la acción Restaurar, sin saldos ni contadores inventados.

## [0.129.0] - 2026-12-15

### Agregado

- Las tarjetas de presupuesto, meta de ahorro, cobro y préstamo de Planificación abren su menú de acciones al mantenerlas presionadas o con clic derecho, con las mismas acciones y en el mismo orden que el menú de tres puntos de su detalle. Se deslizan: Editar presupuesto · Eliminar, Agregar aporte · Retirar dinero, Editar cobro · Cancelar cobro y Abonar a capital · Archivar. Cobros conserva «Seleccionar» al final y separado. Las acciones de edición, aporte, retiro y abono abren su hoja en la misma pantalla; archivar se ejecuta y ofrece Deshacer; eliminar pide confirmación y también ofrece Deshacer.

## [0.128.0] - 2026-12-15

### Agregado

- El glosario suma conceptos de notificaciones (canales y horario silencioso) y de la importación de Gmail, y nuevas guías en Unir comercio, Vincular movimiento, Conectar Gmail, Horario silencioso y Configuración de notificaciones.

### Cambiado

- Las cabeceras de las hojas muestran una línea corta o ninguna; la explicación larga vive en su glosario y las advertencias de acciones irreversibles o que afectan totales siguen junto al campo o botón. Se ajustaron las descripciones de Finanzas, Ajustes, Inteligencia, Keep Awake, Notificaciones, Auth, Ayuda y la galería.
- La hoja de cuenta de Ajustes usa la clave `profile-account-sheet` en vez de `account-sheet` para no abrir los términos de la cuenta de Finanzas; el enlace viejo de Ajustes redirige a la clave nueva.

## [0.127.0] - 2026-12-15

### Agregado

- Las tarjetas de institución de Productos y las filas de cuenta y tarjeta del detalle de institución abren su menú de acciones al mantener presionadas o con clic derecho, con las mismas acciones y en el mismo orden que el menú de tres puntos de su detalle. Las cuentas y tarjetas también se deslizan: Ajustar saldo y Archivar en cuentas; Pagar tarjeta y Archivar en tarjetas de crédito (Archivar en débito). Archivar se ejecuta al momento y ofrece Deshacer; Eliminar pide confirmación; las demás acciones abren su hoja en la misma pantalla.

## [0.126.0] - 2026-12-15

### Agregado

- Las filas de propuestas de producto, mensajes, ejecuciones de análisis, cola y grupos de revisión, conocimiento, roles, memorias del agente y notificaciones sin leer abren su menú contextual al mantenerlas presionadas o con clic derecho y revelan sus acciones rápidas al deslizarlas. Cada entidad define una sola lista de acciones que alimenta el menú y el deslizar; los botones sueltos desaparecen de las filas.
- En Conocimiento, la cola de administración ofrece Promover o Revertir según el estado; en Roles, el menú contextual cambia el rol de una cuenta con el actual deshabilitado; las notificaciones sin leer ofrecen Marcar como leída.
- En la cola de revisión, Seleccionar queda al final del menú contextual y entra al modo selección con ese correo marcado; el botón Seleccionar de la barra desaparece.

## [0.125.1] - 2026-12-15

### Cambiado

- Las hojas de solo lectura de Keep Awake, Ayuda, Inteligencia y Ajustes pierden el pie Cerrar: se cierran con la X del encabezado o deslizando hacia abajo. Las acciones que estaban sueltas pasan al menú de tres puntos: Quitar en el recordatorio de Keep Awake (con confirmación), Nuevo chat en el historial del agente, Entendido en Novedades y Limpiar filtros en los filtros de revisión. La selección y el lote de revisión pierden Cancelar, y la hoja de resultado del lote ya no muestra Cerrar.

## [0.125.0] - 2026-12-15

### Cambiado

- Las hojas de Finanzas que solo muestran información pierden el pie «Cerrar»: se cierran con la X del encabezado o deslizando hacia abajo, y sus acciones viven en el menú de tres puntos junto a la ayuda. Vale para el estado de cuenta, el plan de amortización, el detalle de cuota, los filtros de propuestas, los ajustes de Finanzas, la bandeja de recurrentes, el día de Suscripciones, Próximos cobros, Alertas y Detectados.
- En el detalle de una cuota, «Pagar cuota» y «Ver movimiento» pasan al menú de tres puntos; en el día de Suscripciones, «Agregar» también va al menú.
- El filtro de movimientos de un producto deja «Aplicar» como acción primaria del pie junto a «Cancelar» y mueve «Limpiar» al menú de tres puntos.

## [0.124.1] - 2026-12-15

### Cambiado

- La regla de acciones de hojas y detalles permite un pie de hasta tres decisiones cuando decidir es lo único que hace la hoja, manda las acciones por fila al menú contextual y al deslizar, y quita el pie de solo lectura: esas hojas se cierran con la X o deslizando hacia abajo y sus acciones van al menú de tres puntos.

## [0.124.0] - 2026-12-15

### Agregado

- Al tocar un día del calendario de Suscripciones se abre una hoja con su detalle: total del día, botón para agregar una suscripción con esa fecha como primer cobro y la lista de cobros en cards compactas, o el estado vacío cuando no hay cobros. Debajo del calendario suma Próximos cobros con card compacta (solo cuando hay cobros dentro de la ventana de aviso configurada).

### Cambiado

- La vista principal de Suscripciones reemplaza la lista por el calendario del mes rediseñado: cada día es una casilla independiente redondeada con su número abajo a la derecha, logos de marca más grandes, dos logos apilados cuando hay dos cobros y un logo con contador cuando hay más de dos. La primera y la última semana muestran los días de los meses vecinos atenuados y deshabilitados.
- La cabecera de Suscripciones sigue el mes elegido en el selector: el hero muestra el gasto y la cantidad de cobros de ese mes (o cada moneda por separado). Se quita el título con mes y año y el subtexto repetido sobre el selector.
- Las secciones debajo del calendario usan el mismo rótulo separador de Productos.
- Ajustes de Suscripciones deja de pedir la agrupación de la lista, que ya no existe.

### Eliminado

- La vista secundaria `/finance/subscriptions/calendar`, su atajo Calendario en la cabecera y la lista de suscripciones con sus filtros, búsqueda y hoja de filtros.

### Corregido

- Cerrar con un toque fuera la hoja de un día ya no rompe la pantalla: el segundo argumento de `onOpenChange` del drawer ya no se guarda como `sheetId`.
- La pantalla de error suma un botón Volver atrás junto a Reintentar.

## [0.123.1] - 2026-12-14

### Agregado

- La cabecera compartida `FinanceHero` (`finance/shared/components/layout/finance-hero.tsx`): fondo de grid, rótulo centrado, importe grande y grupo segmentado de acciones o atajos que se esconde si no queda ninguno. Planificación, Productos y Suscripciones la usan, y tiene su ficha en la galería de componentes.

### Cambiado

- Productos estrena la misma cabecera: patrimonio neto centrado en grande con el selector de moneda en la esquina, y las tarjetas de institución debajo. Los atajos de pendientes (Propuestas, Imports, Descuadres y Sin conciliar) pasan al grupo inferior de la cabecera, cada uno con su contador y solo visible cuando tiene datos.
- Suscripciones adopta la misma cabecera y los cuatro atajos (Próximos, Alertas, Detectados y Calendario) viven en el grupo segmentado inferior.

### Eliminado

- La dona del patrimonio y la leyenda de instituciones de Productos, con sus piezas (`hero-ring.tsx`, `ring-legend.tsx`, `ring-donut.ts`).

### Corregido

- Los controles del carrusel de instituciones ya no saltan al alternar entre pila y despliegue y quedan a la misma distancia de las tarjetas: el alto de la pila se calcula con las tarjetas visibles y su giro, y cambia con una transición.
- La cabecera de una institución ya no anida un `div` dentro del subtítulo: el subtítulo pasa a `span` y desaparece el aviso de hidratación.

## [0.123.0] - 2026-12-13

### Agregado

- Ajustes → Desarrollo → Arquitectura abre `/settings/architecture`, una galería de los 23 diagramas del sistema agrupados por Web, Back y Finanzas, con búsqueda y filtro por grupo. Cada fila muestra tipo, repositorio y fecha, y su botón «Abrir» entrega el HTML en una pestaña nueva desde `/settings/architecture/view/[slug]`; el HTML nunca vive en `public/`. La entrada y las dos rutas exigen sesión, rol `ADMIN` leído de `GET /intelligence` y un entorno distinto de producción: en producción responden 404 y, sin sesión, el proxy manda a login (#748).
- El visor entrega los diagramas con su propia CSP y `Cache-Control: no-store`, y `next.config.mjs` mete los `.archify/**/*.html` en el bundle de la ruta para que Vercel los tenga (#748).
- Los diagramas se mudan desde `personal-os-back`: los diez temas del back reescritos contra el código actual, un atlas de Finanzas con un mapa general y un workflow por sección, y seis diagramas nuevos de la web y del back (#748).

## [0.122.0] - 2026-12-13

### Agregado

- Cuando un borrado supera el límite de la papelera, la app avisa con un diálogo de que no se eliminó nada y de que continuar no se podrá restaurar; al confirmar, repite el borrado definitivo sin papelera. Cubre cuentas, tarjetas, instituciones, comercios, categorías y movimientos, y se puede confirmar o cancelar con el teclado (#732).

## [0.121.1] - 2026-12-13

### Cambiado

- El contrato versionado del API sigue al back: los seis `DELETE` de Finanzas aceptan `?permanent=true` y `DeleteResponseDto.undoId` pasa a opcional, con los tipos regenerados en `src/config/api-contract/api-schema.ts`. La app todavía no envía el parámetro, así que borrar y deshacer se comportan igual (#744).

## [0.121.0] - 2026-12-13

### Agregado

- La selección de cobros de Planificación usa la barra flotante compartida: cuenta los seleccionados, muestra el pendiente y ofrece «Compartir», además de salir de la selección con la misma animación de la barra de pestañas (#705).
- `SelectionActionBar` en `src/shared/components/shell/selection-action-bar/`, con su entrada en la galería de componentes: cuenta la selección, admite un dato extra y pinta un botón por acción, alcanzables con teclado y lector de pantalla (#705).

### Cambiado

- «Salir de la selección» también deja la barra oculta cuando no queda nada elegido, y la lista de cobros deja un relleno inferior mientras la barra está visible para que no tape la última fila (#705).

### Eliminado

- `ReceivableShareBar`: la barra de la selección de cobros pasa a `SelectionActionBar` (#705).

## [0.118.3] - 2026-12-13

### Corregido

- El encabezado de un detalle de Finanzas, el hero de una cuenta y el de una institución leen el texto y los controles con el color que contrasta con el de la entidad: negro sobre un color claro y blanco sobre uno oscuro (#686).
- Inicio muestra el error y el reintento de los resúmenes de Finanzas en vez de un hueco: cada sección conserva su esqueleto mientras carga, su aviso si falla y su botón «Reintentar» (#687).
- Al iniciar sesión desde un enlace directo se vuelve a esa vista, con correo y contraseña, registro o Google; una ruta que ya no existe entra a Inicio (#688).
- Categorías, Monedas, Conciliación y «Ver todas las guías» muestran el pending mientras abren la vista y ya no encolan una segunda navegación (#690).
- Cuando los conteos cambian al vaciar datos, el diálogo sigue abierto con la lista nueva y su botón para confirmar otra vez, sin repetir la confirmación con Google (#691).
- Los textos de la interfaz usan el carácter … y no tres puntos, en toda la app (#692).

## [0.118.2] - 2026-12-11

### Cambiado

- Productos dibuja el patrimonio como una dona segmentada, con selección al tocar un sector o una institución de la leyenda y el monto de esa institución en el centro.
- El selector de moneda pasa a un solo botón junto al título de «Patrimonio neto»; abre la hoja de monedas por ruta y ya no ocupa una fila propia.
- «Instituciones» y «Atajos» usan el mismo título que «Patrimonio neto», y el botón **Desplegar/Apilar** comparte la fila con el título de Instituciones.
- Los chips de sugerencias llevan blur y sombra, y el contenido se desvanece al pasar por debajo de la barra de pestañas.

### Corregido

- El monto del centro del patrimonio ya no redondea a la unidad compacta: 1.589.341 se muestra como 1.5 M, no como 2 M.

### Eliminado

- La sección «Por moneda» del hero de Productos: el monto vive en el centro de la dona y la moneda se elige en el botón del título.

## [0.118.1] - 2026-12-11

### Corregido

- El resaltado de una gráfica vuelve suave a su tamaño y posición al salir del bloque; ya no muestra el anillo de foco del navegador después de un clic y las partes interactivas usan cursor de mano (#727).
- El tooltip conserva la posición del toque en móvil, usa el color de texto correcto en claro y oscuro y se actualiza al cambiar los datos sin volver a entrar (#727).
- La galería cambia los datos sin reiniciar la animación de entrada. La guía de área y línea se ve mejor en modo claro y la ridgeline anima también el relleno y el grosor del trazo (#727).
- El anillo de patrimonio ajusta sus arcos de forma progresiva al cambiar de moneda y los mantiene dentro del SVG; ya no se desborda sobre la pantalla (#727).
- Las barras y las áreas o líneas interpolan también su escala cuando cambian los datos, para que ningún trazo salga del área de la gráfica (#727).

## [0.118.0] - 2026-12-10

### Agregado

- Las quince gráficas del set propio responden al puntero como la referencia: el tooltip sigue al cursor, se separa 14 px, se voltea al pasar la mitad del ancho y se fija con un clic o un toque hasta el siguiente clic fuera (#727).
- Al pasar el puntero, el resto del gráfico baja a 0.4 de opacidad y el elemento activo crece o engorda: sectores, rosa, celdas del mapa y del waffle, dona, barras radiales, zonas del medidor, puntos de línea y ridgeline (#727).
- Área y línea dibujan una guía vertical en la columna activa. Ridgeline muestra el valor de la columna bajo el puntero, y el medidor y las barras radiales responden por zona y por segmento (#727).

### Cambiado

- La entrada de cada gráfica escalona sus elementos con el retraso de su tipo y los anillos y barras de progreso animan su entrada. Un indicador dentro de un control sigue completo (#727).
- El tooltip de las gráficas deja de usar `ui/tooltip.tsx` y vive en el set, en un portal que ninguna card recorta. Los elementos conservan su `aria-label` y su foco de teclado; con `prefers-reduced-motion` no hay entrada ni transición (#727).

## [0.117.1] - 2026-12-10

### Cambiado

- Una prueba revisa las notas publicadas de Novedades: ninguna versión se repite, el orden va de la más nueva a la más vieja y la primera coincide con `package.json` (#725). Sin cambios visibles.

## [0.117.0] - 2026-12-10

### Cambiado

- Las gráficas de Uso, suscripciones, presupuestos, metas, préstamos, cobros, tarjetas, conciliación, agente y Productos usan el set SVG propio. Productos y el calendario de suscripciones pasan a barras radiales; los anillos de progreso usan `DonutChart` inline y las barras `ProgressChart` (#700).
- Las gráficas de Uso recuperan ejes opcionales y el precio de suscripción es un área sin ejes.

### Corregido

- La vista de detalle de una gráfica en Apariencia vuelve a abrir: el validador de `[type]` vive aparte del catálogo de componentes cliente.

### Eliminado

- La dependencia `recharts`, `src/shared/components/ui/chart.tsx` y su demo de la galería.

## [0.116.1] - 2026-12-10

### Cambiado

- La regla de acciones de hojas y detalles cierra las tres dudas que quedaron abiertas: el repaso de correo conserva sus tres veredictos como excepción escrita, las utilidades de una fila quedan fuera de la regla y una hoja de solo lectura cierra con un único «Cerrar» (`entity-actions.mdc`). Sin cambios visibles (#706, #707).

### Corregido

- La prueba que comprueba el descarte de una propuesta del agente deja de fallar al azar: ya no da por hecho que la petición de descartar sea la primera del archivo, porque la tarjeta pide el perfil al montar y ese pedido puede llegar antes. Sigue fallando si la tarjeta deja de llamar a la ruta de cancelación (#719).
- El release que trajo ese arreglo se numera `0.116.1`: se escribió sobre una `develop` que ya traía `0.116.0`, y una versión nunca baja (#721).

## [0.116.0] - 2026-12-10

### Agregado

- Biblioteca de gráficas SVG propias en `src/shared/components/charts/`: área, línea, barras, dona, sectores, rosa polar, radar, barras radiales, cuadrícula radial, medidor, mapa de calor, ridgeline, progreso, waffle y líquido. Comparten tooltip, leyenda, replay, geometría y respeto a `prefers-reduced-motion`; usan los tokens del tema y aceptan un color por dato (#699).
- Galería de gráficas en Ajustes → Apariencia (`/settings/appearance/charts`), con una página por tipo y todas sus variantes, código, repetición y cambio de datos (#699).
- Tokens `--chart-6` a `--chart-8` en los estilos Estudio y Neo-skeuo, en claro y oscuro.

### Cambiado

- `scripts/check-structure.mjs` reconoce `galleries/chart-gallery` como galería.

## [0.115.3] - 2026-12-10

### Cambiado

- Revisión del componente de subida: se va el helper de iconos que nadie usaba, los archivos guardados tienen su propio hook (`useStoredFiles`) con nombres que dicen su papel y la sección Apariencia de una institución deja de recibir datos que ya no usa tras mover el logo al `FileUploader` (#708, #709). Sin cambios visibles.

## [0.115.2] - 2026-12-10

### Cambiado

- El color de una cuenta, una tarjeta, una categoría y una institución se elige con el mismo campo: la variante `input` del selector, con la muestra, el hex y la flecha. Tarjetas e instituciones dejan la muestra compacta, que no se leía como un campo dentro de la hoja (#710).
- La ficha del selector en la galería y la tabla de `ui-components.md` dicen cuándo va `input`, cuándo `button` y cuándo la muestra compacta (#710).

## [0.115.1] - 2026-12-10

### Cambiado

- El logo de una institución y el de un comercio se suben con `FileUploader`, en su variante redonda: el logo guardado aparece como un elemento más, se puede reemplazar y, en el comercio, quitar. El motivo del fallo se lee en el propio campo (#709).
- La importación de un estado de cuenta deja de ser un botón escondido: el PDF se arrastra o se elige en una zona de subida y queda a la vista mientras sube. Si el PDF pide contraseña, la hoja la pide y la importación sigue con ese mismo archivo; al terminar, la app abre el resultado. Un PDF que el back rechaza se queda con su motivo y se puede quitar (#709).
- El formulario de comercio deja de repetir el logo en dos bloques: la cabecera muestra el nombre y el dominio, y el logo vive en su propia sección (#709).

## [0.115.0] - 2026-12-10

### Agregado

- La web estrena `FileUploader`, el componente de subida de Jarvin adaptado al tema: cuatro variantes (`avatar`, `single-image`, `multi-image` y `files`), vista previa de imagen y audio, progreso por archivo y una acción para quitar cada uno. Acepta archivos que ya están guardados en el servidor y solo ofrece quitarlos si la pantalla sabe hacerlo; la subida la entrega quien lo usa (#708).
- Apariencia → Componentes → Entradas tiene la ficha de `FileUploader` con las cuatro variantes, sus estados y el código de cada ejemplo (#708).

### Cambiado

- Las animaciones de una subida (la marca al terminar, el barrido de la miniatura y las barras del audio) viven en `app/globals.css` y se apagan con `prefers-reduced-motion` (#708).

## [0.114.6] - 2026-12-10

### Cambiado

- Las reglas de UI documentan las acciones de una hoja y de un detalle: pie con Cancelar y la acción primaria, el resto en el menú de tres puntos, y una sola lista de acciones por entidad que alimenta el menú, el menú contextual y el deslizar (`entity-actions.mdc`). Sin cambios visibles.

## [0.114.5] - 2026-12-10

### Cambiado

- Inteligencia toma la relevancia del repaso, el veredicto y los tiempos de consulta de constantes compartidas: los tres esquemas del repaso usan una tupla, el veredicto sale de `ReviewVerdict` en los tipos y en los componentes, y la vista viva y las consultas estables tienen su tiempo con nombre (#711). Sin cambios visibles.

## [0.114.4] - 2026-12-10

### Cambiado

- El catálogo de categorías, el asistente de préstamo, las metas de ahorro y los ajustes de Finanzas toman sus conjuntos de valores de tuplas canónicas: tipos de categoría, modos y clases de meta, tipo de tasa, periodos, entrada de monto, frecuencia de ingreso fijo y agrupación de suscripciones (#701). Sin cambios visibles.

## [0.114.3] - 2026-12-10

### Cambiado

- El umbral de aviso de un presupuesto y sus opciones salen de las mismas constantes, los ciclos de cobro son una tupla canónica y la aprobación de propuestas usa el estado inicial con nombre (#697). Sin cambios visibles.

## [0.114.2] - 2026-12-10

### Cambiado

- El alta de movimientos y transferencias toma el estado, el tipo de entrada y la espera de búsqueda de constantes compartidas; el tipo de entrada y el estado se atan a las uniones que ya existen de movimiento (#695). Las pantallas se ven y se comportan igual.
- Los tiempos de Finanzas viven en un solo archivo (`shared/constants/timings.ts`), que también corrige el comentario de la línea de tiempo que quedó fuera de #694.

## [0.114.1] - 2026-12-10

### Cambiado

- La base de Finanzas toma sus rutas de `API_ENDPOINTS`, un solo tamaño de página de lista, los colores de respaldo y los tiempos de caché de constantes compartidas (#693). Las pantallas se ven y se comportan igual.

## [0.114.0] - 2026-12-09

### Agregado

- El detalle de un comercio abre sus opciones con el botón ⋮: «Editar comercio» y «Eliminar comercio». Eliminar pide confirmación, avisa que los movimientos conservan el nombre y ofrece «Deshacer» en el toast; el comercio sale del catálogo y queda en la papelera (#683).
- La papelera lista los comercios borrados (`type: merchant`) con el icono genérico, porque no llevan logo, y los restaura con `POST /finance/merchants/:id/restore`: sus movimientos y patrones recurrentes vuelven a apuntarle.

### Cambiado

- El contrato del API se sincroniza con el back v0.135.0: la copia versionada recupera las rutas y esquemas que el back mergeó desde la v0.131.0. El cambio es aditivo y no altera el comportamiento de la app.

## [0.113.1] - 2026-12-09

### Cambiado

- El contrato del API se sincroniza con el back v0.131.0: los tipos generados publican `DELETE /api/finance/merchants/{id}`, `POST /api/finance/merchants/{id}/restore` y `merchant` en `PendingDeletionResponseDto.type` ([personal-os-back#649](https://github.com/jarvinc3/personal-os-back/issues/649)). La app no cambia de comportamiento; el botón de borrar comercio y su papelera van en un issue aparte.

## [0.113.0] - 2026-12-09

### Agregado

- Ajustes → Agente e IA estrena **Uso de IA de hoy**: el mismo medidor del chat (anillo, porcentaje, estado y aviso), el mismo endpoint `GET /api/intelligence/conversations/usage` y la hora de reinicio debajo. Nunca se muestra dinero ni tokens. Carga con un esqueleto con la forma del medidor y, si falla, un estado reintentable.
- Cada fila de **Actividad del agente** muestra el modelo que procesó la acción con su proveedor, por ejemplo «Modelo: qwen/qwen3.8-27b · Groq». Una acción sin modelo registrado dice «Modelo no registrado»: no se inventa uno.
- El detalle de un correo muestra en su resumen el modelo que lo clasificó, también con «Modelo no registrado» cuando el back no lo registró.
- El contrato del API se sincroniza con el back v0.130.0 y los tipos generados publican `provider` y `model` en la actividad y `classificationProvider` y `classificationModel` en los correos ([personal-os-back#657](https://github.com/jarvinc3/personal-os-back/issues/657)).

## [0.112.1] - 2026-12-09

### Cambiado

- El contrato del API se sincroniza con el back v0.128.0: los tipos generados publican `AiActionPreviewDto`, `AiActionPreviewExampleDto`, el campo `preview` y los resultados `PREVIEW_CHANGED`, `UNDONE` y `ALREADY_UNDONE`. La vista previa de una propuesta y el resultado de confirmarla dejan de tener tipos propios y pasan a los generados; `readActionPreview` sigue comprobando la forma que llega. Sin cambios visibles.

## [0.112.0] - 2026-12-09

### Agregado

- La tarjeta de confirmación del agente pinta la vista previa de lo que va a afectar: el resumen, hasta diez ejemplos con su detalle atenuado y los avisos del back, tal como los publica. Vale para toda propuesta pendiente que traiga `preview`, no solo la de presupuesto, en el chat, en el historial y en el panel de una notificación; una acción sin vista previa sigue igual.
- El encabezado de esa tarjeta lleva el icono del módulo, su nombre y el subtítulo «Requiere tu confirmación». Las acciones irreversibles llevan además el icono de alerta, sin que la web decida la reversibilidad.
- El borrado del conocimiento de IA (`ai_knowledge_delete`) ofrece «Exportar conocimiento» hacia `/intelligence/knowledge`, junto al aviso de exportar que manda el back. Confirmar sin exportar es el botón de siempre: no hay un paso nuevo.
- Al confirmar, si el back responde `PREVIEW_CHANGED` nada se aplicó: la propuesta sigue pendiente, la tarjeta reemplaza la vista previa por la nueva y avisa «Cambió lo que afecta esta propuesta. Revísala de nuevo y confirma si sigue siendo lo que quieres.». Si responde `FAILED`, la tarjeta dice «La propuesta falló y ya no se puede aplicar.» y no ofrece aplicarla otra vez.

### Cambiado

- La tarjeta de confirmación se reparte en `action-card/` y el estado de cada propuesta vive en `useAgentProposal`, para respetar los límites de líneas. La tarjeta de presupuesto se ve y se comporta como antes, incluido su reintento.
- La vista previa y `PREVIEW_CHANGED` se leen sin confiar en su forma porque el contrato del back todavía no los publica (`AiActionPreviewDto`); cuando se sincronice, el lector pasa a los tipos generados sin cambiar la tarjeta.

## [0.111.0] - 2026-12-09

### Agregado

- El selector de color es el nuevo diseño de Jarvin, rehecho con Tailwind y las primitivas de la web: el panel abre un área de saturación y brillo, la barra de matiz, el formato y el valor del color (hex, rgb o hsl), el cuentagotas del navegador y las pestañas Recientes y Predefinidos. El disparador conserva las variantes `circle`, `square`, `input` y `button`, el estado deshabilitado y el portal dentro de la hoja, y entrega el color en hex de seis dígitos.
- Una sola paleta global en `src/shared/appearance/color-palette.ts` con nombre para cada color: la lista inicial de recientes y los predefinidos del selector, que también usa la sección de Apariencia. Los recientes arrancan con esos 16 colores y se guardan en el navegador, sin repetidos y con los últimos elegidos al principio.
- El selector se reparte en componente, disparador, panel, área, barra, campos, muestras, indicador, conversiones de color y hooks de arrastre, borrador y recientes, para respetar los límites de líneas. `ColorHexField` sigue disponible para el color primario de Ajustes.

### Cambiado

- Apariencia muestra la paleta global filtrada por contraste AA: los colores que no aguantan texto encima no se ofrecen como color primario. Cada muestra lleva su nombre en español.
- La opacidad no se muestra en la web (decisión de Jarvin del 9 dic 2026): el selector entrega hex sin alfa y el color guardado no cambia.

### Quitado

- `ColorPickerSwatch` anterior, su prueba y `PRIMARY_COLORS` con `findPrimaryColor`. La paleta de Apariencia y la del selector son ahora la misma lista.

## [0.110.3] - 2026-12-09

### Eliminado

- `command` y `combobox` salen del cliente con sus demos y fichas de la galería: ninguna pantalla los usaba y `BrandPicker` sigue filtrando con su `InputGroup`. Se quita la dependencia `cmdk`.

### Corregido

- Una notificación no leída se anuncia como «No leída» y el título de cada sección de la lista es un encabezado.
- El gráfico de precio de una suscripción anuncia su importe y su moneda, no solo la moneda.
- `RecordOptionsSheet` oculta los chevrons a lectores de pantalla y pinta cada opción desde un solo bloque; `CategoryMultiTrigger` quita categorías con el `Button` de shadcn y conserva su `aria-label`.
- En modo oscuro, el Fab expandible y el panel de Keep Awake usan el par de tokens del color de fondo en vez de blanco fijo.

## [0.110.2] - 2026-12-09

### Corregido

- Los controles de Finanzas y Keep Awake ya no repiten el radio que trae su primitiva: el campo de monto, el de moneda, la calculadora, la barra de compartir cobros, la barra de acciones de Keep Awake, el selector de destino y el estado de error. `SummarySection` conserva su radio porque es un contenedor de sección y no una primitiva de control.
- `IconBadge` tiñe el círculo y el borde con `color-mix`, así acepta colores de tres dígitos, `rgb(...)` u `oklch(...)`, no solo hex de seis.
- Los colores fijos del selector de institución y de la fila de movimiento pasan a tokens del tema (`--primary`, `--info` y `--muted-foreground`), y `BrandLogo` usa la superficie del tema para el avatar y las iniciales; el blanco queda solo detrás de la imagen del logo, que puede tener transparencia. En modo oscuro ya no aparecen recuadros ni textos fijos.
- `CurrencyFlag` mantiene las banderas de `flagcdn.com` a propósito: miden 24×18, se cachean y el respaldo muestra el código de región si la red no responde. Servirlas desde el proyecto obligaría a mantener un catálogo de banderas sin cambiar la experiencia.

## [0.110.1] - 2026-12-09

### Corregido

- La hoja de detalle de un correo en Inteligencia cabe entera a 1280 px de ancho: el contenido del `Drawer` y el de cada fila pueden encogerse, los subtítulos de las secciones terminan en puntos suspensivos dentro de la hoja y el botón Cerrar queda visible. La fecha y la confianza de la señal detectada pasan a la descripción de su fila, sin empujar el ancho.
- El texto secundario de una tarjeta y de los heroes de Finanzas (etiqueta del monto, Utilización, Disponible, Límite, Próximo corte, captions y notas) pasa a negro sobre los acentos claros, con contraste AA; en los tonos oscuros queda igual. La sombra del monto de `CardVisual` no cambia.
- El anillo de `ProgressRing` y las barras de `FinanceProgressHero` y de la utilización de la tarjeta se anuncian como `progressbar` con su nombre y su porcentaje limitado a 0–100.
- En la cola de revisión de Inteligencia, «Revisar» ya no está dentro del botón de la fila: la fila abre el detalle y «Revisar» abre la revisión, cada uno con su propio foco.
- La fila «Institución» del vaciado y el disparador de destino de un movimiento quedan deshabilitados de verdad, también con teclado.
- El selector de color anuncia cada preset con su nombre, el check toma el extremo que contrasta con el fondo y el disparador pierde las sombras fijas. La marca de estado de un movimiento se anuncia como imagen.

## [0.110.0] - 2026-12-09

### Agregado

- Cuando al agente le falta un dato, termina el turno con una pregunta en el chat: el mensaje la pinta con `Questionnaire` y sus opciones se eligen sin escribir. Con monto o fecha el control es el campo de monto y el selector de fecha de los formularios de Finanzas; el texto libre sigue cuando el back lo permite. Las opciones de una entidad son las que manda el back, con el icono de la cuenta, tarjeta, categoría o institución.
- Solo se responde la última pregunta pendiente. Si el usuario escribió algo después, la pregunta queda de solo lectura con el motivo, igual que el rechazo del back; una respondida muestra «Respondiste: …» con la opción elegida y no se puede editar. Al responder se envía el turno con `answerToQuestionId` y el composer sigue libre para ignorar la pregunta.
- La respuesta se valida antes de enviar con las mismas reglas de los formularios: la opción tiene que ser de la pregunta, el monto pasa por `moneyAmountField` y la fecha tiene que existir. El motivo se lee en la pregunta y no se envía nada.
- El bloque se anuncia con `aria-live` y se nombra con la pregunta, sin quitarle el foco al composer; las opciones son radios nativos con flechas y Enter.
- `openapi/swagger-spec.json` y `api-schema.ts` se sincronizan con el back 0.117.1, que corrige los campos nulables del contrato.

## [0.109.0] - 2026-12-09

### Agregado

- La tarjeta «Aplicar» de una propuesta del agente muestra el correo del que salió: asunto, remitente y fecha, con el enlace que abre la vista del correo. Si el correo ya no existe, el aviso «El correo de origen ya no está disponible» ocupa su lugar y la propuesta se confirma igual. Nunca se pide ni se muestra el cuerpo del mensaje.
- `Sources`, el componente de fuentes de AI Elements, se adapta al repo con Base UI, tokens y textos en español: disparador plegable con «1 fuente» o «N fuentes», fila con icono, título y detalle, `render` a `Link` y `overlay` para el pending al navegar. Estrena ficha en Ajustes → Apariencia → Componentes, en Estados, con una y varias fuentes y con y sin disparador.
- La tarjeta consume el `source` que ya publica el contrato (`AiActionEmailSourceDto`): el turno, el historial, la sugerencia y el detalle de la acción traen asunto, remitente, fecha y enlace, y el cliente no pide nada más.

## [0.108.0] - 2026-12-09

### Agregado

- Ajustes → Agente e IA marca con una etiqueta discreta **«Sin usar»** los datos que el agente no usa desde hace seis meses, con la marca `unused` que publica `AiMemoryDto`. La etiqueta es informativa: el dato sigue confirmado y disponible, usarlo la quita y nada se borra solo. La sección explica el criterio y la etiqueta lleva la explicación en su `title`.
- `openapi/swagger-spec.json` se sincroniza con develop del back, que publica la fuente del correo de origen y la marca `unused`.

## [0.107.0] - 2026-12-09

### Agregado

- Ajustes → Agente e IA suma **Actividad del agente**: el historial de lo que hizo, con el texto con antes y después que arma el back, el módulo que cambió, el origen (chat, sugerencia, correo u otro) y el estado —incluidos fallida y cancelada—. Se filtra por módulo y por estado y carga por cursor con scroll infinito, que conserva lo ya cargado si falla la siguiente tanda.
- **Deshacer** en las acciones aplicadas: la fila pasa a «deshecha» y se refrescan el chat, Finanzas y la propia actividad con `POST /api/intelligence/actions/:actionId/undo`. Cuando el back dice que no se puede, el botón queda deshabilitado y su motivo en español se lee debajo, enlazado con `aria-describedby` para teclado y móvil; un 409 al intentarlo se explica en un toast.
- Estados de la sección: esqueletos con la forma de la fila, vacío —con «Quitar filtros» cuando hay alguno activo— y error con reintento. Todo abre en la misma pantalla; el historial no lleva hoja propia.
- `openapi/swagger-spec.json` se sincroniza con el contrato del back, que publica la página de acciones (`AiActionPageDto`, `AiActionListItemDto`), los filtros del historial y `POST /undo`. La sección reutiliza el deshacer del chat (#660) y su invalidación.

### Corregido

- El contrato del back declara como objeto campos que publica como texto o fecha (`moduleSlug`, `lastUsedAt` y `undoBlockedReason`); los tipos del cliente los corrigen en un alias local, así las memorias y la actividad pintan el motivo y la fecha sin conversiones dispersas.

## [0.106.0] - 2026-12-09

### Agregado

- El chat muestra el uso diario de IA como un medidor encima del composer: anillo y «74 % usado hoy», sin dólares, tokens ni cantidad de mensajes. Al tocarlo se abre el detalle con la barra del cupo.
- Los estados los decide el back: en `warning` el medidor cambia de color y avisa «Vas por el N % de tu uso de IA de hoy»; en `exhausted` se ve en destructivo con «El agente sigue respondiendo consultas, pero no hará cambios hasta mañana», y el composer no se bloquea. La web no recalcula umbrales.
- El uso se pide una vez con `GET /intelligence/conversations/usage` y cada `done` del turno lo actualiza en la caché, sin otra petición por turno. Si la consulta falla, el medidor no aparece y el chat sigue igual.
- `Context` acepta el `status` que entrega el back y lo usa para el color; sin estado, lo deduce del porcentaje. La galería suma los tres estados.

## [0.105.0] - 2026-12-09

### Agregado

- Deshacer una acción del agente desde el chat: cada acción aplicada muestra junto a sus herramientas el texto que arma el back («Apliqué: Tope de Comida 6,500 → 8,000») y un botón **Deshacer**. Mientras deshace, el botón queda deshabilitado con «Deshaciendo…»; al terminar, la línea pasa a «Deshice: …» y se invalidan el chat y Finanzas, igual que al aplicar.
- Si el back no permite deshacer, el botón se ve deshabilitado y debajo se lee su motivo en español (plazo vencido, el registro cambió, acción irreversible), también en móvil y con teclado. Un 409 al deshacer muestra el mensaje del back y deja la acción como estaba.
- El historial repite la línea con su estado final: una acción ya deshecha se ve como «Deshice: …» al reabrir la conversación. El detalle se consulta con `GET /intelligence/actions/:id`, que publica `title`, `undoable`, `undoBlockedCode` y `undoBlockedReason`; `openapi/swagger-spec.json` y `api-schema.ts` se sincronizan con el back.

## [0.104.1] - 2026-12-09

### Corregido

- La estructura del módulo vuelve al límite de 25 archivos directos: la tarjeta «Dato para recordar» y su prueba se mudan a `components/memories/`, junto al resto de memorias. Sin cambios de comportamiento.

## [0.104.0] - 2026-12-09

### Agregado

- El agente puede recordar datos tuyos entre conversaciones, pero solo los guarda si los confirmas: cuando una respuesta trae una propuesta, el chat pinta una tarjeta con el dato y los botones **Guardar** y **Descartar**. Guardar la confirma; descartar la borra. Los dos botones se bloquean mientras corre la petición y un fallo deja su mensaje en la tarjeta; el tope de 100 datos se muestra con el texto que manda el back, en español. La tarjeta vuelve a su sitio al recargar mientras la propuesta siga pendiente.
- Ajustes estrena **Agente e IA** (`/settings/ai`): lista lo que el agente recuerda, agrupado por app y con los datos generales primero, con estados de carga, error con reintento y vacío. Cada dato se edita en una hoja por ruta (`?sheet=intelligence-memory`) con tope de 280 caracteres y contador, y solo guarda con cambios; borrar pide confirmación y avisa que no se puede deshacer. Editar deja el dato confirmado.
- La sección vive en el módulo de inteligencia (`AgentMemoriesSection`, exportada por su `index.ts`) y consume `GET /api/intelligence/memories?status=CONFIRMED`, `PATCH` y `DELETE` por dato, más `POST .../confirm` y `POST .../discard` del chat. Confirmar o descartar refresca el chat y la lista de Ajustes.
- `openapi/swagger-spec.json` se sincroniza con el contrato del back, que publica `AiMemoryDto`, `AiMemoryProposalDto` y `UpdateAiMemoryDto`, y `memoryProposal` en la respuesta del turno y en el historial.

## [0.103.0] - 2026-12-08

### Agregado

- El chat cuenta lo que el agente consulta o aplica mientras responde: cada herramienta es una línea que pasa de gerundio a pasado («Consultando presupuestos de diciembre…» → «Consulté presupuestos de diciembre»), con el texto redactado que entrega el back. Una consulta fallida se ve en rojo sin romper la respuesta. Varias consultas del mismo turno se agrupan en «Consulté N cosas» (y «, 1 falló» si alguna falla), abiertas mientras corren y plegadas al terminar.
- El historial de conversaciones trae las mismas llamadas en `toolCalls` y las pinta en estado final. Si una herramienta creó una acción, la card «Aplicar» sigue saliendo de las `actions` del turno, sin duplicarse.
- Accesibilidad: las líneas en curso van en una región `aria-live` propia y el brillo y el plegado respetan `prefers-reduced-motion`. El reintento conserva el mismo `clientMessageId` y limpia las líneas del intento anterior.
- `openapi/swagger-spec.json` se sincroniza con el contrato del back, que publica `AiConversationToolCallDto` y `toolCalls` en el mensaje del asistente.

## [0.102.0] - 2026-12-08

### Agregado

- El chat del agente explica lo que dice: los términos del glosario (saldo, presupuesto, disponible, estado de cuenta…) se resaltan en sus respuestas y la definición se abre al pasar el cursor o al tocar. Solo se marca la primera aparición de cada término en el mensaje, nunca dentro de código, enlaces, montos ni fechas, y el mensaje del usuario queda igual. La detección es local y determinista: no llama al modelo.
- `GlossaryTermPopover` y `GlossaryTermDefinition` viven en `src/modules/help`: el botón del término reutiliza la definición y el enlace al Centro de ayuda que ya usaba la hoja del glosario. `markGlossaryTerms` y `splitGlossaryMarks` son las piezas puras, con sus pruebas; `docs/modules/help/content.md` describe el comportamiento.

## [0.101.0] - 2026-12-08

### Agregado

- Tocar la notificación de una propuesta del agente abre el chat con la tarjeta «Aplicar» de esa propuesta. La notificación `AI_PROACTIVE_SUGGESTION` trae `data.actionId`; la fila de la lista y el aviso en la app navegan a la ruta actual con `?sheet=agent-chat&action=<id>`, el overlay pide la propuesta por id y reutiliza la misma tarjeta, los mismos `POST` de confirmar y descartar y la misma invalidación del chat y de Finanzas. Una propuesta ya resuelta muestra su estado final y una que no aparece muestra «La propuesta ya no existe». La notificación queda leída al abrirla, venga de la lista o del aviso. Al cerrar el overlay se limpia `?action=`. Consume `GET /intelligence/actions/:actionId` (404 si no existe o no es del usuario) y el contrato versionado se sincroniza con el back.

## [0.100.53] - 2026-12-08

### Agregado

- El chat del agente ya tiene sus piezas de IA: Shimmer, Trace, Tool, Chain of Thought, Context y Questionnaire viven en `src/shared/components/ai-elements/`, junto a Message y Bubble, y se ven con sus estados en Ajustes → Apariencia → Componentes. Shimmer brilla el texto en curso, Trace lista una línea por paso con su estado y el grupo plegable de varias, Tool agrupa las consultas de un turno con su insignia, Chain of Thought pliega el razonamiento con sus pasos, Context mide un cupo como porcentaje con anillo y barra, y Questionnaire pregunta con opciones o campo libre y avance entre preguntas.
- Los seis se adaptaron al repo: Base UI en lugar de Radix, los tokens y las composiciones existentes (el Popover del repo y `ProgressRing` para el medidor) y textos en español. No agregan paquetes: quedan fuera `motion`, `ai`, `tokenlens`, `@radix-ui/react-use-controllable-state`, `Progress` y `HoverCard`.
- `docs/architecture/ui-components.md` estrena la sección de componentes de IA con lo instalado, los solapamientos anotados (`Confirmation` y `Suggestion` siguen siendo propias), lo descartado a propósito (Reasoning, Terminal, Stack Trace, Test Results, File Tree, Subagent, Model Selector y Checkpoint) y lo pendiente (Plan, Queue, Task, Sources e Inline Citation).

### Corregido

- La clase `shimmer` que usa un adjunto en proceso o subiendo ya no depende de un CSS inexistente: llega con `@import "shadcn/tailwind.css"`, se compila en el build y se apaga con `prefers-reduced-motion`. `TraceTitle` suma `motion-reduce:shimmer-none` para el brillo quiescente.

## [0.100.52] - 2026-12-08

### Cambiado

- El CI exige 90 % de ramas cubiertas: el umbral de `test:coverage` sube de 79 a 90 tras cerrar los huecos de las piezas que nadie había montado. La barra de sugerencias se prueba con el cliente de consultas y la API hasta descartar una sugerencia; las consultas del chat comprueban que solo piden datos con sesión; y el contexto del agente deja fuera la hoja del chat, las hojas sin registro y las rutas sin etiqueta. Las ramas que quedan fuera son guardias inalcanzables: comparadores de claves iguales, filtros que nunca llegan con arreglos y textos de formato que el motor siempre devuelve.
- Se arregla el CHANGELOG: la entrada de la recuperación de contraseña vuelve a ser `0.100.49`, que es su versión, en vez de repetir `0.100.50`.

## [0.100.51] - 2026-12-08

### Cambiado

- Conectar Gmail avisa antes de salir a Google: la app OAuth está publicada sin verificar, así que Google muestra el aviso «Google no verificó esta app». El diálogo —«Cancelar» y «Continuar con Google»— explica que es seguro seguir con «Configuración avanzada» → «Ir a Personal OS», y cancelar deja el formulario de conexión como estaba. Es la excepción de navegación que ahora documenta `confirm-important-changes.mdc`.

## [0.100.50] - 2026-12-08

### Agregado

- El alta avisa de los términos: el registro, en hoja y en escritorio, cierra con una línea que enlaza «Términos de uso» y «Política de privacidad» de la landing. Las dos páginas se abren en otra pestaña y también están en `Ajustes → Información`, junto a la landing page.

## [0.100.49] - 2026-12-08

### Agregado

- Recuperar la contraseña: el login estrena «¿Olvidaste tu contraseña?». `/forgot-password` pide el correo y Supabase manda el enlace; `/reset-password` deja elegir la contraseña nueva con la misma política del registro y vuelve al login para entrar con ella. Un correo sin cuenta responde igual que uno con cuenta, y un enlace vencido o abierto en otro navegador explica que ya no sirve y ofrece pedir otro.

## [0.100.48] - 2026-12-08

### Agregado

- El chat del agente avisa cuando se alcanza el tope diario de mensajes del back (`429` con `code: AI_CHAT_DAILY_LIMIT_REACHED`): «Llegaste al límite de hoy», con la invitación a seguir mañana y sin botón de reintentar, porque el turno no se arregla repitiéndolo. El mismo texto aparece si el código llega en el evento `error` del stream. El resto de los `429` conserva el aviso de espera corta y su reintento.
- El aviso de error del chat respeta `isRetryable`: un fallo que no se arregla reintentando ya no ofrece «Reintentar».
- `openapi/swagger-spec.json` se sincroniza con el contrato del back, que publica la respuesta `429` del límite.

## [0.100.47] - 2026-12-08

### Cambiado

- Instrumentos de Finanzas se reparte en subcarpetas por tema: `cards/` (saldos, crédito, pago duplicado y el cuerpo de la tarjeta), `loans/` (cuerpo del préstamo, campos del alta, pago y prepago) y `wallet/` (anillos, pila, gesto y llave de la tarjeta frontal); `cash` e `instrument-history` quedan en la raíz. Solo cambian las rutas y los imports; la lógica queda igual y cada carpeta baja del máximo de 25 archivos.
- Con el lugar que se liberó entran las pruebas que estaban bloqueadas: los campos del alta de un préstamo (nombre, dinero, cuotas, tasa, seguro, penalidad y fecha de desembolso), el cuerpo del préstamo con cada error en orden y el cuerpo de una tarjeta (alta, saldos por moneda, moneda libre y mensajes de guardado).

## [0.100.46] - 2026-12-07

### Cambiado

- La libreta de Finanzas agrupa sus piezas en subcarpetas por tema: `transactions/` (predicados, consulta, parámetros, signos, línea de tiempo y totales), `timeline/` (agrupación por mes y por día, ventana de meses, banners y desplazamiento), `form/` (campos, formulario y destino) y `queries/` (llaves de borrado). Solo cambian las rutas y los imports; la lógica queda igual.
- La libreta suma las pruebas de las ramas que faltaban: transferencias (detalles, tasa, recibido, comisión y errores), destinos del selector, banners, agrupación por mes, ventana de meses, comisión ilegible y signos de un movimiento. La carpeta queda en 417 de 424 ramas; las 7 restantes son guardias inalcanzables.

## [0.100.45] - 2026-12-08

### Cambiado

- Finanzas suma pruebas de render de dos piezas compartidas: la fila de una categoría (emoji, icono propio, candado de las del sistema, control dentro o fuera del botón, fila apagada y color de fondo) y la card compacta de una tarjeta (crédito frente a débito, saldo ya formateado, últimos cuatro ausentes, nota de la fila y candado cuando no se puede usar).

## [0.100.44] - 2026-12-08

### Cambiado

- `max-lines` y `max-lines-per-function` dejan de ser aviso y pasan a error en `eslint.config.mjs`, con la excepción de `src/shared/components/ui` intacta. Los 121 avisos de límites de la Entrega B (36 de archivo y 85 de función) quedaron en 0 tras repartir los archivos en sus piezas, así que el lint ahora bloquea un archivo de más de 300 líneas y una función de más de 120.

## [0.100.43] - 2026-12-07

### Cambiado

- El detalle de un movimiento agrupa sus piezas en `transaction-detail/movement/`: la fila, la marca del tipo, el monto, el instrumento y el modelo de la fila quedan en archivos propios.
- Finanzas suma pruebas de ramas del detalle: el icono y el color heredados de la categoría padre, la tasa de una transferencia entre monedas, el título cuando falta el comercio, la comisión de una operación, la reversa parcial frente a la completa y el vínculo entre dos movimientos que no forman una reversa.

## [0.100.42] - 2026-12-07

### Cambiado

- Instituciones reparte el formulario: las secciones de datos, apariencia y avanzado quedan en archivos propios con un campo de texto compartido y el selector de tipo; el asistente separa el paso del catálogo (`use-institution-wizard`), el formulario y el logo (`use-institution-editor`) y el guardado (`use-institution-save`), y la vista previa se arma en `institution-preview-card.ts`. El mapeo de los valores guardados a los del formulario pasa a `lib/institution-form.ts` con pruebas.
- La papelera reparte la vista: las filas de archivados y eliminados, el vacío, la lista con su título y las pestañas quedan en archivos aparte; las etiquetas, los iconos y el aviso de restauración lenta pasan a `recycle-bin-records.ts` con pruebas.
- Las propuestas de correo reparten la card en producto y evidencia, y las dos pantallas: la lista delega en `use-product-proposals` y en los bloques de búsqueda, estado, lista y descarte; la aprobación delega en `use-proposal-approval`, con el paso en curso resuelto por `proposalApprovalView` y pruebas de la institución elegida, el producto existente y el reintento.

## [0.100.41] - 2026-12-07

### Cambiado

- Ajustes de Finanzas reparte el formulario: los accesos, la lista de hojas con su valor resumido, la zona de peligro (con su hoja de vaciado) y las seis hojas quedan en piezas propias, y el parche de configuración se arma en `lib/finance-module-form.ts` con pruebas. La pantalla solo compone y guarda.
- Monedas reparte la vista: el hook `use-finance-currencies` lleva la principal, las seguidas y sus tasas; el cambio de moneda principal vive en `use-base-currency-change`; la tarjeta, la fila, el diálogo de quitar y el de cambiar principal quedan en archivos aparte.
- Visualización de Finanzas comparte la fila con interruptor entre centavos y números compactos.

## [0.100.40] - 2026-12-08

### Cambiado

- Finanzas suma pruebas de ramas de la zona de movimientos, suscripciones, planificación y shared: los payloads de deudas y metas de ahorro, el formulario de una suscripción existente, las instituciones del catálogo con su orden y su dominio, la tasa de interés del préstamo, las transacciones con sus textos y su estado, el umbral y los periodos de un presupuesto, la calculadora de montos y la llave de la tarjeta frontal del wallet, incluido el almacenamiento que falla.
- La línea de tiempo de movimientos descarta el movimiento cuya fecha no se puede leer y no lo suma a los totales del mes.

## [0.100.39] - 2026-12-07

### Cambiado

- Novedades suma pruebas de la caché y del aviso entre pestañas de la versión vista, y de la lista de cambios con el resumen en singular y en plural.

## [0.100.38] - 2026-12-07

### Cambiado

- Keep Awake suma pruebas de las ramas que faltaban: registros incompletos o vencidos, historial y recordatorio con datos rotos, reinicio de una pausa restaurada, reintentos que fallan, avisos entre pestañas y cierre de una sesión que nunca empezó.

## [0.100.37] - 2026-12-07

### Cambiado

- Ajustes suma pruebas del horario silencioso, del primer día de la semana, del canal desconocido, de las preferencias del perfil y de la selección de ramas del vaciado, incluida la rama que arrastran dos padres.
- Los desgloses y los topes de uso se prueban con un render de servidor: sin datos no pintan nada, cuentan las llamadas en singular y en plural y avisan del costo pasado el umbral.

## [0.100.36] - 2026-12-07

### Cambiado

- Pruebas de ramas del chat del agente: la cabecera (contexto activo, apagado y sin interruptor, con el chat nuevo bloqueado mientras responde), el compositor (mensaje vacío, respuesta en curso y relleno de cada variante), el hilo (carga, fallo con reintento, vacío con el contexto y conversación completa) y la tabla del mensaje con celdas que faltan.
- `parseHelpText` también rechaza un enlace con destino vacío.

## [0.100.35] - 2026-12-07

### Cambiado

- El resumen semanal del inicio separa sus cifras, las categorías, la fila de respaldo y la carga de datos; la card de comercio queda en tres piezas, una por variante (mención en línea, compacta y completa), y la tarjeta pasa a ser el selector de variante.

## [0.100.34] - 2026-12-07

### Cambiado

- Patrimonio, integridad y conciliación reparten sus bloques: la sección por moneda separa activos y deudas; los avisos de descuadre y sin conciliar quedan con su confirmación de recálculo; las conciliaciones separan saldo, reparto e historial, y los cargos bancarios reparten meses y filas por categoría y banco.

## [0.100.33] - 2026-12-07

### Cambiado

- Auth reparte el ingreso y el alta: los campos de texto y de contraseña (con su botón para mostrarla), el aviso de error del formulario, la columna de escritorio que alterna ambos formularios y la entrada móvil con sus hojas quedan en piezas propias; la pantalla solo compone.
- `use-auth-bootstrap` deja de tener todo dentro del efecto: el arranque de la sesión, su respaldo y los eventos de Supabase viven en `lib/start-auth-bootstrap.ts`, y el hook solo monta y desmonta. Los refs siguen cruzando el desmontaje para que un doble montaje no repita la sesión inicial.
- El esquema del alta se mueve a `lib/register-form.ts` con sus pruebas, igual que el del ingreso.
- `api-client` delega el envío con reintentos, la cabecera de sesión y el cuerpo SSE en `api-client.request.ts`; el cliente se queda con las siete operaciones y no cambia su contrato.

## [0.100.32] - 2026-12-07

### Cambiado

- Préstamos reparte sus hojas: el pago de cuota queda en formulario, resumen de la cuota y sección de pago; el abono a capital separa formulario y sección; el asistente de alta se divide en formulario, sincronización de valores por defecto, pasos, pie de botones y selectores.

## [0.100.31] - 2026-12-07

### Cambiado

- Movimientos reparte el listado en ventana de meses, desplazamiento (medida de la cabecera, anclaje al mes de hoy, salto programático y seguimiento), cabecera fija, botón flotante y búsqueda con su panel; la transferencia separa objetivos, divisas, pasos guiados y guardado; los movimientos de un instrumento quedan en un hook, una barra y sus grupos; y `use-transactions.ts` deja las mutaciones del ledger en `use-ledger-mutations.ts`.
- Suscripciones reparte la card por variantes, con marco y marca de selección propios; filtros, lista, detalle, calendario y detectados separan su estado de sus bloques; la etiqueta del método de pago y el cobro mensual pasan a las reglas de presentación con pruebas.
- Compartidos de Finanzas: la card de categoría separa chip y fila; los campos de fecha y monto reparten pie, moneda y entrada; los selectores de categoría, moneda y destino separan búsqueda, lista, grupos, detalle y pie; la card de planificación reparte anillo, cabecera, cifras, variantes y marco; y los tipos de estado de cuenta salen a `statements.types.ts`.

## [0.100.30] - 2026-12-07

### Cambiado

- Catálogo reparte sus hojas: los saldos de tarjeta quedan en formulario, sección de edición, monedas y confirmación de borrado; el saldo de cuenta separa formulario y sección; el emoji de categoría deja la búsqueda y el panel en una regla con pruebas; las categorías separan lista, pestañas, grupo y fila de subcategoría, con el orden local como función propia.
- El ajuste de saldo y el guardado de saldos de tarjeta pasan a hooks propios.

## [0.100.29] - 2026-12-07

### Cambiado

- Keep Awake reparte la sesión de bloqueo: el candado de pantalla, la persistencia, el contexto compartido, el ciclo de vida, la recuperación y el relevo entre pestañas viven en `lib/wake-lock/`.
- El estado del temporizador se separa de los textos de cada fase en `session-copy.ts`, y el hook del bloqueo se divide en sesión, miniplayer, comandos y reloj, con la pantalla en sus grupos de estado y temporizador.

## [0.100.28] - 2026-12-07

### Cambiado

- Cobros reparte sus tres hojas: el alta y edición quedan con su formulario, la identidad y los montos en piezas propias; el registro de cobro separa importes, cuenta y el sobrante con su elección; compartir cobros divide deudor, resumen, link y la confirmación de revocar. La vista pública del link reparte el estado no disponible y la lista de cobros.
- La conversión de un cobro a valores del formulario pasa a `lib/receivable-form-values.ts` con pruebas.

## [0.100.26] - 2026-12-07

### Cambiado

- Tarjetas reparte su formulario en un hook de modelo, uno de selectores y uno de guardado, con la vista previa de la tarjeta como regla propia con pruebas; la hoja de pago separa el formulario y aviso de pago parecido; el estado de cuenta gana cabecera, totales, movimientos y formulario de edición, dentro de `cards/components/statements/`. La tarjeta de institución se pinta con una cara propia y una versión compacta aparte.
- Productos separa el hero (anillo, moneda elegida, importe y tarjetas por moneda), el anillo de patrimonio queda en geometría propia con pruebas y en arco, centro y leyenda, y la lista pasa a resumen con sus consultas, instituciones, atajos y botón flotante.

## [0.100.25] - 2026-12-07

### Cambiado

- Pruebas de cobertura de ramas en inteligencia: la revisión de correo (formulario, selección, grupos, filtros por chip y búsqueda), el chat del agente (eventos SSE rotos, cortes de la respuesta, cancelación, errores sin código, contexto de la ruta y tabla del mensaje), el estado de Gmail y el conocimiento quedan con sus casos de borde cubiertos.
- Pruebas de `SummarySection`, `SummaryGroup`, `ProgressRing`, `CodeBlock`, la fila de sugerencias, el soporte de Web Push y las fechas y horas ilegibles.

## [0.100.24] - 2026-12-07

### Cambiado

- La hoja de novedades separa su estado, que decide cuándo se abre y cuándo marca la versión vista, y la lista de cambios.
- Las hojas de cuenta, color primario y vaciado de datos reparten su contenido: el nombre y el correo, el editor de color y la confirmación de contraseña quedan en piezas propias.
- La lista de ramas del vaciado de datos deja cada rama en su fila, con el encabezado y la fila de institución aparte.

## [0.100.23] - 2026-12-07

### Cambiado

- Las pantallas de Ajustes comparten la sección y la fila de ajustes: perfil y cuenta, apariencia, notificaciones, privacidad y preferencias regionales dejan de repetir el mismo bloque y la misma fila en cada archivo.
- El menú de Ajustes y la sección de sesión quedan en piezas propias, y el destino de una hoja antigua de Ajustes pasa a `use-legacy-sheet-redirect`.

## [0.100.22] - 2026-12-07

### Cambiado

- El catálogo de emojis de categorías queda en un archivo por grupo dentro de `catalog/components/emoji-groups/`; el catálogo arma la lista y conserva la sugerencia.
- La hoja de suscripción reparte sus campos de cobro, ciclo, cuenta y detalles, y mueve el formulario y el guardado a dos hooks.
- La hoja de categoría separa el tipo, los datos, la apariencia y el borrado, con el formulario y las acciones en hooks propios.

## [0.100.21] - 2026-12-07

### Cambiado

- Los ayudantes de la hoja de cuenta reciben un solo objeto de parámetros y el hook de efectos usa el formulario completo; se quitan un import y dos variables sin uso.

## [0.100.20] - 2026-12-07

### Cambiado

- Préstamos: el asistente de alta y la edición reparten sus pasos y secciones en archivos propios, con el formulario, los campos de importe, ruta, calendario y detalles separados, y los selectores de opción reutilizando una sola pieza.
- El formulario de movimiento se apoya en hooks por responsabilidad (consultas, campos, valores por defecto, sugerencia de comercio, navegación guiada, guardia de sobregiro y envío); los campos del movimiento y las dos confirmaciones quedan en archivos aparte.
- Cuentas: la hoja de alta y edición separa identidad, datos del banco, saldo inicial y apariencia, y mueve su preview a `catalog/lib/account-preview.ts` con pruebas.
- Comercios: la edición queda en secciones de identidad, logo, nombres alternativos y categoría, con sus hooks de formulario, acciones y nombres alternativos.
- Presupuestos: la hoja separa tope, periodo y opciones, y su armado de valores pasa a `budgets/lib/budget-form-values.ts` con pruebas.
- Las filas de cuenta y tarjeta viven en `shared/components/product-rows/`, con un marco común para el enlace o botón y una mención breve compartida.
- El grupo de opciones de un campo (frecuencia, plazo, tipo, arrastre) pasa a `FinanceToggleField`, una sola pieza para los formularios de finance.
- Se suman pruebas del calculador de importes, de los extremos de la API y de las reglas nuevas; la cobertura de ramas queda en 79,25 % y la de funciones en 48,64 %.

## [0.100.19] - 2026-12-05

### Cambiado

- El detalle de un movimiento reparte su estado, sus acciones y sus confirmaciones: el modelo de la fila se resuelve aparte, las seis confirmaciones comparten un solo molde y la cabecera y la carga de datos viven en hooks.
- Las filas de movimiento, la sección del mes y sus días quedan en archivos propios; la agrupación de piernas de una transferencia pasa a `group-reversals.ts` con sus pruebas.
- El formulario de movimiento usa el mismo diálogo de confirmación que el detalle.

## [0.100.18] - 2026-12-05

### Cambiado

- Los demos de la galería de componentes pasan a una carpeta por categoría, con un archivo por ficha; lo que comparten varias fichas vive en `shared.tsx` y las que no caben en 300 líneas dejan sus variantes en `<ficha>.variants.tsx`.
- Las fichas de las categorías largas (`entradas` y `overlays`) se reparten en `catalog/entries/<categoría>/`, y los datos de la galería de cards en `card-gallery/fixtures/finance/`.
- La ficha de documentación se compone con secciones propias en `ui-gallery/component-doc/`, con una prueba que la renderiza.
- Las pruebas de la galería recorren la carpeta de demos de cada categoría. Las reglas de tamaño de ESLint ya no exceptúan Galerías y los datos de maqueta quedan fuera de la cobertura.

## [0.100.17] - 2026-12-05

### Cambiado

- Se quitan dos comentarios que repetían el nombre de su hook en las acciones del overlay del agente y en el envío del chat.

## [0.100.16] - 2026-12-05

### Cambiado

- El armazón autenticado (sidebar, tab bar y FAB), las ruedas de fecha y hora, las notas de versión y los hooks de pulsación larga y pestañas quedan en archivos de menos de 300 líneas y funciones de menos de 120.
- Inteligencia se agrupa por dominio: filtros de la cola, grupos, selección, ajustes y evidencia, con chat y overlay en subcarpetas y los hooks del agente separados por tema.
- Se elimina `custom-charts.tsx`, una galería de gráficos sin uso.

## [0.100.15] - 2026-12-05

### Cambiado

- Inteligencia, la lógica y los bloques compartidos de Finanzas, los ajustes y las utilidades compartidas se agrupan en subcarpetas por dominio; ninguna carpeta pasa de 25 archivos directos (salvo `src/shared/components/ui`).
- Las galerías pasan a `card-gallery/` y `ui-gallery/`, con los datos de ejemplo en `fixtures/`; su README vive en `docs/modules/galleries/`.
- Todo archivo dentro de una carpeta `types/` usa el sufijo `.types.ts`, incluido el de su spec.
- `shared/lib/tsx-loader.spec.ts` pasa a `scripts/` y `shared/lib/release-notes.ts` a `release-notes-format.ts`; el glob de pruebas incluye `scripts/**/*.spec.ts`.
- `pnpm lint` ejecuta `scripts/check-structure.mjs`: screens, raíz de módulo, carpetas prohibidas, tope de 25 archivos, specs junto a su fuente, una hoja por archivo y sufijo de tipos, en modo error.
- Las fronteras de ESLint cubren Inteligencia, Galerías, Agenda, Salud y Proyectos, y las capabilities de Finanzas se leen del disco. La galería queda exceptuada de las fronteras de Finanzas y Notificaciones porque sus demos montan los componentes reales.

## [0.100.14] - 2026-12-05

### Cambiado

- Las pantallas de ruta viven en `screens/` y los gates en `layout/`, en cada módulo y en cada capability de Finanzas.
- Los formularios de crear y editar ocupan un archivo y una screen por ruta; `CardForm` e `InstitutionForm` quedan como bloques reutilizables y `FormShell` sustituye a `FormScreen`.
- Cada hoja de filtros, importación de estado de cuenta, glosario, login, descuadres, conciliación y ajustes de Finanzas vive en su propio `*-sheet.tsx`.
- Los ajustes de Agenda, Salud, Proyectos y Finanzas usan la forma estándar `screens/ components/ lib/`, sin carpeta `settings/` intermedia.

## [0.100.13] - 2026-12-05

### Cambiado

- El primitivo `Item` suma `ItemValue` para el dato secundario de una fila: una sola línea junto al valor de la derecha, con corte por ancho en móvil.
- Las filas de Finanzas, Ajustes, Inteligencia, Notificaciones y Galerías muestran fechas, correos, conteos y descripciones junto al valor de la derecha en vez de debajo del título. El título gana espacio y las filas quedan alineadas.
- Las pantallas de Cuenta y de Limpieza de datos quitan el alto mínimo fijo de sus filas y lo dejan al contenido.

## [0.100.12] - 2026-12-05

### Corregido

- El carrusel de instituciones de Finanzas → Productos mide lo mismo que la tarjeta, sin el hueco vacío entre la tarjeta y los puntos de navegación (#470).
- En «Patrimonio por moneda» de la tarjeta de institución, cada cifra va pegada a su moneda y el código ya no se repite en una etiqueta aparte (#470).

## [0.100.11] - 2026-12-04

### Cambiado

- El detalle de un movimiento abre con su cabecera: logo o icono, título, categoría, estado, monto con signo, fecha y cuenta o tarjeta. Confirmar, marcar como pendiente y reversar se eligen en el menú ⋮, y el cuerpo queda para los datos y la trazabilidad (#651).
- La sección **Programados** de cada mes usa la fila de movimiento dentro de su tarjeta, y un mes sin movimientos lo dice sobre la imagen del mes en vez de dejar un bloque vacío debajo (#651).
- Las pestañas de Planificación muestran solo su icono en móvil y conservan su nombre para el lector de pantalla, y los ítems de menú y los elementos pulsables usan cursor de mano (#651).

### Eliminado

- La entrada rápida desaparece de Inicio y de Movimientos, con su hoja de vista previa y su hook. El cliente ya no llama a `/finance/quick-entry/parse` (#651).

## [0.100.10] - 2026-12-03

### Cambiado

- La pantalla de Inteligencia se parte por bloque visual: la tarjeta de Gmail y su canal en vivo, las pestañas, la lista de correos y el detalle del mensaje viven en sus propios archivos. Mismo comportamiento, textos y rutas (#587).
- Las pantallas de administración de roles y de la cola de conocimiento separan su estado, su cálculo y sus confirmaciones. Cada rol y cada estado de la cola se ven y se comportan igual; ya no suman avisos de tamaño, complejidad ni ternarios anidados en ESLint (#588).

## [0.100.9] - 2026-12-03

### Cambiado

- El detalle de cuentas, tarjetas, instituciones, estados de cuenta, préstamos, comercios, cobros y metas de ahorro separa sus bloques visuales, su cálculo y sus acciones en piezas propias. Misma pantalla, mismos textos y mismas rutas; ya no suman avisos de tamaño, complejidad ni ternarios anidados en ESLint (#585, #586).

## [0.100.8] - 2026-12-03

### Corregido

- Borrar desde una pantalla de detalle ya no la deja en «No se pudieron cargar los datos» ni dispara 404 del registro borrado. Un helper compartido cancela y saca de la caché el detalle y sus hijos, navega al listado con `replace` (sin cerrar la hoja de opciones con `back`) y después refresca solo los listados y agregados. Se aplica a presupuestos, movimientos y transferencias, préstamos, descartar estado de cuenta, cuentas, tarjetas, instituciones, cobros y metas (#645).

## [0.100.7] - 2026-12-03

### Cambiado

- La clave de «la última conversación» se calcula como en el back: ruta + vista o hoja + entidad, sin filtros, sobre JSON canónico y SHA-256. Cambiar el mes, una búsqueda o un orden en la misma vista ya retoma la conversación en vez de empezar otra. Los dos ejemplos de `budget-chat.md` (con y sin entidad) quedan fijados en la prueba, y la caché de la consulta usa la misma vista como clave (#637).
- El historial del chat lee `actions` de cada mensaje del asistente, como publica el contrato, y la fila de sugerencias usa `ViewSuggestionBadgeDto` directamente. Se retiran la lista global de acciones y la lectura tolerante del payload que esperaban el contrato: la tarjeta del presupuesto lee `budgetId`, `categoryName`, `currency`, `spentAmount`, `currentLimit`, `proposedLimit` y `reason` con los nombres y montos en cadena que ya manda el back.
- Los códigos de error del stream del back (`TURN_TIMEOUT`, `PROVIDER_UNAVAILABLE`, `CONVERSATION_NOT_FOUND`, `INVALID_REQUEST`, `INTERNAL`) tienen título y reintento propios, y muestran el mensaje en español que envía el back en vez de un texto genérico.

### Corregido

- Confirmar o descartar una propuesta invalida el chat y el caché de Finanzas, así que la tarjeta y el presupuesto muestran el estado nuevo sin recargar.

## Unreleased — 0.100.6

### Agregado

- El overlay del chat sigue el mockup: en móvil el tab bar se transforma en el composer sin taparlo, el panel termina encima del dock, el tirón al final muestra «Suelta para cerrar» y el header queda historial · chip de contexto · chat nuevo · X. La burbuja del usuario es neutral oscura y el escritorio es un modal centrado con la pista «Esc para cerrar · Ctrl/Cmd+K» y el ítem «Agente IA» en la barra lateral.
- La card de acción lee `actions[]` del turno y `suggestion.action`, muestra gastado, tope actual → nuevo y la explicación, y aplica o descarta con `POST /intelligence/actions/:id/confirm|cancel`. Al aplicar invalida el caché de Finanzas.
- Las sugerencias usan el `badge` real («Alimentación 117%», «Tope RD$ 6,500») cuando el back lo manda. Cada badge, también en la fila de la página, lleva su X con el diálogo de descarte aprobado.
- El glosario de presupuesto suma «Tope» y las hojas de contenido de Ajustes, Inteligencia, Keep Awake y Notificaciones muestran el botón «?» o el del agente.
- El chat usa los patrones de shadcn AI Elements (Message, Bubble, Message Scroller, InputGroup, Item/Confirmation y Empty) sin el AI SDK ni `useChat`.

### Cambiado

- El composer dice «Pregúntale al agente…»; adjuntar y micrófono se ven deshabilitados con el tooltip «Próximamente».
- La fila de sugerencias ya no se oculta con una X de sesión: cada badge se descarta por separado y con confirmación.

### Corregido

- El chat deja de tragarse el error de respuesta: explica el corte del stream, el evento de error del proveedor, 408, 429, 402, 503 y la red caída. Si el stream se corta, recupera una vez el turno con el mismo `clientMessageId`; «Reintentar» reutiliza ese id.
- En un chat corto el tirón ya no cierra por accidente: solo aparece al final de una lista que de verdad se desplaza, y el scroll normal nunca cierra.
- El panel del chat ya no tapa el tab bar ni ocupa una altura que no le corresponde.
- «Nuevo chat» deja de reutilizar la conversación anterior: el primer mensaje crea una conversación nueva y los mensajes viejos no reaparecen (#641).
- La respuesta recién transmitida se queda en pantalla cuando el refetch de la conversación llega antes de cerrar el turno (#640).
- La fila de sugerencias reserva su espacio y ya no tapa la última tarjeta en móvil (#468).

## Unreleased — 0.100.5

### Agregado

- Los issues y los PRs nuevos de este repositorio (también los reabiertos o transferidos) se agregan solos al [Project 3](https://github.com/users/jarvinc3/projects/3).

### Corregido

- El detalle de un movimiento vuelve a abrir en vez de caer en «Algo salió mal». Las opciones en línea de `useSheetParam` cambiaban la identidad de `setOpen` en cada render; como las acciones del encabezado se memorizan con ese callback, `usePageHeader` volvía a escribir el estado del encabezado en cada render y React cortaba la pantalla con «Maximum update depth exceeded». El hook memoriza las listas de opciones por contenido, así que dos listas iguales dan la misma referencia. El caso queda cubierto por `use-sheet-params.spec.ts` (#639).

## Unreleased — 0.100.4

### Agregado

- Los issues y los PRs nuevos de este repositorio (también los reabiertos o transferidos) se agregan solos al [Project 3](https://github.com/users/jarvinc3/projects/3).

### Corregido

- La cara de la tarjeta deja la sombra del monto solo en los colores claros, donde el blanco pierde contraste: usa `needsWhiteTextShadow`, igual que las filas de cuenta. En los colores oscuros y en la tarjeta sin color el monto se lee sin sombra.

### Cambiado

- Los bloques sueltos que corresponden a una fila o a un campo usan el radio del sistema (`rounded-xl`) en vez de `rounded-2xl`: las tarjetas de resumen semanal y patrimonio, las cifras del hero de cuenta e institución, el detalle de la tarjeta, la leyenda del gráfico de anillo, la fila de la app en los ajustes de módulo, la elección de estilo visual y los avisos de la cuenta en las confirmaciones. Las cards, los botones, las pestañas, los campos y los skeletons ya usaban el radio de su primitivo y no cambian.

- La hoja de zona horaria centra la zona guardada al abrirse en móvil y en escritorio. La lista entra al DOM con la hoja, así que el centrado se repite cuando ya existe; la comparación sigue usando la zona del perfil.

- El catálogo de instituciones carga los logos de Banco Popular y Banco Santa Cruz: cada entrada apunta al dominio real del banco. Cuando un logo no carga, `Avatar` oculta la imagen rota y deja solo las iniciales.

- La hoja de zona horaria llena la altura de la hoja y desplaza la lista dentro; al abrir, la zona actual queda resaltada y centrada a la vista.

- El indicador del campo de color es un círculo con el color y un borde sutil: se quita la apariencia nativa del `input type="color"`, que pintaba un cuadro dentro del aro.

- El resumen de gastos del mes ya no muestra «-100.0 %»: sin gastos en el mes en curso no hay base de comparación y el badge desaparece.

- La sombra del monto en `AccountProductRow` solo se aplica sobre los tonos claros, donde el blanco pierde contraste; el resto de filas la pierde.

- El campo «Color personalizado» del selector de color ya no se ve como una barra sólida: muestra el hex con su padding y el selector del sistema como un indicador redondo. `ColorHexField` compone `InputGroup` y lo comparten el selector y la hoja de color primario.

- La cifra grande de la calculadora del monto agrupa los miles con el separador del perfil, igual que el subtotal; los decimales y el separador se conservan mientras se escribe.

- La galería del campo de monto muestra el símbolo de la moneda también en los estados de error y deshabilitado.

- Los montos de las tarjetas de cuenta verdes y de la cara de la tarjeta llevan una sombra de texto sutil para no perder contraste cuando caen sobre el círculo decorativo claro.

- README y el runbook dejan de enlazar a `.env.example` (el archivo ya no existe). Las variables se documentan en Infisical (entornos `local` o `dev`, carpeta `/web`) y en la tabla del runbook.

- El cliente HTTP deja de reintentar un 503 y el resto de 5xx (`MAX_RETRIES` solo aplica a errores de red o timeout). Así un fallo transitorio de FX no dispara más llamadas por ráfaga.

- El disparador del sidebar en el encabezado es un solo botón: el avatar en móvil y el icono en escritorio (`md:hidden` / `hidden md:inline`), sin anidar un botón dentro de otro.

### Cambiado

- La hoja de color primario compone `ToggleGroup` para la paleta y `ColorHexField` para el color propio; la fila «App activa» de los ajustes de módulo compone `Field` horizontal con `Switch` y su fondo activo (#420).

- El aviso de patrimonio incompleto compone `Alert` con el tono lavado `destructive`; la hoja de zona horaria lista sus zonas con `Item` dentro de `ItemGroup`; y el catálogo de instituciones compone `Card` para la búsqueda, `ToggleGroup` para los filtros e `Item` para cada institución. Sin cambio de contrato (#420).

- La barra del panel de Keep Awake une el recordatorio con el historial y la ayuda con el aviso de miniplayer en dos `ButtonGroup`. Sin cambio de contrato (#420).

- `BrandLogo` y `CurrencyFlag` componen `Avatar` con `AvatarImage` y `AvatarFallback`: las iniciales vuelven cuando el logo falla y la bandera muestra las letras de su región si la imagen no carga. El `Avatar` suma su anillo de 1 px sobre la marca y la bandera. Sin cambio de contrato (#420).

- El campo de monto agrupa los miles con el separador del perfil mientras se escribe (`1,234.56` en es-DO, `1.234,56` en es-ES) y conserva el valor sin agrupar para el formulario y el API. Sin cambio de contrato (#420).

- La calculadora del monto cierra con «Usar resultado» o «Cancelar», unidos en un `ButtonGroup`: el `=` del teclado solo evalúa y cerrar por gesto ya no escribe en el campo. `DetailHeader` compone `Item` con `ItemMedia`, `ItemTitle` y `ItemDescription` alrededor de su `Badge`. `FinanceMoneyField` gana la variante `compact`, para cuando el monto es un campo más, y su etiqueta queda ligada al input; la revisión de correos de Inteligencia usa esa variante en vez de su input suelto. Todo botón muestra el cursor de puntero. Sin cambio de contrato (#420).

- El FAB de categorías compone `Button`; la barra de cobros compone `ButtonGroup` con el pendiente en `ButtonGroupText`; el selector de color compone `Popover`, `ToggleGroup` para los preestablecidos e `InputGroup` para el color propio; y la tira de meses compone `ToggleGroup`, con el mes elegido en el estado primario y el mes en curso en su anillo. La galería estrena las fichas de la tira de meses y de la barra de cobros, y la del color suma sus cuatro formas. Sin cambio de contrato (#420).

- El recorte medio de la ola 3 de shadcn compone los primitivos: la FAQ de Ayuda usa `Accordion`, el aviso de reversión `Alert` con `AlertAction`, la sparkline del precio `Chart`, la barra de Keep Awake `ButtonGroup`, y la propuesta de producto, el recurrente detectado y la importación en revisión estrenan `Card` en su cáscara. Las hojas de selección, el buscador de marca, las notificaciones y la cola de revisión usan `Item` dentro de `ItemGroup`. `ChoiceGrid` resalta la celda elegida con el fondo del acento al 10 % y `FormScreen` agrupa los campos con `FieldGroup`. `Card` queda para la card de una entidad y el grupo con etiqueta corta, no para un bloque con título. Sin cambio de contrato (#420).

- El home gana un atajo a Inteligencia. El sidebar muestra al usuario en su encabezado, se retira el menú de usuario del header y, en móvil, el disparador del sidebar pasa a ser el avatar. Se retira `.env.example`; los nombres de las variables siguen documentados en `docs/operations/runbook.md` y viven en Infisical.

- `pnpm dev` inyecta las variables de Infisical (`--env=local --path=/web`) con el CLI, sin escribir un `.env`. El entorno `local` de Infisical es una copia de `dev` con las URLs de localhost; si se agrega un secreto nuevo en `dev`, hay que agregarlo también en `local`. El build de Vercel y el CI no usan el CLI. La instalación, el login y la nota para agentes quedan en `docs/operations/runbook.md`.
- La lista del vaciado de datos compone `Field` con `FieldMedia` y `Checkbox` para cada rama, con su encabezado en mayúsculas. El detalle del movimiento apila sus botones en móvil y las acciones de la suscripción conservan su wrap: ambas barras componen `ButtonGroup`. La evidencia de correo de Inteligencia y el PDF en lectura de la importación de estado de cuenta se muestran con `Attachment`. Los envoltorios de dominio se mantienen como composición delgada. Sin cambio de contrato (#420).

### Seguridad

- La app autenticada envía una **CSP estricta con nonce por petición** y cabeceras anti-incrustación: `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` y HSTS en producción. Los scripts de Next, Sentry y Analytics cargan del propio origen y el script de apariencia recibe el nonce; la única excepción es `style-src 'unsafe-inline'` (framer-motion y los estilos por gráfico) y, en las previews, los orígenes de la barra de Vercel; todo queda en `docs/infrastructure/security-headers.md`. El layout raíz lee `headers()` para el nonce, así que todas las rutas pasan a ser dinámicas. Verificado en la preview sin violaciones en consola (#500).

- Next.js y `eslint-config-next` se actualizan a 16.4.6 para salir de la versión afectada por el aviso de seguridad publicado (#430).

### Corregido

- Los hooks de analítica (`useAnalyticsSummary` y `useBudgetStatus`) ya no reintentan un 503 ni el resto de 4xx/5xx. Un fallo transitorio del proveedor FX no vuelve a disparar el resumen del home.

- El botón de volver del encabezado ya no cae en una pantalla que el usuario no espera: en Ajustes vuelve a `/settings` y en galerías, listas y detalles regresa por historial con su padre como respaldo (`useBackTo`). Los controles de volver dejan de empujar una entrada nueva al historial.

### Cambiado

- Las filas de `SummaryItem` componen `Item` con `ItemMedia`, `ItemContent`, `ItemTitle`, `ItemDescription` y `ItemActions`, y se retira `SummaryItem` con su ficha de galería. `SummarySection` se mantiene como chrome del bloque. `FinanceSuggestionRow` y los avisos de suscripciones componen `Alert`, que gana el tono lavado (`ALERT_SOFT_TONE_CLASS_NAME`), y se retira `NoticeCard`. Sin cambio de contrato (#419).

- `SummaryGroup` compone `Marker` con la etiqueta centrada entre dos líneas. Las pantallas que esperan un registro eligen su carga: `Spinner` centrado en los detalles y las hojas, y un esqueleto con la forma de la vista en Patrimonio; `LoadingView` queda solo como fallback de Suspense de las rutas. `ErrorState` sigue componiendo `Empty` y `Button`. Sin cambio de contrato (#419).

- Los ajustes, Notificaciones, Ayuda y las listas de Finanzas componen `Item` dentro de `Card` y `ItemGroup`, con las filas en arreglos de objetos: se retiran `SettingsRow` y `SettingsSection`. `Item` gana `variant="plain"` para las filas que van dentro de una card, y `MissingRecord` compone `Button` con `render` hacia `Link`. El esqueleto de lista se reparte con `Skeleton` en cada vista y se retira `ListSkeleton`. Sin cambio de contrato (#419).

- Los ajustes y los formularios de Finanzas componen `Field` y `FieldDescription` directamente: se retiran `SwitchFieldRow`, `OptionRow`, `SelectField` y `FinanceHelpText`. `field.tsx` gana la variante de tarjeta y la pieza de icono de sus filas, y `SelectTrigger` gana el icono líder. Las filas de switch y las de elección resaltan con el fondo del acento de su módulo al 10 %, sin borde de color. El texto de ayuda de una fila ya no alterna su switch al pulsarlo (#419).

- Las rutas de Agenda, Proyectos y Salud componen `Empty` con el enlace a su ajuste, y las pilas de cards y el conocimiento componen `Skeleton`. Se retiran `ModuleComingSoon`, `CardSkeleton` y `KnowledgeListSkeleton`. Sin cambio visible ni de contrato (#419).

- El campo de monto de Finanzas compone `InputGroup` directamente, y el vacío y la carga de Notificaciones componen `Empty` y `Skeleton`. Se retiran los wrappers `FinanceAmountInput`, `NotificationEmptyState` y `NotificationListSkeleton`, cada uno con un solo uso. Sin cambio visible ni de contrato (#419).

- Las hojas de producto componen `Drawer`, `SheetHeader`, `SheetBody` y su pie; los selectores abiertos desde una hoja se apilan como drawers anidados y el botón del agente queda solo en las hojas que ya declaran ayuda. Se retira el wrapper `BottomSheet` y sus fichas de galería (#418).

- Interno: los armadores de cuenta, institución y tarjeta del catálogo devuelven sus campos opcionales en vez de escribir en el cuerpo recibido; la composición queda en el armador y el resultado es el mismo (#620).

- Interno: los armadores de formulario de Finanzas se parten por intención: identidad de tarjeta, datos de suscripción, campos y validaciones del asistente de préstamo, y validaciones de Ajustes. Mismos valores, mismos mensajes y mismos cuerpos (#584).

- Interno: los payloads y consultas compartidas de Finanzas se parten por responsabilidad —cuenta, institución, tarjeta, categoría, transacción, transferencia, meta, préstamo, cobro y consulta de movimientos— con las mismas validaciones y los mismos cuerpos. La pila de instituciones separa sus índices e irregularidades. Sin cambio visible ni de contrato (#583).
- Interno: los sheets de Ajustes del vaciado de datos, la eliminación de cuenta y la edición de cuenta, el horario silencioso y las gráficas de Uso reparten su estado y su marcado en hooks y bloques con nombre. Sin cambio visible ni de contrato (#589).

- Interno: la hoja de preferencias de Notificaciones separa las filas de canales y de horario silencioso en bloques con nombre. Sin cambio visible ni de contrato (#590).

- Interno: los formularios de ajustes de Agenda, Salud y Proyectos separan sus secciones de vista o unidades y de preferencias en bloques con nombre. Sin cambio visible ni de contrato (#591).

- Interno: los bloques de la limpieza de forma reciben solo los datos que usan: los canales de Notificaciones, la consulta de ramas del vaciado y el tipo de las gráficas de Uso. Sin cambio visible ni de contrato (#622).

- Interno: la galería de variantes resuelve el contenedor del portal en una sola función que usan los seis wrappers de overlay, da nombre al tipo de los ejemplos por grupo y arma sus dos pruebas con una sola lista de fichas cubiertas. Sin cambio visible (#613).

- La ficha de la galería dice «No tiene una composición anidada» y no pinta el árbol cuando la anatomía no tiene hijos; las fichas con hijos conservan el árbol completo (#607).
- La sección Variantes y estados pinta también las variantes y los estados de entradas, selectores y overlays (30 fichas): campos con su tipo, su error, su estado deshabilitado y su modo de entrada, casillas marcadas e indeterminadas, ruedas de hora y listas de días, y cada hoja, diálogo, menú, tooltip y paleta desde su disparador. Los portales de esos componentes aceptan un contenedor propio (#601).
- #610: el CI corre en los runners de GitHub (`ubuntu-latest`) en lugar de los runners self-hosted de la PC de casa, ahora que los repos son públicos. Mismas validaciones; el job `contract` lee el `swagger-spec.json` de `personal-os-back` sin `BACK_REPO_TOKEN` y un push nuevo a un PR cancela su corrida anterior sin cancelar los push a `develop`.

- La sección Variantes y estados pinta también las variantes y los estados de listas, encabezados, montos y estados (26 fichas): filas de Item con sus tamaños y su estado deshabilitado por el padre, acordeón abierto y cerrado, avatar con imagen o iniciales, montos con su tono y su signo, campos de monto y fecha con su error, y los estados vacío, carga, error y reintento (#600).

- La sección Variantes y estados de la galería de Ajustes → Apariencia pinta cada variante y cada estado con el componente real y su etiqueta en las 20 fichas de acciones, avisos, tabs, estructura y gráficos, y deja la tabla de propiedades como resumen. Los estados que solo existen al interactuar (hover, focus, copiado) siguen solo en la tabla; una ficha sin ejemplos muestra solo su tabla (#599).

- La búsqueda de la galería de Ajustes → Apariencia resalta el fragmento que coincide en el nombre y la descripción de cada resultado, con el mismo criterio que el filtro (sin acentos ni mayúsculas), y cada categoría tiene su propio buscador con su estado vacío y su contador «N de M fichas» (#597).

- La ficha de la galería de Ajustes → Apariencia muestra el código exacto de cada ejemplo (tab Código), separa la importación del uso en dos bloques con su propio botón de copiar y dibuja la composición como árbol de texto monoespaciado (#598).

- La galería de Ajustes → Apariencia documenta todos los componentes de `src/shared/components/ui/` y los wrappers de dominio con una página por componente: vista previa y código, descripción, cuándo usarlo y cuándo no, uso copiable, composición, variantes y estados, y API. El índice busca por nombre, categoría y subcomponente; la Ola 0 suma Item, Marker, Command, Combobox, Accordion, ButtonGroup y Attachment, mueve IconBadge y ProgressRing a `data-display`, borra `Sheet` (el sidebar móvil usa `Drawer`) y lleva el estado activo primario a ToggleGroup (#415, #416, #417).

### Agregado

- El botón de la derecha del header de una hoja de Finanzas es adaptable: si la hoja explica conceptos, muestra «?» y abre sus definiciones del glosario con «Preguntar al agente», que abre el overlay con el contexto de la hoja; si no, mantiene el icono del agente. El mapa de hoja a términos es central, `SHEET_GLOSSARY_TERMS`, y el README del Centro de ayuda ya describe el glosario actual sin el #229 pendiente (#409).

- Las **sugerencias del agente por vista** aparecen en una fila horizontal encima del tab bar, con scroll y fundido en el borde, y dentro del overlay encima del composer. La X de la barra oculta la fila solo durante la sesión en esa vista; cada badge del overlay lleva su propia X y pide confirmación para descartarlo de forma persistente. Tocar un badge abre el overlay con el prompt de la sugerencia. La fila se oculta mientras hay un sheet abierto y no aparece si no hay sugerencias (#408; consume el recurso de back #358).

- El **agente** abre en un overlay global desde cualquier vista: pulsación larga en el `+` del tab bar o del FAB (con anillo de progreso), clic derecho, `Ctrl/Cmd+K` o el botón a la derecha del header de cualquier sheet. Vive en la URL (`?sheet=agent-chat`), cubre la pantalla con desenfoque, reemplaza el tab bar por el campo de texto, se cierra con X, Esc, Atrás o un tirón hacia abajo y devuelve el foco al control que lo abrió. El header muestra el contexto de la vista, el historial abre por ruta y el chat nuevo usa el contexto actual o lo quita. Los mensajes se ven por partes con `stream: true` y un `clientMessageId` por turno; si falla, «Reintentar» reenvía el mismo turno sin duplicar el mensaje. El composer envía texto; voz y adjuntos quedan fuera hasta que exista su contrato (#407; consume el streaming y el reintento de back #421).

- Ajustes estrena **Uso** (`/settings/usage`): consumo y costo de la clasificación de correos con gráficas por día y por hora, restante de la carga inicial, del tope diario de tokens y del costo global, y desglose por banco y tipo de clasificación. El rango es hoy, 7 o 30 días; la vista avisa al 80 % del costo global y muestra la pausa con el reinicio UTC al 100 %. No muestra contenido de correos ni recalcula el costo (#426; consume el contrato de back #408 y #415).
- Intelligence › Gmail pide el período de importación al conectar (hoy, último mes o últimos 3 meses) y un filtro de remitente opcional; ambos viajan a `POST /intelligence/email/connect`, el estado de la conexión muestra el corte y el filtro guardados, y al reconectar se conservan salvo que se elija otro período o se borre el filtro (#421; contrato de back #382).
- El pago de tarjeta registrado a mano pide confirmación cuando el back responde 409 `CARD_PAYMENT_POSSIBLE_DUPLICATE`: el diálogo muestra el monto, la fecha, la cuenta de origen y la tarjeta del pago importado que se le parece, y solo guarda al confirmar con `duplicateAcknowledged: true`. Cancelar no registra nada y, sin coincidencia, el flujo no cambia (#423; contrato de back #389).

- Productos estrena **Imports del correo** (`/finance/imports/review`): la cola de correos que quedaron en revisión con su motivo y los datos del movimiento detectado —monto, fecha, comercio, referencia y el producto por sus últimos 4—, separada de las propuestas de productos. La fila de Productos cuenta los pendientes y se esconde cuando el entorno no tiene el endpoint; la pantalla tiene estados de carga, vacío y error reintentable (#424; contrato de back #383).

- Productos › **Detectados en correos** aprueba con un paso a paso de formularios nativos: la institución se salta si el back marca una compatible y, si no, se crea con el formulario de siempre; el producto se crea con el alta nativa de cuenta o tarjeta, prellenada desde el correo (una cuenta basta con los últimos 4 dígitos) y con su vista previa. Cuando el back marca un producto existente, la propuesta ofrece **Vincular a producto existente** con `approve { productId }`, sin crear otra. Si el approve falla, se reintenta solo con ese id. Se retira el formulario propio y el `PATCH` desde la web, las cuentas se listan antes que las tarjetas, se avisa qué falta en cada débito, los errores de carga usan el mensaje de Finanzas y la pantalla explica el origen de los correos (#413; back #374).
- Productos estrena **Detectados en correos** (`/finance/products/email-proposals`): las cuentas y tarjetas que el back detecta en los correos guardados quedan como propuestas con su evidencia, se editan antes de aprobar y se aprueban o descartan una por una; aprobar crea o reutiliza el producto y descartar no crea nada. «Buscar en correos» resume cuántos correos revisó y qué encontró, el filtro por estado vive en la URL y la fila de Productos cuenta las pendientes. Una cuenta se aprueba solo con los últimos 4 dígitos y una tarjeta de débito exige su cuenta (#410; contrato de back #368).
- Inteligencia muestra el avance de clasificación de correos, la próxima corrida tras un fallo de clasificación y un aviso de sincronización estancada que permite reintentar sin pedir reconectar Gmail (#391; contrato de back #299).
- El detalle de un movimiento muestra la señal de correo que lo originó y enlaza al correo de origen; los movimientos sin señal explican que no tienen trazabilidad de correo (#214).
- El detalle de un correo de Inteligencia suma la sección **Señal detectada** con el tipo, el estado, la confianza y una fila por ruta del payload, y la evidencia que la sostuvo —remitente, asunto, fecha del correo y la regla del clasificador con su proveedor y modelo—; el vacío explica si el correo no tiene señal, si la clasificación sigue pendiente o si falló, y la vista no crea ni modifica movimientos en Finanzas (#383; consume el contrato de back #210).
- Cada correo de muestra de un grupo de revisión abre su detalle desde la propia vista de grupos, sin cambiar de pestaña; si el contrato no trae el id de una muestra, su asunto queda sin enlace. Consume `sampleMessageIds` del back (#359, jarvinc3/personal-os-back#279).
- Inteligencia › Revisión estrena la vista de **grupos**: cada grupo reúne los correos de un remitente y una plantilla con su total, sus pendientes, sus pendientes HOLDOUT y hasta tres asuntos de muestra, ordenados por pendientes y con scroll infinito. Etiquetar un grupo abre una hoja por ruta con relevancia, tipo y dominios; «Confirmar» registra el acierto y «Corregir» guarda las etiquetas elegidas, y un diálogo avisa cuántos correos se verificarán y cuántos HOLDOUT quedan fuera del lote. Tras aplicar, la hoja muestra verificados y excluidos, los grupos y los conteos de la cola se actualizan, y un grupo con solo HOLDOUT no permite lote. Rechazar sigue siendo uno a uno (#320).
- La cola ADMIN de Conocimiento permite promover una fila global en revisión: queda activa como promovida por un administrador, el rebuild la conserva y una reversión posterior la vuelve a bloquear (#246).
- Inteligencia › Revisión estrena búsqueda y filtros: pestañas **Pendientes** y **Revisados** con filtro por estado, asunto, remitente, rango de días, partición y orden por fecha; en Revisados cada correo muestra su última verificación con etiquetas o motivo y fecha. Los filtros se combinan, se conservan al paginar y en la URL, y el estado vacío los enumera con un botón para limpiarlos (#321; consume el contrato de back #219).
- Inteligencia › Revisión agrupa todos los filtros en una hoja por URL, ofrece chips para quitarlos y muestra tipo y confianza en cada correo; los grupos se ordenan por impacto (#400; consume back #313).
- La cola de revisión permite verificar hasta 20 correos juntos con confirmación y ajustar el umbral de confianza y la aceptación de remitentes verificados desde Ajustes (#401; consume back #314).
- Inteligencia estrena **Conocimiento** (`/intelligence/knowledge`): lista el conocimiento personal y el GLOBAL estable con su clave, etiqueta y estado, sin remitentes ni datos de transacción en GLOBAL; exporta solo el conocimiento personal en JSON y borra todos los datos de IA con una confirmación que detalla correos, análisis, consentimiento y conexión de Gmail. La cola `/intelligence/admin/knowledge` (rol ADMIN) agrupa el conocimiento global por estado y permite revertir promociones, que quedan bloqueadas (#327).
- Inteligencia › Revisión estrena modo foco (`?sheet=intelligence-focus`): un correo a la vez con su vista previa junto al formulario, atajos de teclado con ayuda visible —C Confirmar, E Corregir, R Rechazar, J y K siguiente y anterior, Esc para salir—, salto automático al siguiente pendiente al verificar, el mismo filtro de partición de la cola y un estado de cola terminada al final; salir del foco deja la lista en el mismo punto (#322).
- En el modo foco, Rechazar sin motivo lleva el foco al campo del motivo y no rechaza, y Corregir exige al menos una etiqueta cambiada, igual que en la cola (#322).
- El botón «Crear en productos» ofrece «Institución», «Comercio» y «Categoría»: «Comercio» abre por ruta el sheet de alta (`merchant-create-sheet`) con nombre obligatorio, categoría opcional, logo de marca y nombres alternativos, avisa «Comercio creado» al guardar y enlaza al comercio existente cuando el nombre ya está tomado; el atajo «Efectivo» desaparece (#262).
- Neo-Skeuo entra al selector de estilo visual: papel y tinta en claro y oscuro, cuatro superficies (base, elevada, hundida y presionada), tres niveles de sombra y radios de 0, 4, 8 y 12 px. Se elige en Ajustes → Apariencia, se recuerda como cualquier estilo y no toca componentes: las utilidades `shadow-*` y `rounded-*` leen los tokens del estilo. Con cualquier color primario el texto sigue legible (#235).
- El detalle de un comercio muestra su categoría, sus nombres alternativos y, cuando la app eligió la categoría, la insignia «Sugerida» con «Confirmar»; el sheet de editar permite editar los nombres alternativos, buscar la marca del logo, quitar el logo y parte del tipo de la categoría actual (#263).
- Los comercios avisan de posibles duplicados: el detalle muestra «Posible duplicado de …» con el motivo, «Unir» y «No es duplicado» (con Deshacer), el sheet de unir lista primero «Sugeridos», la lista marca las filas con candidatos y un nombre repetido enlaza al comercio que ya lo tiene (#264).
- «Pagar cuota» en el detalle del préstamo y en el sheet de la cuota pendiente más antigua: `LoanPaymentSheet` propone la cuenta «Se paga desde», el total de la cuota con su desglose y, si el monto lo supera, deja elegir entre abonar el excedente a capital o corregir el monto; un pago parcial deja la cuota como parcial (#295).
- Las galerías de referencia son permanentes en Ajustes → Apariencia: `/settings/appearance/cards` con las cards de cada entidad y sus variantes, y `/settings/appearance/components` con los componentes compartidos por propósito, su ruta de importación y sus estados; los sheets de ejemplo se abren por la URL para que Atrás los cierre (#307, #314, #316).
- Ambas galerías se abren solo desde Apariencia; Inicio deja de mostrar la sección «Desarrollo» y desaparece el índice `/dev` (#314, #316).
- AI-3: `/intelligence` muestra particiones de `EMAIL_V1`, cola paginada para confirmar, corregir o rechazar mensajes, marca HOLDOUT como verdad de referencia y expone historial de runs y procedencia (#206).
- AI-2: `/intelligence` conecta Gmail con acceso de solo lectura, muestra estado y correo importado por cuenta y permite sincronizar; Privacidad permite revocar la contribución al conocimiento global y ADMIN gestiona roles (#205).
- El menú lateral del móvil se abre con un deslizamiento a la derecha que empieza en los 32 px del borde izquierdo, además del botón del encabezado y Ctrl/Cmd + B; un gesto vertical, uno que empieza fuera del borde o dentro de pestañas, pila de instituciones, selector de meses y ruedas de fecha no lo abre, y el clic que sigue a la apertura se descarta. Los textos del panel y del botón pasan a español, y con movimiento reducido el panel cambia sin animación (#265).
- Los Ajustes de cada app y Privacidad vacían por ramas: la lista muestra el nombre, el conteo y lo que arrastra cada rama, agrupada por tema en Finanzas y por app en Privacidad; una rama con datos se marca con su casilla, las que arrastra se bloquean con su conteo y un 409 refresca la lista antes de confirmar. Los ajustes de Finanzas solo ofrecen sus ramas y las apps sin datos no muestran la zona de peligro (#270).

### Cambiado

- #594: Home mueve a `lib` la precedencia del nombre del saludo —perfil, usuario de sesión y genérico— con una prueba por caso; la pantalla solo la usa. Sin cambio de comportamiento.
- #563: los datos del Centro de Ayuda se parten por categoría y por área (`glossary/*.ts` y `guides/*.ts`); `glossary.ts` y `guides.ts` quedan como índice con el mismo orden y ningún archivo pasa de 300 líneas. Sin cambio de textos ni de comportamiento.
- #592: el registro de suscripciones del socket de Notificaciones se encapsula y deja de mutar el mapa del proveedor, y el toggle de preferencias resuelve su promesa al terminar el guardado. Sin cambio de comportamiento.
- #566: Notificaciones deja en `lib` el texto del vacío, el estado de la pantalla, el filtro y los conteos de la lista, el estado de la fila de push y las suscripciones del socket, con una prueba por caso; la pantalla y el proveedor solo orquestan y la baja del socket sigue limpiando cada evento. Sin cambio de comportamiento.
- #565: Ajustes deja en `lib` el cálculo de Uso (rango y series) y las preferencias de Notificaciones con sus pruebas; el vaciado por ramas se parte en selección, conteos y secciones detrás del mismo índice exportado. Sin cambio de comportamiento.
- #576: la suite estrena un DOM de pruebas con jsdom (`installTestDom` y `TestNextRouter`) y la prueba del chat del agente abre la hoja con Ctrl/Cmd+K y comprueba que aparece el overlay, en vez de solo verificar que el componente es una función.
- #567: los formularios de ajustes de Agenda, Salud y Proyectos marcan con `void` la promesa del envío, como el resto de formularios del repo, para que ESLint no la trate como suelta. Sin cambio de texto ni de manejo de errores.
- #564: la lógica no visual de Inteligencia sale de la pantalla: el contexto del agente, el sondeo del panel, el estado de la lista de correos, las etiquetas del canal en vivo y la descripción de la clasificación viven en `lib` con sus pruebas, y el estado del canal ya maneja `disconnected` sin `default` silencioso. Sin cambio de comportamiento.
- #562: la lógica compartida de Finanzas deja los ternarios anidados y las firmas de más de tres parámetros: las etiquetas salen de funciones con guard clauses y los helpers de fechas, monedas y anillos reciben un objeto con nombre. Sin cambio de comportamiento.
- #560: el ayudante que arma la URL de la hoja abierta se llama `buildOpenedSheetParams`, con verbo primero como los demás del archivo, y el comentario de `clearParams` dice que se aplica al cerrar reescribiendo la URL. Sin cambio de comportamiento.
- #550: el relleno inferior de `ModuleSectionLayout` sale de una función con guard clauses en vez de un ternario anidado. Las tres clases y sus condiciones no cambian; solo desaparece el aviso de `no-nested-ternary`.
- #504: el overlay del agente y su historial se cargan bajo demanda, así una ruta autenticada no descarga ese trozo hasta que se abre el chat; el árbol queda con una sola librería de animación (`framer-motion`) y el reorden de categorías usa su mismo primitivo.
- #501: las cinco hojas de Finanzas que todavía abrían con una clave literal usan `FINANCE_SHEET_KEYS`; el abridor y el glosario comparten el mismo valor y cambiar una clave en la constante los mueve a la vez.
- #506: la guía del contrato refleja que `SendAiConversationMessageDto` ya publica `clientMessageId` y `stream`, y `AgentSendMessageBody` sale del DTO generado sin duplicar sus campos.
- #502: la galería de cards deja de marcar como borrador las variantes de aviso y la composición del detalle de movimiento, que ya son la referencia vigente del producto.
- #493: el flujo de trabajo versiona `scripts/project3.ps1` y la regla «Project 3 siempre al día»; los issues nuevos entran al tablero al crearse y `check` exige `Cancelado` para los cerrados como `not planned`, con el id de esa opción resuelto por nombre.
- El setup de pruebas de #450 resuelve pantallas con `next/*` y relativos sin extensión, stubea los `.css`, mapea la cobertura con source maps y exige el reintento en el estado de error de Uso (Refs #450; hallazgos de PI-REV).
- Las pruebas de la web pueden renderizar componentes `.tsx` con `react-dom/server` y el loader de TSX; la vista Uso cubre sus estados de carga, vacío y error con pruebas que afirman los textos y el botón de reintento (#450).
- Uso: las series por día y por hora suman una tabla accesible; el reinicio y su etiqueta usan la hora del servidor, la vista se refresca al cruzar la medianoche UTC y reintenta con un tope si el servidor sigue en el día anterior; el icono del estado vacío queda decorativo (Refs #426; hallazgos de PI-REV).
- #445: el contrato OpenAPI se regenera desde el back de `develop` (181 rutas y 291 schemas, con el estado `DISCARDED`) y el estado del correo usa el valor generado en `signals.ts` y en `MESSAGE_STATUS_LABELS`; el estado vacío de la señal deja de comparar la cadena suelta. Sin cambio visible (back #408, #414 y #415).
- #393: la tarjeta de Gmail muestra un solo estado con una acción principal según el caso —«Reconectar» si el acceso venció, «Sincronizar» al día— y el resto de acciones pasa a «Más acciones», con vaciar siempre como destructiva. La clasificación muestra su avance y el importado no se lee como cero mientras tanto; el canal en vivo solo aparece con la conexión sana.
- #396: el detalle del correo abre con un resumen —clasificación automática y revisión de una persona— y deja las versiones Canónica, Saneada y Cruda bajo «Detalles técnicos», cada una explicada. Observaciones, verificaciones y análisis muestran tipo, alcance, veredicto, rol, modo y estado en español (`analysis-labels.ts`). Sin cambio de contrato.
- #394: al abrir el detalle del correo el foco inicial va al asunto en el título del panel, que queda enfocable con `tabIndex={-1}`, y al cerrar vuelve a la fila que lo abrió. La trampa de foco y Escape siguen siendo del `Drawer` de base-ui. Sin cambio visual.
- #395: cambiar un rol pide confirmación, enumera lo que la cuenta podrá hacer y lo que dejará de poder —solo Administrador suma la revisión del conocimiento global; Colaborador no agrega permisos sobre Usuario— y el diálogo espera a que la petición termine. El borrado de datos de IA dice cuántos elementos de conocimiento personal se borran, los visibles y los que están en revisión. Promover y revertir ya explicaban su consecuencia, y cada acción confirmada avisa el resultado.
- #397: la lista de correos muestra cuántos están cargados y cuántos en revisión, y suma búsqueda por asunto o remitente y filtro por estado sobre los correos ya cargados, con aviso y limpieza de filtros. Revisión abre con una guía, Conocimiento explica quién revisa lo pendiente y `/intelligence/roles` redirige a la ruta real de roles.
- #362: aclara que el chat, `/chat` y su renderer pertenecen al runtime retirado; conserva la guía como referencia histórica y delimita la sintaxis Markdown como código.
- Consentimiento y administración de roles llaman a `/api/intelligence/*`; la copia OpenAPI se sincroniza con el back tras unificar el módulo como `intelligence`, y las notas históricas apuntan a la ruta actual del paquete (jarvinc3/personal-os-back#307, #398).
- Los tipos de Inteligencia se leen desde el contrato OpenAPI del back: cada tipo del módulo pasa a un alias de `components["schemas"]` y solo quedan locales los campos que el contrato todavía no describe (`relevance`, `notes` y `templateFingerprint`). Un cambio del back ahora rompe el typecheck en lugar de la pantalla, sin cambios visibles en las pantallas (#384).
- El contrato OpenAPI versionado pasa a la copia de `develop` del back: 161 rutas y 244 schemas, con 203 de las 209 respuestas 2xx descritas. La señal del correo ya se lee con tipos generados; el resto de los tipos a mano de Inteligencia se migra en #384 (#383).
- La documentación de AI y de Inicio describe la web sin chat: el chat queda marcado como histórico hasta AI-9, `/chat` desaparece de las rutas y de la tabla de módulos, y el inicio deja de anunciar un atajo que no existe (#362).
- Los tipos de request y de respuesta del cliente se generan desde el contrato OpenAPI del back: `pnpm api:contract` refresca la copia versionada, `pnpm api:generate` escribe `src/config/api-contract/api-schema.ts` y `pnpm typecheck` falla si el contrato no está disponible. Conocimiento y los montos del balance patrimonial ya salen del contrato; las respuestas que el back todavía no describe siguen a mano (personal-os-back#263) (#155).
- La tabla «entidad → card → variantes» ya refleja el patrimonio con las cards compactas de cada producto y aclara que la web no tiene chat desde AI-0: el bloque del chat queda como referencia de la galería hasta su rediseño (AI-9) (#271).
- La galería de componentes usa una lista de categorías con icono, descripción y conteo de fichas, con buscador por nombre de componente, y cada categoría abre su vista por ruta (`/settings/appearance/components/<categoría>`) con botón atrás; el deslizador horizontal desaparece (#341).
- La galería de componentes suma fichas de `DetailHeader`, `CurrencyFlag` y `PendingSurface`, y `docs/architecture/ui-components.md` deja de contradecirse: el monto en pantalla es `Money` (dentro de un texto suelto, `formatFinanceMoney`), el deshacer es `showUndoToast` y el control segmentado es `SegmentedControl`; los canónicos que no se pueden montar aislados quedan explicados (#309).
- La cola de revisión de Inteligencia deja ver el primer correo al abrir la vista en móvil: Gmail y las insignias de cobertura pasan a una sección plegada que resume la cuenta y el estado de la sincronización en una línea, y el asunto se lee completo en dos líneas sin que la etiqueta de partición lo tape (#323).
- Revisar abre el formulario en un panel por ruta (`?sheet=intelligence-review`), con la vista previa del correo al lado desde `md` y arriba en móvil, en lugar de expandirse dentro de la fila; la lista no cambia de posición (#323).
- La fila sale de la cola en cuanto se envía la verificación, sin esperar al servidor, y los conteos bajan con ella; si el envío falla, la fila vuelve y un aviso lo explica (#323).
- Cada correo muestra un ID corto (`#3f9a1c7e`) en la cola y en el detalle, para distinguir dos con el mismo asunto, remitente y minuto (#323).
- `BottomSheet` acepta `size="wide"`: desde `md` el drawer derecho se ensancha para mostrar dos columnas y en móvil baja como cualquier hoja; el ejemplo vive en la galería de Apariencia (#323).
- #319: Revisar usa selectores de tipo y chips de dominios, valida el bloque de transacción y muestra las etiquetas en español en el detalle del correo.
- Cerrar una hoja se pinta una sola vez: el mismo «Cancelar» con su icono en todas, «Cerrar» en las de solo lectura y la acción propia («Limpiar», «Listo», «Ahora no») donde la hoja la necesita; las hojas dejan de copiar el botón (#298).
- Toda confirmación usa el mismo diálogo: mismo título, descripción y botones, el tono destructivo siempre igual, Esc y Cancelar cierran sin ejecutar y el clic fuera no cierra; el vaciado con contraseña sigue pidiéndola dentro del mismo diálogo (#299).
- Los montos se leen igual en toda la App: el negativo lleva `−` y el color de negativo, el positivo con signo `+` y el de éxito, el cero queda neutro, y Inicio y Movimientos comparten el mismo mosaico de ingresos y gastos (#300).
- Las fechas y las horas siguen el idioma del perfil en cualquier pantalla: un solo módulo de formato, sin `es` fijo ni fechas escritas a mano (#301).
- Los detalles de cuenta, institución y progreso comparten el mismo encabezado (media, título, insignia y subtítulo), y los títulos de sección de conciliaciones, suscripciones, patrimonio, corte de tarjeta, enlace público y estado de cuenta importado usan la tipografía de sección (#302).
- Las píldoras, los anillos de progreso y los círculos de icono son componentes únicos: la píldora del tipo de tarjeta es la misma en la card completa y en la fila, el contador de no leídas es un badge y los anillos de una meta y de una suscripción comparten el mismo anillo (#303).
- Los controles de pestañas y segmentados son uno solo: los filtros de notificaciones usan el control segmentado y el avatar de «Editar cuenta» se elige en la misma rejilla de opciones, en cuatro columnas; el carrusel de meses queda como control propio (#304).
- Los estados vacíos, de carga y de error son compartidos: un picker sin resultados muestra el vacío compacto, las cards en carga usan el mismo esqueleto y Notificaciones y Ajustes › Privacidad ofrecen «Reintentar» cuando falla la carga (#305).
- Los avisos y los toasts van por el mismo camino: ningún módulo habla con el toast por su cuenta, el aviso de advertencia usa la variante de advertencia y un mismo fallo dice el mismo texto en cualquier pantalla (#306).

- La pila de instituciones de Productos y su vista desplegada son ahora un solo contenedor: **Desplegar** y **Apilar** mueven cada card entre las dos disposiciones sin desmontarla y la card al frente es la que queda centrada; las flechas y los indicadores viven debajo de las cards, se pintan una vez y no se reinician al alternar. En la vista desplegada las flechas, los indicadores y el arrastre de la card centrada cambian de institución, de una en una, y con movimiento reducido el cambio es inmediato (#249).
- «Novedades» lista todas las versiones con cambios visibles que no has visto, de la más nueva a la más antigua y con su número como encabezado, en lugar de solo la última: las versiones que solo dicen «Sin cambios visibles» no aparecen, si todas son así no se abre nada, y con más de diez se muestran las diez más recientes y cuántas quedan fuera. La hoja se abre por ruta (`?sheet=release-notes-sheet`), espera si otra hoja ocupa la URL y marca la versión actual al cerrarla, con Atrás o con «Entendido» (#260).
- Los menús de opciones de meta, cobro y presupuesto, el menú de un aporte, el retiro de una meta y el detalle de un cobro compartido se abren por ruta, con el registro en `sheetId` (#254).
- «Descuadres», «Sin conciliar» y el glosario abren por ruta; el término va en `sheetId`, así Atrás y recargar devuelven la misma explicación (#252).
- El extracto de tarjeta, la amortización y el detalle de cuota, los filtros de movimientos, «Vincular movimiento» y «PDF con clave» se abren por ruta, con el registro elegido en `sheetId` cuando lo hay; el PDF con clave se cierra solo al recargar porque el archivo no sobrevive (#253).
- El comercio permite unir desde una hoja por ruta y la vista previa de captura rápida también: las dos se cierran solas al recargar si su contenido no está en la URL (#255).
- Las hojas de preferencias de notificaciones y de Keep Awake (ayuda, alerta, historial y recordatorio) se abren por ruta; el horario silencioso es un selector anidado de las preferencias y el aviso de recordatorio escribe su clave al dispararse (#258).
- Los ajustes de Finanzas abren cada hoja por ruta (`?sheet=finance-settings-<ajuste>-sheet`), y Cambiar y Agregar moneda también (`change-base-currency-sheet` y `add-currency-sheet`); el vaciado comparte la clave `wipe-data-sheet` en Privacidad y en Finanzas, su institución de saldo es un selector anidado (`?picker=wipe-balance-institution-sheet`) y las confirmaciones siguen sin ruta (#256).
- La bandeja de recurrentes se abre como selector anidado del sheet de detección (`?picker=archive`), el orden y los filtros de suscripciones ya viajan en la URL, y se elimina el sheet `recurring-sheet.tsx`, que no se usaba (#257).
- Los selectores abiertos desde un sheet (moneda, color, categoría, país, cuenta, institución y calculadora) llevan su propia clave en la URL (`?sheet=…&picker=…`): Atrás cierra solo el selector, el formulario conserva lo escrito y recargar reabre el sheet y su selector (#251).
- La calculadora de importes (`?picker=calculator-<monto>`, con una clave por monto visible) y el selector de país de una institución (`?picker=country`) se abren por ruta en cualquier formulario, y el historial de Keep Awake se abre por ruta también con un navegador que no admite mantener la pantalla despierta (`?sheet=keep-awake-history-sheet`). Ninguna hoja de Finanzas queda con estado local y la regla de hoja por ruta menciona las claves de Ajustes (`SETTINGS_SHEET_KEYS`) (#250).
- Productos usa un solo nombre por cifra, con su ayuda del glosario: «Patrimonio neto» en el hero, «Patrimonio» en la institución, «Saldo» en la cuenta, «Disponible» y «Deuda» en la tarjeta y «Deuda» en el préstamo; «Sin conciliar» tiene su propia entrada y lista solo productos con saldo pendiente, sin repetir institución ni moneda (#293).
- Cada patrón de UI remite a un solo componente canónico: nueva tabla «patrón → componente» en `ui-components.md`, regla `ui-single-source.mdc` y enlaces desde `AGENTS.md` a las galerías de Apariencia (#308).
- Toda hoja se abre por ruta: la regla vive en `.cursor/rules/sheet-url-route.mdc`, enlazada desde `AGENTS.md`, `ui-components.md` y las reglas de sheets compartidos y de formulario en hoja; los diálogos de confirmación siguen cerrando con Esc y no con clic fuera (#261).
- Intelligence refleja el avance persistente de Gmail en vivo, explica por qué se detuvo, permite reconectar y vaciar el corpus con confirmación antes de reiniciar desde 2026-01-01 (#205, #318).
- La espera por límite de Gmail muestra una cuenta regresiva al siguiente reintento y el estado de conexión de las actualizaciones WebSocket (#318).
- La cola de revisión filtra Todos, Entrenamiento, Validación y Holdout; cada badge cuenta solo mensajes pendientes (#206, #317).
- Intelligence organiza correo, revisión y análisis en pestañas; resume corpus y particiones en badges, muestra el rango histórico desde el 1 de enero de 2026 y lista los correos en orden ascendente por fecha (#206).
- La cola de revisión también ordena los correos por fecha recibida ascendente (#206).
- `src/shared/components` se reorganiza por responsabilidad: `ui/` queda solo con shadcn y los componentes propios pasan a `shell/` (con `shell/header/`), `forms/`, `sheets/`, `fab/`, `feedback/`, `data-display/` y `settings/`; `ReleaseNotesSheet` pasa a `src/modules/settings` (#315).
- Se reescribe el README con banner, funciones por app, stack, arquitectura, scripts y enlaces a los repos hermanos; se añade licencia MIT y archivos de comunidad (CONTRIBUTING, SECURITY y plantilla de PR) (#313).
- El cliente deja de repetir los identificadores y las dependencias del vaciado: se retira `wipe-layers.ts` y la lista usa `GET /users/me/data/branches` con los conteos y lo que arrastra cada rama; las etiquetas, descripciones e iconos viven en un solo mapa de textos por identificador (#270).

### Corregido

- La cuenta del ingreso fijo y la cuenta por defecto de Finanzas se eligen con el selector de instituciones y cuentas que usa el resto de la app, con una fila para dejarlas sin cuenta, en vez de una lista de cuentas dentro de Ajustes (#419).

- Las hojas, diálogos, menús y tooltips vuelven a abrirse en toda la app: el portal monta en `document.body` cuando no hay un contenedor propio, en vez de quedarse esperando uno que nunca llega. La regresión venía de la resolución única del portal en #613.
- La galería de Diálogos y sheets muestra solo el disparador de cada variante y abre el componente real al pulsarlo, a pantalla completa. Ya no aparecen abiertos en su recuadro: las hojas y el drawer se abren por ruta y el menú lateral móvil deja de abrirse solo.
- #574: la CSP permite las imágenes de avatar que la app ya usaba: `www.gravatar.com` para las opciones de Ajustes → Cuenta y `*.googleusercontent.com` para la foto de quien entra con Google, que desde #569 quedaban bloqueadas por `img-src`.
- #571: la primera vez que se abre el chat del agente se ve un esqueleto con la forma de la hoja (cabecera, mensajes y composer) mientras llega el trozo que la carga bajo demanda, en vez de nada; anuncia «Cargando el chat» y mantiene el diálogo con su nombre.
- #557: la guía de Ayuda documenta el esquema vigente del glosario, `?picker=sheet-glossary:<clave>`, el mismo que usa el header de una hoja.
- #556: la hoja de opciones de un movimiento deja fuera `tab` de la URL al abrirse. `useSheetParam` estrena `clearOnOpen`, que descarta esos parámetros de la vista antes de escribir la hoja; `clearParams` solo limpiaba al cerrar una hoja abierta por enlace directo, así que la URL conservaba `tab=installment`.
- #554: la guía de la capacidad Catálogo describe la disposición vigente del hero del patrimonio: fila con el anillo a `sm:w-44` en escritorio y columnas apiladas en teléfono, desde #543.
- #552: la guía de la capacidad Catálogo nombra el «Saldo del corte» como la etiqueta vigente de `remaining`, avisa de que es acumulativo y deja de afirmar que la API no expone el pago mínimo: el contrato publica `minimumPayment` y `minimumSource` desde antes.
- #548: la guía del contrato deja de afirmar que `institution` no está en el contrato. `AiInvocationEntityRefDto` lo enumera desde #499 y el cliente no conserva ningún alias local para ese tipo; la frase ahora describe qué sale de `SendAiConversationMessageDto` y qué acota `AgentInvocationContext`.
- #499: el agente abre desde una institución sin que la conversación falle. El `entityRef` de tipo `institution` ya existe en el contrato del back, así que la web deja de agregarlo por su cuenta y el tipo sale del `api-schema` generado; una prueba comprueba que todo tipo que arma el contexto está en `AiInvocationEntityRefDto`.
- #516: la fila de trazabilidad de un movimiento muestra la etiqueta «Señal de correo» completa y deja el identificador en una línea secundaria con prefijo `ID`, sin mezclarlo con la etiqueta.
- #517: la barra de tabs de Planificación no muestra un scroll vertical en móvil; los cuatro tabs conservan el icono encima del texto y su altura se ajusta al contenido.
- #518: el listado de Movimientos deja de crear meses futuros vacíos: el rango hacia adelante termina en el mes siguiente al actual y la consulta deja de pedir años posteriores.
- #505: `robots.txt` deja de anunciar `/sitemap.xml`; la app es privada y no publica un sitemap.
- #503: todas las fechas visibles de Inteligencia usan el locale del perfil; la bandeja, la hoja de revisión, la señal de correo y las ejecuciones dejan de caer en `es-DO`.
- #508: el botón de crear categoría reserva su carril como los demás botones flotantes; en móvil la lista deja espacio para que la última fila y sus acciones no queden debajo.
- #512: el «Restante» de un corte pasa a llamarse «Saldo del corte» y la lista y la hoja aclaran que los cortes son acumulativos, para que no se sumen como deudas independientes.
- #514: la etiqueta «Patrimonio» del detalle de Efectivo se lee en blanco sobre la cabecera, y las filas de cuenta sin color dejan de pintar el círculo gris de la decoración; el detalle usa la misma fila canónica con o sin color.
- #513: en móvil, Productos apila el anillo y su leyenda para que los nombres y montos se lean completos, y las tarjetas por moneda pasan a una columna con el monto sin partir la moneda de la cifra.
- #515: la hoja de opciones de un movimiento deja de arrastrar `tab=installment` en la URL, y el glosario se abre siempre con el mismo `?picker=sheet-glossary:<clave>`, sea un término suelto o los conceptos de una hoja.
- #519: el hero de una tarjeta de crédito sobregirada muestra la deuda con su etiqueta, no el disponible negativo; una tarjeta con límite disponible sigue mostrando «Disponible» y una de débito, «Saldo».
- #520: la pestaña Correos de Inteligencia muestra el total de correos en revisión que devuelve la cola, no solo los de la página cargada; mientras el total no está disponible, el texto no lo presenta como cero.
- #511: los totales de Ingresos y Egresos del mes en el detalle de una cuenta incluyen los movimientos de sus tarjetas de débito, igual que la lista de la pantalla, y el hero aclara que no cuentan las transferencias.
- #510: las filas de «Movimientos del ciclo» de un estado de cuenta muestran el monto cuando el API no trae el importe del ledger pero sí el original, y si no hay ninguno muestran una raya sin el signo suelto.
- #498: las listas de Notificaciones, Papelera, la cola de revisión y los grupos de revisión conservan las filas cargadas cuando falla la siguiente tanda o un refresco en segundo plano; el fallo se avisa al pie con reintento (`InfiniteListErrorFooter`) y solo sin filas se cambia la lista por el estado de error completo.
- #509: la cabecera de una hoja reserva el ancho de sus acciones y de la ayuda del glosario, así el título y el subtítulo ya no quedan debajo de los botones en móvil ni en el panel lateral. El subtítulo usa el espacio libre y parte en varias líneas cuando hace falta.
- #507: el historial de conversaciones del agente solo se abre cuando se pide; el chat ya no queda cubierto por una hoja vacía al abrirlo desde una institución, un movimiento o Suscripciones.
- #471: los cuatro tabs de Planificación caben completos en 390 px con el icono encima del texto, y en Análisis cada fila deja el icono y el título primero con «Comparar» como acción al final, ya con icono.
- #469: el botón flotante de Finanzas reserva su carril derecho en escritorio y deja de tapar el badge de variación de Instituciones y los contadores al final de las filas en Productos, Movimientos, Planificación y Suscripciones.
- #467: Uso agrupa el desglose **por remitente** en vez de presentar dominios como bancos, describe la pantalla sin hablar del back, pinta el reinicio con el formato de fecha de la app y muestra «< US$0.0001» cuando el costo existe pero queda por debajo de la precisión visible.
- #466: los programados de Movimientos muestran el badge «Programado» dentro de la fila, el texto secundario pasa a otra línea en vez de cortarse y las tarjetas de Ingresos y Gastos del resumen del mes dejan de tocar los bordes en móvil.
- #464: la cara de la tarjeta de crédito en el detalle muestra el disponible (`availableCredit`) bajo «Disponible», no la deuda. Un sobregiro sale negativo, igual que en la barra de utilización y en Productos, y la tarjeta de débito sigue mostrando «Saldo». El hero, la barra y las filas leen el mismo valor (`cardDisplayAmount`).
- #465: el detalle de un movimiento ya no muestra «Cuenta: Sin cuenta» cuando el movimiento es de tarjeta ni «Tarjeta: Sin tarjeta» cuando es de cuenta; pinta solo el producto que toca, o su nombre si no está en el catálogo cargado. El id de la señal de correo pasa debajo de la etiqueta y se parte en varias líneas, así que «Señal de correo» se lee completa en 390 px. La carga inicial sigue esperando el bootstrap de sesión (`GET /users/me`) y después el detalle (`GET /finance/transactions/:id`); no se encontró una petición lenta propia del detalle.
- #449: la guía del contrato (`docs/infrastructure/api-contract.md`) explica de dónde sale la copia versionada y cuándo es seguro sincronizarla: `pnpm api:contract` solo después de que el back regenere su `swagger-spec.json`, y con los tipos del cliente actualizados en el mismo cambio. La copia actual (181 rutas y 291 schemas) se generó desde el código del back en #445; el back publica 183 rutas y 296 schemas desde personal-os-back#419.
- El detalle de un correo descartado explica que el remitente no es un banco del piloto y que el texto no alcanzó para clasificarlo, con su icono y su título propios, en vez de mostrarlo como «Sin señal» (#402; contrato de back #408).
- #437: el filtro de remitente de conectar Gmail valida el mismo patrón de dominio y el mismo máximo de 120 caracteres que la API antes de habilitar «Conectar», y el campo explica qué corregir. Antes, un texto que no era un dominio o que pasaba de 120 caracteres se enviaba y volvía como error 400.
- #431: el CI corre en el runner self-hosted con `pull_request`; los PRs usan el workflow del merge y el push a `develop` o `master` el de la rama.
- #289: retira de la tabla la referencia a la card de sincronización de Finanzas que ya no existe y señala el estado integrado actual de Gmail en Intelligence.
- Al cerrar desde un movimiento importado la hoja del correo de origen, se vuelve al detalle del movimiento y se conserva el estado de navegación (#389).
- Cerrar el detalle de un correo de Inteligencia reescribe la URL en vez de retroceder: Atrás ya no sale de Inteligencia ni reabre el panel, y la vista se queda en Revisión con el panel cerrado (#376).
- El detalle de un correo muestra las representaciones «Canónica» y «Saneada» completas, sin el recorte de 320 px con scroll interno que las dejaba a medias; el panel es el único que se desplaza (#376).
- Cuando el API marca que la conexión de Gmail necesita reconectar, Inteligencia lo dice en el subtítulo de la cuenta y en la última sincronización («Reconecta Gmail», «Detenida: reconecta Gmail») y el aviso del último fallo titula «Reconecta Gmail»; no se agrega un aviso aparte (#375).
- El vaciado de datos valida la contraseña con un botón «Verificar» que habilita «Vaciar datos» al terminar; ya no depende de que el campo pierda el foco (#365).
- Cuando la contraseña del vaciado o de eliminar la cuenta no coincide, el aviso se muestra en español con el mapeo de errores de Auth de la app, sin mensajes en inglés del proveedor (#365).
- El vaciado muestra un toast de éxito con las ramas y las filas afectadas, y lo publica antes de refrescar la caché para que el cierre de la hoja no lo oculte (#368).
- El FAQ de Ayuda y el subtítulo de Vaciar datos de Finanzas dejan de anunciar una rama «Correo»: AI-0 retiró los correos importados y las conexiones de Gmail de las ramas, el cliente ya no guarda sus etiquetas y el correo importado se vacía desde Inteligencia (#269).
- La lista de correos de Inteligencia deja de pedir todas las páginas cargadas al recibir un evento de sincronización o al volver a la ventana: conserva lo cargado, ofrece «Hay correos nuevos» para recargar desde la primera página, limita a una la petición de página siguiente en vuelo y, ante un 429, mantiene la lista visible, espera `Retry-After` o un retroceso acotado y se recupera sin recargar (#351).

- La vista previa de Revisión y Modo foco decodifica las entidades HTML y descarta los caracteres invisibles del cuerpo saneado; un correo que empieza con `&#847;` o `&shy;` ya no muestra solo el primer número visible (#337).
- La cola ADMIN de Conocimiento solo pide `/knowledge/admin/queue` cuando el rol es ADMIN; un usuario normal ve el aviso de permisos sin generar un 403 en la consola (#347).
- Inteligencia comparte un solo canal en vivo con las notificaciones de la app, renueva el token de Supabase y se reconecta si el servidor cierra la conexión; el progreso de Gmail sigue llegando aunque las notificaciones dentro de la app estén apagadas (#350).
- Inteligencia separa el historial inicial del estado de la última sincronización: muestra la causa, el código y la hora del intento fallido, solo ofrece reconectar ante un rechazo de autorización, avisa si la configuración OAuth está incompleta y etiqueta el canal en vivo como canal de actualizaciones; mientras hay un error visible, la vista se refresca cada 30 s aunque el canal esté desconectado (#349).
- El aviso al revocar la contribución al conocimiento global confirma que la evidencia ya no contribuye; al activarla, que contribuirá en el próximo rebuild (#239).
- El formulario de `/login` se pinta desde el HTML y queda deshabilitado —con «Preparando…» en el botón— hasta que React hidrata: antes el primer pintado era solo un spinner y un clic en ese hueco no hacía nada ni mostraba error. Login y registro son formularios reales, así Enter envía desde la contraseña y el aviso del navegador «Password field is not contained in a form» desaparece (#345).
- El detalle de una verificación CORRECTED muestra la Relevancia corregida junto al tipo semántico y los dominios (#323).
- La sección «Cruda» del detalle del correo empieza plegada y se despliega al pulsarla (#323).
- Movimientos abre el selector de mes en el mes actual aunque la pantalla monte después de cargar el perfil: el primer centrado del chip es inmediato y ya no se queda al principio de la tira (#325).
- Los atajos del hero de Suscripciones vuelven a la tarjeta clara con borde y dejan de recortar su etiqueta: se leen completos en claro y oscuro, en reposo y con hover (#326).
- Suscripciones vuelve a cargar: el atajo Calendario pinta su indicador de espera dentro del enlace, así el botón deja de romper la vista (#324).
- Los selectores de Revisar muestran el nombre en español después de elegir relevancia, tipo de correo, tipo de transacción o dirección (#319).
- Los selectores de categoría del presupuesto y de categoría y destino de la vista previa de Captura rápida se abren por ruta (`?picker=`): Atrás cierra solo el selector y el formulario conserva lo escrito (#250).
- Productos deja de usar el margen negativo que ocultaba el balance bajo la cabecera y presenta Atajos como una subsección compacta (#262, #297).
- Cerrar con Atrás la hoja de modo, estilo o color primario descarta el borrador y devuelve la apariencia guardada, igual que «Cancelar» (#160).
- Los botones de atrás, de opciones y la insignia de las cabeceras de color se leen sobre el fondo, y la decoración de las cards de cuenta ya no se sale como semicírculo gris (#245).
- «Registrar aporte» muestra el saldo libre de la cuenta de origen, avisa antes de registrar si el monto lo supera y bloquea el envío; el origen por defecto es la cuenta de la meta solo si tiene saldo libre, y el detalle explica «Apartado» con su entrada del glosario (#294).
- «Abonar a capital» propone la cuenta «Se paga desde» del préstamo, explica qué hace cada modo y la vista previa muestra la cuota nueva, el plazo y la fecha final; cuando el abono no quita una cuota entera, avisa de que el plazo no cambia y baja la última cuota (#296).
- Planificación y Productos pulen textos: los conteos usan singular y plural («1 cuenta»), la lista de cuotas parte en dos líneas sin cortarse, la card del préstamo etiqueta la tasa («24 % anual») y su anillo dice «pagado», las pestañas de Planificación muestran su nombre y el enlace al Centro de ayuda del glosario cumple contraste (#297).
- El hero de Productos recupera el anillo y su leyenda, con un selector de moneda: grafica por defecto la base, o la primera con saldo si la base no tiene, y recalcula centro y leyenda con los montos nativos de esa moneda, sin convertir; las tarjetas «Por moneda» pasan debajo como complemento (#248).
- El resumen de Productos muestra una línea «Por cobrar» por moneda con los cobros pendientes que ya suman al total, con su entrada del glosario, para que el total cuadre con las instituciones; los dudosos no se suman (#291).
- La fila de una tarjeta de crédito en Productos muestra utilización, deuda y límite junto al disponible, y conserva «Balance incompleto» cuando falta el límite; el cálculo de deuda pasa a `shared/lib/card-balances.ts` para que la fila y el detalle de la tarjeta usen la misma regla (#292).

### Eliminado

- Se retiran `SelectionGrid`, el módulo de formato de fechas sin uso, el mosaico duplicado de Inicio y Movimientos y el diálogo de confirmación propio de los movimientos, reemplazados por sus componentes compartidos (#300, #301, #304, #306).

- Se retiran la conversación de IA, sus sesiones y preferencias dedicadas, y la sincronización de Gmail del cliente (#193).
- Se quitan las consultas, prefetch, formularios, galería y vínculos de navegación que dependían de esas rutas.
- Se retiran los ajustes, opciones de vaciado y textos de ayuda de Gmail y de historial de chat que el backend ya no ofrece.

## [0.61.0] - 2026-10-24

### Agregado

- La suscripción se muestra compacta en los pagos próximos, las alertas y el «Restante del mes» del calendario, y el detalle abre con su card completa (#279).
- La categoría se muestra como chip con su emoji, su color y su importe donde se menciona: Inicio, el resumen y las cards de suscripción y comercio (#280).
- El estado de cuenta de una tarjeta y los extras de una importación usan la fila canónica del movimiento, con signo y color (#284).
- Los recurrentes detectados y su archivo, las bandejas de correo, las fuentes, los correos pendientes y el historial de sincronización se muestran con cards y su estado (#286).
- Patrimonio muestra la card compacta de cada cuenta, tarjeta, préstamo y cobro, con la deuda de la línea y las marcas de descuadre y conciliación (#285).
- Las vistas previas de los formularios de institución, tarjeta y cuenta son las cards reales con los valores del borrador (#288).

### Cambiado

- La tabla «entidad → card → variantes» y la regla de una sola fuente de verdad viven en `docs/architecture/ui-components.md` y se enlazan desde `AGENTS.md` (#289).
- La galería `/dev/cards` ya no anuncia borradores que son cards reales y documenta el chip, la compacta de suscripción, las cards de correo y sincronización y el patrimonio.

## [0.60.1] - 2026-10-23

### Cambiado

- Interno: los modelos de card de meta y presupuesto ya no repiten en comentarios lo que su nombre y su tipo dicen. Sin cambio de comportamiento.

## [0.60.0] - 2026-10-23

### Agregado

- La galería `/dev/cards` es permanente, sin el aviso de provisional, con índice `/dev` y la marca «Borrador» en lo que aún no tiene card definitiva (#272).
- Institución y efectivo se eligen como card compacta, con conteos, saldos por moneda, selección y estados deshabilitados (#274).
- La cuenta se muestra con su card compacta cuando es un dato de otra entidad y en «Cuenta o tarjeta» (#275).
- La tarjeta se muestra compacta en «Cuenta o tarjeta», en los vencimientos de Inicio y en el método de pago de una suscripción (#276).
- El préstamo se muestra compacto en la vinculación de un movimiento y en la cuota próxima de Inicio (#277).
- Meta, cobro y presupuesto se muestran compactos en la vinculación de movimientos y en los presupuestos en riesgo de Inicio (#278).
- Card de comercio con el tinte de su categoría, sus tres niveles y la insignia «¿Duplicado?» (#281).
- El detalle de un movimiento muestra la categoría como chip y las cards compactas de cuenta, tarjeta y comercio; la transferencia muestra origen y destino (#283).

### Cambiado

- Todos los listados de movimientos usan la misma fila; el chat ya no tiene una propia (#282).
- Meta, cobro y presupuesto se pintan con su componente y las cards comparten la superficie decorativa, sin cambios visuales (#273).

## [0.59.0] - 2026-10-23

### Agregado

- Galería provisional de cards en `/dev/cards` con todas las entidades del rediseño, sus variantes reales y datos de ejemplo; se abre desde un atajo en Inicio y se retira en #290 (#272).
- Las cards de institución, cuenta, tarjeta, préstamo, meta, cobro, presupuesto, suscripción, categoría y movimiento aceptan las variantes compacta e inline; sin la prop se ven como antes (#272).

## [0.58.9] - 2026-10-23

### Corregido

- Registro e inicio de sesión piden 6 caracteres como mínimo, la misma política que Supabase, en vez de 10; el aviso del formulario y el mensaje de error lo dicen igual (#247).

## [0.58.8] - 2026-10-22

### Cambiado

- Interno: la insignia de una suscripción se decide en un solo lugar (`subscriptionStatusBadge`), compartida por la tarjeta y el detalle, y el botón de editar depende solo del setter de la hoja (#245). Sin cambio de comportamiento.

## [0.58.7] - 2026-10-22

### Corregido

- Las fechas de Finanzas usan la abreviatura española de la app (`18 sep 2026`) en vez de la del ICU (`sept`) o el ISO; el detalle de un cobro, una meta o una suscripción ya no muestra `2026-11-20` (#245).
- El detalle de un movimiento muestra el comercio tal como se escribió, aunque exista un nombre canónico (#245).
- Las etiquetas de las celdas de elección y del menú de acciones caben completas en 390 px: «Arrastra sobrante y déficit», «Semestral», «Transferir», «Préstamo» y «Actualizar» dejan de recortarse (#245).
- La dona del calendario de suscripciones muestra el total completo en vez de truncarlo (#245).
- La insignia de estado de las cabeceras de color se lee sobre el fondo (#245).
- Editar una suscripción abre con el selector de fecha cerrado (#245).
- El formulario de alta de un movimiento mantiene `?type` en la URL acorde con el tipo elegido (#245).

## [0.58.6] - 2026-10-22

### Corregido

- La hora de un movimiento se muestra en la zona horaria del perfil en la lista, el detalle y el formulario, con la misma hora y el mismo día local cerca de la medianoche (#240).
- La cabecera de Planificación resume siempre la pestaña activa y la pestaña activa se lee con el contraste del tema, sin blanco forzado sobre el indicador claro (#241).
- Una suscripción activa con la fecha de cobro pasada se marca «Vencida» en la lista y en el detalle, y la hoja de próximos cobros aclara qué revisar cuando no hay cobros futuros (#242).
- Pausar una suscripción pide confirmación con el mismo diálogo que cancelar; reanudar sigue siendo inmediato (#243).
- El detalle de un presupuesto pinta su cabecera con los datos que la lista ya trajo y consulta el detalle y sus movimientos en paralelo (#244).

### Cambiado

- Las hojas de crear y editar suscripción y la de registrar un pago se abren por la URL, no solo con estado local, igual que el resto de hojas de Finanzas (#243).

## [0.58.5] - 2026-10-22

### Cambiado

- Interno: Productos y Patrimonio comparten el aviso de «sin desglose por moneda» y el texto de la tarjeta de un cobro se arma antes del JSX; se retira un helper sin uso (#238). Sin cambio de comportamiento.

## [0.58.4] - 2026-10-22

### Corregido

- Productos, Patrimonio y la pestaña Cobros de Planificación ya no caen en la pantalla de error cuando la respuesta del API viene incompleta: si falta el desglose por moneda, la vista muestra el balance disponible y un aviso; un cobro con un monto ilegible se marca como no disponible y no suma a los totales, sin tumbar los demás (#238).
- La cifra de gastado de un presupuesto coincide con la lista de sus movimientos porque ahora el servidor la suma al leer, no la toma de un contador guardado (back#172, web#239).

### Cambiado

- Next.js sube a 16.4.2 y `eslint-config-next` a la misma versión; la auditoría de producción deja de reportar avisos críticos y altos de Next.js (#236).

## [0.58.3] - 2026-10-22

### Corregido

- Los errores de inicio de sesión y registro se muestran en español según el código de Supabase; las credenciales inválidas no revelan si falló el correo o la contraseña, y un código sin traducir deja el mensaje de respaldo de la operación (#247).
- Registro e inicio de sesión exigen la misma política que Supabase —10 caracteres con mayúscula, minúscula y número— antes de enviar el formulario, en vez de 8 caracteres sin minúscula (#247).

## [0.58.2] - 2026-10-22

### Agregado

- Interno: `.infisical.json` y `pnpm env:pull` traen las variables locales del proyecto `personal-os`; `docs/operations/runbook.md` documenta que Infisical es la fuente de verdad y que Vercel se llena por sync.

### Eliminado

- Interno: se retira `docs/resumen-issues-2026-10-18.md`, desactualizado.

## [0.58.1] - 2026-10-21

### Corregido

- Guardar una preferencia de Apariencia usa la mutación del perfil: si falla la red, la hoja sigue abierta con el aviso y el borrador se puede reintentar o descartar (#160).

## [0.58.0] - 2026-10-21 - Apariencia

### Agregado

- Apariencia separa modo, estilo visual y color primario. El estilo se elige en un selector con vista previa y el registro permite agregar estilos sin tocar componentes (#160).
- El color primario se elige de una paleta curada o con el selector de color; el texto sobre él se ajusta para mantener contraste (#160).
- La apariencia se guarda en el perfil con versión y se aplica antes del primer pintado en el mismo dispositivo (#160).

### Corregido

- Cancelar en la hoja de modo cierra la hoja y revierte el cambio, sin salir de Apariencia (#160).

## [0.57.0] - 2026-10-21 - Préstamos y metas

### Agregado

- El asistente de préstamo acepta un nombre o alias opcional y la cuenta donde entró el capital; la lista y el detalle prefieren el alias y muestran la cuenta de desembolso (#181, #182).
- El detalle de una meta de ahorro muestra su cuenta asociada y el monto apartado, y ofrece **Retirar** con cuenta de destino; el historial distingue aportes y retiros (#188, #189).
- El detalle de la institución **Efectivo** tiene menú propio, pestañas **Cuentas** y **Préstamos** (solo lectura, préstamos sin banco) y el saldo por moneda vive en el header (#213).

### Cambiado

- El alta de un préstamo avisa cuando el capital no entró a ninguna cuenta.
- Un retiro mayor a lo apartado se bloquea con el máximo visible.
- Aportes, retiros y desembolsos refrescan las cuentas y el patrimonio.

## [0.56.1] - 2026-10-21

### Corregido

- El detalle de institución muestra el saldo por moneda cuando hay más de una y, con una sola moneda distinta de la base, lo muestra en esa moneda. El hero, la tarjeta y el detalle usan las mismas líneas nativas.

## [0.56.0] - 2026-10-21 - Operación diaria

### Agregado

- Al registrar un gasto, si su categoría tiene presupuesto vigente y el gasto supera lo disponible, la app muestra el exceso y pide confirmación antes de guardar (#198).
- Movimientos agrega una sección **Programados** con la próxima cuota de cada préstamo y los próximos cobros de las suscripciones, sin alterar los totales del mes (#210).
- Productos y Suscripciones agrupan los totales por moneda cuando hay más de una, en vez de mostrar una cifra única convertida (#178, #183).

### Cambiado

- Las tarjetas de institución muestran una línea de balance por moneda; el hero de Productos y el resumen de Suscripciones hacen lo mismo (#178, #183).
- Los importes de cada moneda se muestran en su propia moneda, sin conversión, y los cobros dudosos siguen fuera del patrimonio.

## [0.55.0] - 2026-10-21 - Patrimonio

### Agregado

- Vista de patrimonio en `/finance/wealth`, con el total, **Disponible** y **Por cobrar**, y el desglose por moneda de cuentas, efectivo, cobros, tarjetas y préstamos (#218, #173).
- El patrimonio incluye los cobros vigentes y muestra los cobros vencidos hace más de 90 días en un bloque **Dudosos** que no suma; la decisión queda en el ADR-005 (#207).
- Indicadores **Descuadres** y **Sin conciliar** con sus hojas, la diferencia por producto y las acciones Recalcular y Revisar movimientos (#215).
- Los «?» de descuadre, conciliación, patrimonio y dudosos abren la entrada del glosario del Centro de ayuda (#229, #219).
- Las tarjetas de institución y de efectivo muestran un punto rojo si hay descuadre y uno ámbar si falta conciliar (#215).

### Cambiado

- El detalle de cuenta y de tarjeta usa el mismo aviso compacto de irregularidades; se eliminan las cards rojas y los badges sin acción (#215).
- El detalle de institución muestra los indicadores de sus productos (#215).

## [0.54.2] - 2026-10-21

### Corregido

- Un gasto que deja una cuenta de efectivo en negativo se bloquea con el saldo disponible; en una cuenta bancaria, la app muestra el saldo que quedaría y pide confirmación antes de guardar (#193).

## [0.54.1] - 2026-10-21

### Cambiado

- Interno: el Centro de ayuda comparte el estilo de sus enlaces y normaliza una sola vez el término de la URL. Sin cambio de comportamiento.

## [0.54.0] - 2026-10-21

### Agregado

- Centro de ayuda en `/help` con glosario buscable, guías paso a paso y preguntas frecuentes, con entrada desde Ajustes → Ayuda (#227).
- Glosario de los conceptos que aparecen en pantalla, con sinónimos, términos relacionados y enlace directo por término en `/help/glossary?term=…` (#228).
- Guías de instalación en Android, iPhone y escritorio, y primeros pasos (#230).
- Guías de Finanzas y Ajustes: conectar el correo, conciliar, importar un estado de cuenta, presupuestos, metas de ahorro, préstamos, cobros, tarjetas, suscripciones y notificaciones (#231).
- Preguntas frecuentes agrupadas por cuenta, finanzas, correo, notificaciones y privacidad; las respuestas enlazan al glosario y a las guías (#232).

### Cambiado

- La sección «Módulos» de Ajustes pasa a llamarse «Apps», como el resto de la interfaz.
- La búsqueda sin mayúsculas ni acentos vive en `src/shared/lib/search-text.ts` y la comparten Finanzas y el Centro de ayuda.

## [0.53.0] - 2026-10-21

### Agregado

- Preferencias regionales con el primer día de la semana en el perfil: los calendarios lo usan y Finanzas y Agenda dejan de tener su propio ajuste (#223).
- Zona de peligro en Ajustes de Finanzas para vaciar solo los datos de ese módulo, con confirmación (#226).

### Cambiado

- Las fechas, las tasas, los porcentajes y los montos siguen el idioma y la región del perfil; la entrada de montos acepta coma o punto (#223).
- Ajustes de Finanzas pasa a una lista corta con accesos a Categorías, Monedas y Conciliación y una hoja por sección; el Guardar sigue siendo único (#225).
- Privacidad y datos vacía todos los datos desde una hoja con confirmación, sin selector de capas por módulo (#224).

## [0.52.1] - 2026-10-21

### Corregido

- La hoja de Idioma muestra el idioma guardado al abrirse, aunque el perfil termine de cargar después; antes podía quedar seleccionado otro idioma (#222).

## [0.52.0] - 2026-10-21

### Cambiado

- Ajustes se organiza como una lista de secciones: Perfil y cuenta, Preferencias regionales, Apariencia, Asistente IA, Notificaciones, Privacidad y datos, y Módulos. Cada sección abre su propia vista y se vuelve con la flecha (#222).
- La zona horaria, el idioma y la moneda por defecto quedan en Preferencias regionales; el tema en Apariencia; los canales, el horario silencioso y el push en Notificaciones (#222).

## [0.51.1] - 2026-10-21

### Corregido

- La gráfica de Productos separa activos y deudas: cada grupo suma 100 % por su cuenta, las deudas ocupan la mitad izquierda y el total conserva el signo del patrimonio neto. Con todo en cero muestra un estado vacío (#214).

## [0.51.0] - 2026-10-21

### Agregado

- La lista de Apps dice «Pendiente de guardar» mientras el interruptor del panel está encendido sin guardar. Al guardar pasa a Activo y, si se descarta, vuelve a su estado real (#166).

### Cambiado

- El botón Guardar del panel de una app se destaca y la fila de activación avisa que falta guardar (#166).
- Salir de los ajustes de una app con una activación sin guardar pide confirmación antes de descartarla (#166).

## [0.50.1] - 2026-10-21

### Corregido

- Los totales de Cobros ya no cuentan un cobro con el monto ilegible como cero: la pantalla falla de forma explícita y nombra el cobro, en vez de mostrar una cifra inventada (#191).

## [0.50.0] - 2026-10-21

### Agregado

- Cobros muestra arriba de la lista el total pendiente y el cobrado de cada moneda; se recalculan al crear o registrar un cobro y una moneda sin cobros no aparece (#191).

### Corregido

- Guardar el perfil cierra la hoja de inmediato y el nombre o el avatar se ven al instante: el PATCH sigue en segundo plano y, si falla, vuelve el valor anterior con un aviso (#168).

## [0.49.6] - 2026-10-21

### Corregido

- «Marcar como pendiente» y «Reversar» piden confirmación antes de tocar el saldo: el aviso nombra el monto y la cuenta o tarjeta afectada, y al cancelar no cambia nada (#195).

## [0.49.5] - 2026-10-21

### Cambiado

- El detalle de una suscripción se parte en encabezado, pestañas de resumen, pagos y precio, y acciones de estado; cada pestaña pide sus propios pagos (#154).
- La lista de Planificación delega cada pestaña en su componente y el botón de crear en uno propio; la leyenda de lo que falta pasa a una lib con pruebas (#154).
- Notificaciones separa filtros, lista agrupada, estado vacío, menú y hoja de configuración en archivos propios (#154).
- El formulario de institución separa el catálogo del primer paso, el paso de productos, la tarjeta de vista previa y las secciones del formulario; la selección por grupos del borrado de datos pasa a una lib con pruebas (#154).

Sin cambio de comportamiento visible.

## [0.49.4] - 2026-10-21

### Cambiado

- La fecha con su interruptor de estado se escribe una sola vez y la usan el formulario de movimiento y el de transferencia; antes cada uno tenía su copia (#154).
- Las secciones de importe de transferencia y de saldos de tarjeta, y el menú de la institución, reciben sus datos y acciones agrupados en vez de una lista larga de parámetros sueltos (#154).

Sin cambio de comportamiento visible.

## [0.49.3] - 2026-10-21

### Corregido

- Novedades lista la entrada de esta entrega con el sobrante de un cobro y el aviso de sobrepago; 0.49.2 se publicó sin esa entrada (#190, #154).

## [0.49.2] - 2026-10-21

### Corregido

- Un separador de miles en el monto de un cobro deja de leerse como decimal: pagar 3,003 sobre 3,000 avisa que sobran DOP 3.00 en vez de una cifra absurda (#190).
- El aviso de sobrepago muestra el sobrante en la moneda del cobro y deja elegir a qué otro cobro abierto va la diferencia; antes la opción «A otro cobro» no tenía destinatario y no se podía completar (#190).
- El aviso ya no ofrece «A otro cobro» cuando no hay otro cobro abierto en esa moneda (#190).

### Cambiado

- Los formularios de movimiento, transferencia y tarjeta, el detalle de institución y el detalle de movimiento se parten en piezas de una sola responsabilidad. Rutas, formularios y mensajes no cambian (#154).

## [0.49.1] - 2026-10-21

### Corregido

- Al pasar una cuenta a tipo Efectivo, el formulario deja la institución en Efectivo en vez de descartar en silencio el banco elegido un momento antes (#172).
- El formulario de Gasto abre sin el selector de categorías desplegado, así que el campo Comercio queda visible; el selector aparece al tocar la categoría (#177).
- Al confirmar el monto, el formulario sigue llevando al destino aunque la categoría se haya dejado para después (#177).

## [0.49.0] - 2026-10-21

### Agregado

- La zona horaria del perfil se edita en Ajustes → Cuenta → Zona horaria, con buscador sobre todas las zonas del navegador (#162).
- La primera vez que se abre la app, la zona se toma del navegador y queda guardada en el perfil; una zona elegida a mano nunca se sobrescribe (#162).

### Corregido

- Los movimientos se envían como instantes reales y se muestran en la zona del usuario, así que el ajuste de saldo que crea la conciliación deja de aparecer con otra hora (#211).
- El historial de un instrumento y las transferencias muestran la hora en la zona del usuario, no la de UTC (#211).

### Cambiado

- El mes de Movimientos se corta por la zona del usuario en vez de por UTC, así que un movimiento de las 21:00 ya no cae en el mes siguiente (#211).

## [0.48.0] - 2026-10-21

### Agregado

- La sección de instituciones de Productos se despliega en un carrusel horizontal con todas las cards y vuelve a la pila con animación de empaquetar y desempaquetar. La elección se guarda en el navegador y el carrusel arranca en la card que estaba al frente (#209).

### Cambiado

- La pila de instituciones se mueve con un deslizamiento horizontal: a la izquierda avanza, a la derecha retrocede, en bucle y con un rebote al cruzar un extremo; el scroll vertical de la página no la mueve. En escritorio responden las flechas izquierda y derecha, y Enter abre la card frontal (#209).
- La sección de instituciones deja de ocultarse tras un encabezado colapsable: las cards quedan siempre a la vista y el encabezado solo lleva el título, la tendencia y el botón Desplegar o Apilar (#209).

### Corregido

- Las cards del carrusel de instituciones ya no se superponen y el toque abre la institución que se ve; el hueco entre cards no abre nada (#209).
- El primer toque después de deslizar la pila abre la institución en vez de perderse (#209).

## [0.47.10] - 2026-10-21

### Corregido

- El historial de una transferencia entre monedas muestra el monto recibido en la moneda de destino, con su signo y la tasa usada; el origen sigue mostrando lo que salió (#171).
- El monto de un movimiento o de una transferencia se marca en el campo cuando lleva más de dos decimales o pasa del tope permitido, en vez de fallar con un mensaje genérico (#194).
- Una cuenta de efectivo se guarda en Efectivo aunque el formulario venga de una institución de banco, sin el error genérico de antes (#172).

## [0.47.9] - 2026-10-20

### Cambiado

- Interno: el selector de categorías solo comunica el nombre escrito; el presupuesto crea, elige y cierra. La creación deja de devolver un valor y separa la escritura de la lectura (#199).

## [0.47.8] - 2026-10-20

### Cambiado

- Interno: el encabezado y los chips del banner de conciliación comparten una sola definición, y el alta de la categoría del presupuesto sale de la vista con un nombre propio. Sin cambio de comportamiento.

### Corregido

- El banner de productos sin conciliar desaparece cuando ya no queda ninguno, en vez de quedarse con el mensaje de todo conciliado (#205).

## [0.47.7] - 2026-10-20

### Cambiado

- Interno: el asistente de préstamo se reparte en el cálculo del plan (con pruebas), los componentes de cada paso y un contenedor que solo orquesta (#154).

### Corregido

- El banner de productos sin conciliar muestra la cantidad que lista, resume los que no caben como «+N más» y lleva a conciliar el producto al tocarlo o al tocar un chip (#205).
- El formulario de presupuesto ya no llega con una categoría elegida y el selector permite crear la categoría que se escribe (#199).

## [0.47.6] - 2026-10-20

### Cambiado

- Interno: el enlace al formulario de movimiento recibe un objeto (`type`, `destination`, `returnTo`), el selector del reparto de conciliación reutiliza sus opciones y el detalle de cuenta nombra el instrumento antes de pintar la fila. Sin cambio visible.

## [0.47.5] - 2026-10-20

### Corregido

- Al guardar un gasto o un ingreso, la app vuelve a Movimientos con el movimiento nuevo. Si el formulario se abrió desde una cuenta o una tarjeta, vuelve a ese detalle con el movimiento en su historial (#202).
- Una meta de ahorro muestra el avance real por encima del objetivo y el excedente, en vez de quedarse en 100%; el formulario de aporte avisa cuánto quedaría por encima de la meta (#187).

## [0.47.4] - 2026-10-20

### Agregado

- Skill `archify` en `.agents/skills/archify/` (registrada en `skills-lock.json`) para generar diagramas de arquitectura.
- Convenciones de issues en `docs/issue-conventions.md` y plantillas `.github/ISSUE_TEMPLATE/`.
- Convenciones de issues: regla contra issues espejo entre repositorios y secciones «Notas técnicas» y «Definición de terminado» en `docs/issue-conventions.md` y en las plantillas `feature.yml` y `bug.yml`.

### Cambiado

- `AGENTS.md` y `docs/README.md` enlazan las convenciones de issues y la nueva documentación. Sin cambios visibles en la app.
- Interno: el detalle de cuenta y de tarjeta reutiliza la fila de Movimientos en vez de su propio render, y el signo de una transferencia sale del instrumento que la muestra.

### Corregido

- El formulario de una suscripción muestra «Cuenta o tarjeta» como campo visible, avisa al guardar cuando queda vacío y el detalle de la suscripción lo indica con la acción de asignarlo (#203).
- El detalle de una cuenta y de una tarjeta usa el mismo tratamiento que Movimientos: los revertidos aparecen en gris con su badge y las transferencias con signo y color según el lado de la cuenta (#206).
- El reparto de una conciliación muestra las etiquetas traducidas (Impuesto DGII, Otro) y el monto completo en su campo, sin truncar decimales ni el signo (#208).

## [0.47.3] - 2026-10-20

### Cambiado

- Interno: el inicio del mes financiero sale a su propia sección en `settings/components/`, en vez de viajar dentro de los valores por defecto de captura. Sin cambio visible (#154).

## [0.47.2] - 2026-10-20

### Cambiado

- Interno: el formulario de configuración de Finanzas se reparte en secciones por tema en `settings/components/`; el formulario queda como contenedor del estado y del envío. Sin cambio visible (#154).

### Corregido

- La sección de aplicaciones del sidebar muestra solo las apps activas del usuario, en el orden del registro, y se actualiza al activarlas o apagarlas. Keep Awake sigue fijo (#165).
- La descripción del panel de Apariencia y las opciones de vista por defecto de Proyectos se leen en español: Tablero, Lista y Cronograma (#167).
- El detalle de la tarjeta muestra la utilización real por encima del 100% y avisa del sobregiro cuando el disponible queda en negativo (#175).
- El interés total del resumen del préstamo es la suma de las cuotas mostradas, y la última cuota aparece con su monto ajustado por el redondeo (#180).
- El diálogo para eliminar un movimiento lo nombra por su descripción e indica el monto antes de confirmar (#196).

## [0.47.1] - 2026-10-20

### Cambiado

- Interno: los tipos de Finanzas se agrupan por dominio en `shared/types/entities/` con un barrel, y el detalle de movimiento separa su bloque de transferencia y el aviso de reversión en componentes propios. Sin cambio visible (#154).

## [0.47.0] - 2026-10-20

### Agregado

- El detalle de una transferencia ofrece Confirmar, Marcar como pendiente y Reversar. Marcar como pendiente devuelve los saldos y habilita la edición; Reversar deshace lo aplicado y deja el registro como revertido (#192).
- Registrar el pago de una suscripción crea el gasto en su cuenta o tarjeta, lo vincula al historial del pago y avanza el próximo cobro. Sin método de pago no se registra (#197).

### Corregido

- El pago de una tarjeta aparece en Movimientos y en el historial de la cuenta y de la tarjeta; el saldo se puede reconstruir desde el historial (jarvinc3/personal-os-back#176).

## [0.46.0] - 2026-10-20

### Agregado

- El formulario de una transferencia entre monedas muestra la tasa del día, permite escribir otra tasa o el monto que realmente recibiste y enseña cuánto entrará en la cuenta destino antes de guardar. El monto recibido manda sobre la tasa (#169).
- El detalle de la transferencia muestra monto enviado, monto recibido y tasa. Si no indicaste ninguna, avisa que la tasa es la del día (#169).

## [0.45.9] - 2026-10-20

### Corregido

- Al crear una tarjeta de crédito, la app envía la deuda del formulario como crédito disponible: con «Saldo al corte» 0 la tarjeta nace sin deuda y con el límite completo disponible. Un saldo vacío cuenta como 0 (#174).
- La tarjeta de Finanzas en el inicio usa el mes completo, igual que Movimientos, así que incluye los movimientos registrados hoy y deja de mostrar 0.00 (#170).
- El mensaje de WhatsApp de cobros se escribe desde quien presta: saluda por el primer nombre, indica cuántos cobros son y el pendiente de cada moneda, y cierra con el enlace (#161).

## [0.45.8] - 2026-10-20

### Corregido

- El detalle de un préstamo abre aunque una cuota llegue sin un capital legible. El plan de amortización muestra la fila, deja el saldo restante en blanco y avisa dentro de la hoja, en vez de tumbar la pantalla completa (#179).

## [0.45.7] - 2026-10-20

### Corregido

- El detalle de una cuenta muestra los totales de ingresos y egresos del mes en la moneda de la cuenta. Un gasto de US$10 en una cuenta en dólares ya no aparece como USD 614.51: la cifra salía del equivalente en la moneda base (#204).

## [0.45.6] - 2026-10-20

### Corregido

- El detalle de un cobro mantiene visible la acción para registrar un pago después del primero, con la nota de novedades que exige la suite. Sustituye la 0.45.5, que no pasó el CI por no incluir esa nota (#184).

## [0.45.5] - 2026-10-20

### Corregido

- El detalle de un cobro mantiene visible la acción para registrar un pago mientras el cobro no esté cancelado ni castigado. Antes solo aparecía en el estado vacío y desaparecía con el primer pago (#184).

## [0.45.4] - 2026-10-19

### Cambiado

- Interno: la regla de hidratar una sesión guardada sale del hook de bootstrap a `shouldHydrateStoredSession()`, con pruebas. Sin cambio de comportamiento (#162).

## [0.45.3] - 2026-10-19

### Corregido

- El formulario de login aparece de inmediato: ya no espera a `bootstrapped` ni a `GET /users/me`. Un login o registro exitoso marca la app como lista aunque el bootstrap siga pendiente (#162).
- En `/login` no se hidrata una sesión guardada que el proxy ya descartó; una sesión vieja ya no bloquea el formulario ni puede revocar el login nuevo.

## [0.45.2] - 2026-10-19

### Corregido

- Los switches de preferencias de Ajustes y Notificaciones aplican el cambio al instante con actualización optimista; cada parche se calcula sobre la última caché y las mutaciones se envían en serie. Un clic rápido en varios switches ya no pisa el anterior (#163).
- Si el guardado falla, el perfil vuelve a su estado anterior y sale el toast de error.
- Cada pantalla envía solo la hoja que cambia, no el objeto completo de preferencias.

### Cambiado

- Interno: se quitó el `GET /users/me` extra después de cada `PATCH`; la respuesta ya trae el perfil completo.

## [0.45.1] - 2026-10-19

### Corregido

- Ajustes → Finanzas con la app desactivada ya no pide cuentas ni integridad: sin 403 en consola y sin «No se pudo guardar». La sección de integridad muestra el aviso para activar Finanzas, y al activarla funciona como antes (jarvinc3/personal-os-web#164).
- Un 403 por app desactivada se traduce a «Finanzas está desactivado. Actívalo para usar esta función.» en vez de «No se pudo guardar».

## [0.45.0] - 2026-10-18

### Agregado

- Planificación estrena cabecera con pestañas (Ahorros, Presupuestos, Cobros y Préstamos): muestra el total de la pestaña activa, una cifra por moneda sin convertir, y cambia al tocarla. Los enlaces de cobros compartidos abren en la pestaña Cobros.
- El formulario de una meta de ahorro muestra la cuenta vinculada y permite cambiarla.
- El detalle de una meta ofrece «Agregar aporte» en el menú y como botón sobre la lista.

### Cambiado

- Registrar un aporte desde otra cuenta ya no arma la web dos pasos: la API valida el saldo libre y crea la transferencia, y la app muestra el aviso si no alcanza.
- La fecha objetivo de una meta se puede quitar con «Sin fecha» y el cambio se guarda.
- Suscripciones usa el botón de acciones expandible del resto de la app; la campana de notificaciones, el espaciado de Movimientos y el borde de los banners quedan uniformes.

### Corregido

- Borrar un aporte deshace la transferencia que creó.
- Una transferencia entre cuentas propias avisa una sola vez.

## [0.44.0] - 2026-10-17

### Cambiado

- Cuentas: la API ya no devuelve el número completo, así que las listas y el resumen usan `accountNumberLast4`. Al editar, el campo aparece vacío con el aviso «Deja vacío para conservar •••• NNNN»; escribir un número nuevo lo reemplaza y dejarlo vacío conserva el guardado (jarvinc3/personal-os-back#139).

## [0.43.2] - 2026-10-17

### Cambiado

- Finanzas toma la configuración de módulos por ruta directa: el barrel de Ajustes sale de su grafo y desaparece el ciclo entre ambos.
- La lista de rutas `(app)` que exigen sesión vive en un solo arreglo en `proxy-routes.ts`.

## [0.43.1] - 2026-10-17

### Agregado

- Pantallas «en camino» para Agenda, Proyectos y Salud: `/agenda`, `/projects` y `/health` avisan que la app todavía no está construida y enlazan a su configuración.

### Cambiado

- La configuración de cada app (formularios, validaciones, monedas y horario de sincronización) vive en su módulo; Ajustes queda como marco general.
- Los `index.ts` de los módulos exportan solo hooks, tipos, componentes chicos y constantes; las pantallas se importan por ruta directa desde `app/`.
- `proxy.ts` valida la sesión con `getClaims()` en lugar de `getUser()`: sin viaje de red por navegación.

## [0.43.0] - 2026-10-17

### Agregado

- Compartir cobros por link público: la pestaña Cobros entra en modo selección con long-press o con la acción «Seleccionar», se eligen los cobros de una misma persona y el sheet «Compartir cobros» genera el enlace con «Copiar», «WhatsApp» y «Revocar link». El pendiente se muestra por moneda y nunca se convierte.
- Ruta pública `/c/[token]`: sin cuenta ni sesión, el deudor ve el total pendiente, una barra de progreso por moneda, la lista de cobros y el detalle de cada uno con su resumen, su nota y su historial de pagos. El link revocado, vencido o inexistente da el mismo aviso.
- La pantalla pública y su API quedan fuera de los buscadores (`noindex`).

### Cambiado

- El campo `description` del cobro se llama **Concepto** y es obligatorio (1 a 120 caracteres) al crear y editar.

## [0.42.4] - 2026-10-16

### Cambiado

- `pnpm test:coverage` mide todo `src` con c8 (`--all`), no solo los archivos que cargan las pruebas: 18 % de líneas y statements, 72 % de ramas y 46 % de funciones. El script fija esos umbrales y el paso de tests del CI corre la suite con cobertura.

## [0.42.3] - 2026-10-16

### Cambiado

- Zod 3.25.76 → 4.6.7, alineado con el back. `@hookform/resolvers` sube de 3.10.0 a 5.9.1: el `zodResolver` de la v3 lee `ZodError.errors`, que Zod 4 quitó, y devolvía el error en vez de los mensajes por campo.
- ESLint 9.39.5 → 10.12.0. `eslint.config.mjs` fija `settings.react.version` desde `package.json` porque `eslint-plugin-react` detectaba la versión de React con `context.getFilename()`, eliminado en ESLint 10.
- Otras subidas: `@base-ui/react` 1.9.0, `@supabase/supabase-js` 2.118.0, `@tanstack/react-query` 5.104.3, `react`/`react-dom` 19.3.1, `react-hook-form` 7.90.0, `postcss` 8.5.30 y `prettier` 3.9.10.

## [0.42.2] - 2026-10-16

### Cambiado

- `package.json`: la `description` queda breve y precisa; las dependencias que estaban en `latest` se fijan a la versión instalada del lockfile con `^` (`@hugeicons/core-free-icons`, `@hugeicons/react`, `class-variance-authority`, `next-themes`, `radix-ui`, `shadcn` y `tw-animate-css`).
- pnpm alineado con el back (`packageManager: pnpm@12.11.2`) y CI sin la versión fija 9.
- `pnpm audit --prod --audit-level=high` corre en CI con `continue-on-error`, sin bloquear el pipeline.

### Corregido

- `public/assets/favicon.svg` baja de 2.28 MB a 59 KB: el PNG embebido de 1254 px se reemplaza por uno de 256 px con la misma apariencia.

## [0.42.1] - 2026-10-16

### Cambiado

- La lectura de la última versión vista de Novedades (`useLastSeenReleaseVersion`) y su marcado (`useMarkReleaseNotesSeen`) viven en hooks separados; `ReleaseNotes` los compone. Sin cambio de comportamiento.

## [0.42.0] - 2026-10-16

### Agregado

- La hoja «Novedades» guarda la última versión vista en el perfil del usuario: la lee de `GET /users/me` y la marca con `PATCH /users/me/release-notes-seen`. Así no vuelve a aparecer al entrar desde otro dispositivo.
- `localStorage` (`releaseNotesSeenVersion`) queda como caché para no mostrar la hoja mientras responde el perfil. En la primera visita (`lastSeenReleaseVersion: null`) la versión actual se marca en silencio, sin hoja.

### Cambiado

- `ReleaseNotesSheet` pasa a ser presentacional: recibe la versión vista y el marcado desde `useReleaseNotesSeen` (`src/modules/settings`), que refleja el cambio en la caché del perfil al cerrar la hoja.

## [0.41.0] - 2026-10-16

### Agregado

- Reintentos sin duplicar: el cliente HTTP manda `Idempotency-Key` en POST, PATCH y DELETE, reutiliza la misma clave en los reintentos de esa petición y genera una clave nueva en cada llamada. Los GET se reintentan igual que antes.
- Un 409 del servidor (clave en curso o usada con otro body) se muestra como conflicto y no se reintenta.
- Pruebas del cliente HTTP y de la lógica de los hooks de autenticación (`src/config`, `src/modules/auth`).

### Cambiado

- El cliente HTTP se arma con dependencias inyectables (`createApiClient`) para poder probarlo sin sesión real; los `apiGet`, `apiPost`, `apiPatch`, `apiDelete` y `apiPostForm` exportados no cambian.
- `pnpm test` incluye los specs de `src/config`.
- `ApiError`, `AuthServiceError` y `BackendProfileUnavailableError` dejan de usar parameter properties de TypeScript, que `node --test --experimental-strip-types` no soporta.

## [0.40.0] - 2026-10-16

### Agregado

- Hoja «Novedades» en el shell autenticado: al salir una versión nueva, la primera vez que se abre la app muestra qué cambió en lenguaje de usuario. Sale una sola vez por versión y en la primera visita la versión actual queda marcada como vista sin mostrar la hoja. No aparece en rutas públicas como el login.
- `src/shared/constants/release-notes.ts` guarda las notas de usuario dentro del build: la versión y los cambios se comparan con la última versión vista en `localStorage`, sin endpoint ni sondeo.

## [0.39.4] - 2026-10-16

### Cambiado

- `/` ya no envía a la landing cuando no hay sesión: sin sesión va a `/login` y con sesión a `/home`. Las rutas públicas retiradas (`/landing`, `/privacy`, `/terms`, `/faq`, `/contact` y `/delete-account`) siguen respondiendo con redirección permanente a la landing nueva.
- Las reglas de redirección del proxy viven en `src/shared/lib/proxy-routes.ts`, con pruebas propias, y `proxy.ts` solo las aplica. Las redirecciones conservan las cookies de sesión que refresca el proxy.

## [0.39.3] - 2026-10-16

### Cambiado

- La landing deja de servirse desde este repo: `/landing`, `/privacy`, `/terms`, `/faq`, `/contact` y `/delete-account` responden con redirección permanente (308) a la landing nueva (`personal-os-landing`, Astro). `NEXT_PUBLIC_LANDING_URL` cambia el origen; sin valor usa `https://personal-os-landing-six.vercel.app`.
- `/` sigue llevando a `/home` con sesión y ahora envía a la landing publicada sin ella. Los enlaces a la landing de la bienvenida, de Ajustes y de la página 404 apuntan a la landing nueva.
- La metadata de la app vive en `src/shared/constants/app-metadata.ts` y ya no declara canonical ni alternates hacia la landing vieja.

### Eliminado

- `app/(landing)/`, `src/modules/landing/` y `docs/modules/landing/`: el marketing, las páginas legales, la FAQ, el contacto, la lista de espera y el borrado de cuenta se sirven desde la landing.
- `public/assets/splash.png`, sin uso.

## [0.39.2] - 2026-10-16

### Cambiado

- La documentación deja de llevar `status.md`, `review-register.md` y `roadmap.md`: el estado, el roadmap y los hallazgos viven en GitHub Issues (label `roadmap`) y los documentos cerrados pasan a `docs/archive/`.
- `README.md`, `AGENTS.md`, `CONTEXT.md` y `docs/README.md` describen stack, scripts, entorno (Sentry), flujo de issues con `Closes #N`, error boundaries y CI.
- `docs/modules/home/**` se funde en un solo README.

### Eliminado

- `docs/qa-personal-os-mobile-screens.md`, `docs/spec-alineacion-dominio/estado-implementacion.md` y los diseños de Suscripciones superados por el pendiente 14.

### Corregido

- `capabilities/sync.md` habla de `bankSenderEmails` (arreglo), no de `bankSenderEmail`.

## [0.39.1] - 2026-10-16

### Corregido

- «Reintentar» en la cola de pendientes anuncia el movimiento que reintenta, porque el texto del botón se repite en cada fila.

## [0.39.0] - 2026-10-16

### Agregado

- La cola «Movimientos por asignar» ofrece «Reintentar» en cada mensaje pendiente: llama a `POST /finance/email-sync/pending/:id/retry`, muestra el estado de carga y avisa si el movimiento quedó asignado o si sigue pendiente.

### Cambiado

- El sync de correo queda documentado como funciona: el OAuth autoriza solo el buzón, la institución se vincula después, el callback vuelve siempre a `/finance/sync` y el efectivo vive en la institución de sistema «Efectivo». `emailSync.enabled` es el interruptor que el back exige para conectar, sincronizar y vincular; `emailSync.automatic` solo gobierna el sync programado.
- El selector de cuenta de una tarjeta usa `institutionAccountOptions`, el helper puro que filtra las cuentas activas de la institución elegida.

## [0.38.3] - 2026-10-15

### Cambiado

- Las configs de Sentry del cliente, el servidor y el edge comparten `sentryBaseOptions`; sin DSN no se inicializa ninguna.
- El cierre del pendiente 18 documenta la subida de source maps del back y los ajustes de la revisión.

## [0.38.2] - 2026-10-15

### Corregido

- El cierre del pendiente 18 documenta el ajuste de los e2e del back al contrato paginado y al español.

## [0.38.1] - 2026-10-15

### Corregido

- `BANK_CHARGES` reemplaza el nombre viejo de la constante del endpoint de cargos bancarios, acorde con la ruta nueva.
- Se documenta la observabilidad con Sentry en [docs/infrastructure/observability.md](./docs/infrastructure/observability.md).

## [0.38.0] - 2026-10-15

### Agregado

- Observabilidad con Sentry (`@sentry/nextjs`): `instrumentation.ts`, `instrumentation-client.ts` y las configs de servidor y edge; `app/error.tsx` y `app/global-error.tsx` en español reportan con `captureException` y ofrecen «Reintentar». Sin `NEXT_PUBLIC_SENTRY_DSN` no se inicializa y no hay Session Replay, y el mismo scrubber borra body, cookies, cabeceras de auth y tokens antes de enviar.

### Cambiado

- El CI corre `lint`, `format:check`, `tsc`, tests y `next build` con variables públicas dummy.
- Las listas de cuentas, tarjetas, instituciones, préstamos, metas de ahorro y cobros se leen como lookups (`limit=100` y se toma `items`) porque el back las paginó por cursor.
- La desactivación del token push usa `DELETE /notifications/push-tokens/:token`.
- `GET /finance/analytics/bank-charges` pasa a `GET /finance/bank-charges`.
- `next.config` sube source maps solo si existe `SENTRY_AUTH_TOKEN`; sin token el build no falla y conserva el agregado para la extensión de dev.
- `.env.example` documenta las variables de Sentry.

## [0.37.1] - 2026-10-15

### Corregido

- El hero de Inicio (Gasto, Ingreso y Transferencia), la fila de una notificación, la card de cada App en Ajustes y el botón del agente muestran pending al abrir otra vista; antes el toque quedaba mudo.

## [0.37.0] - 2026-10-15

### Agregado

- Si el último sync de un banco falla, Sincronización muestra una alerta con el error del back, además del historial de «Últimos syncs».

### Cambiado

- Saneamiento del registro de revisión (pendiente 17): todos los `<Link>` que abren otra vista muestran el pending con `LinkPendingOverlay`; las cards y filas conservan `href`.
- `NEXT_PUBLIC_APP_URL` queda documentada en `.env.example`.
- Los hallazgos de documentación vieja de React Native, Expo y Metro se cierran; los que aún no tienen código pasan a GitHub Issues (label `roadmap`).

## [0.36.6] - 2026-10-15

### Cambiado

- La papelera de Finanzas pinta con `BrandLogo` también los registros eliminados de institución y cuenta, con el `logoUrl` que resuelve el back.

## [0.36.5] - 2026-10-15

### Cambiado

- De cara al usuario, cada área de Personal OS se llama **App**; el código sigue diciendo módulo. Ajustes, landing, ayudas, avisos y notificaciones usan el término nuevo, con el glosario [docs/glosario.md](./docs/glosario.md) y la regla `.cursor/rules/app-terminology.mdc`.
- Los formularios de ajustes de Finanzas, Agenda, Salud y Proyectos guardan con la barra fija al pie (`FormScreen`) y el botón conserva el texto mientras envía.
- La papelera de Finanzas muestra la marca de la institución y de sus cuentas con `BrandLogo`.

## [0.36.4] - 2026-10-15

### Corregido

- El nombre «Efectivo <moneda>» solo se sugiere al crear una cuenta de efectivo de una moneda que aún no tiene cuenta; para un fondo en una moneda existente el nombre queda libre.

## [0.36.3] - 2026-10-15

### Cambiado

- Limpieza interna sin cambios de comportamiento: formato de Prettier e imports en pantallas y documentos.
- En desarrollo, seleccionar un elemento en el navegador envía su ubicación en el código fuente al chat de pi.

## [0.36.2] - 2026-10-15

### Cambiado

- La fila del pendiente 16 registra la revisión del back v0.33.2: el comando que asegura Efectivo ya no devuelve el id y la lectura queda en la consulta.

## [0.36.1] - 2026-10-15

### Cambiado

- La fila del pendiente 16 registra la revisión del back (v0.33.1): el índice único de la institución Efectivo vive solo en SQL para no depender de la vista previa `partialIndexes`.

## [0.36.0] - 2026-10-15

### Agregado

- Productos: Efectivo se muestra como una institución de sistema con icono de efectivo y el total convertido a la moneda de preferencia. El anillo usa ese total y marca «Balance incompleto» cuando falta una tasa.
- Detalle de Efectivo: desglose por moneda y cuenta, secciones ocultas de tarjetas, préstamos, edición, borrado y sincronización por correo, y un «Agregar cuenta» discreto con el tipo fijo en efectivo.
- Los selectores de institución de tarjetas y préstamos ya no ofrecen Efectivo. Al elegir una moneda sin cuenta de efectivo se sugiere «Efectivo <moneda>».

## [0.35.4] - 2026-10-22

### Cambiado

- El estado de error del resumen de conciliación se arma una sola vez: el bloque no se repite entre la primera carga fallida y el reintento posterior.

## [0.35.3] - 2026-10-22

### Corregido

- Conciliación: el estado del mes muestra el error con reintento cuando la primera carga falla, en vez de quedarse en blanco.
- El pie de las listas con scroll infinito lleva icono y un indicador de carga mientras llega la tanda.
- El vacío del historial de conversaciones usa `Empty`, no un párrafo suelto.

### Cambiado

- El tamaño de tanda del historial de conversaciones usa la constante `AI_SESSIONS_PAGE_SIZE`.
- El botón "Crear préstamo" del FAB de Planificación y las filas "Landing page" y "Vaciar datos" de Ajustes se bloquean mientras la vista de destino carga.
- Spec de `expenseTrend` con un cambio que redondea a cero.

## [0.35.2] - 2026-10-22

### Corregido

- Auditoría de reglas de UI (`REV-WEB-025`): bloques con título y grupos de filas con `SummarySection`/`SettingsSection` en vez de `Card` o un `div` con borde a mano; icono líder en los campos y botones que faltaban; `Empty` en los vacíos y estado de error con reintento donde había un párrafo suelto; `Skeleton` donde la forma ya se conoce; pending al navegar con `Link`/`usePendingNavigation`; placeholders que repetían la etiqueta.
- El detalle de movimiento pide confirmación (`AlertDialog`) antes de unir duplicados o quitar un vínculo de planificación.
- El historial de conversaciones carga la siguiente tanda al llegar al final.
- El porcentaje de tendencia de gastos se formatea con `Intl.NumberFormat` en vez de `toFixed` con el símbolo a mano.

## [0.35.1] - 2026-10-22

### Corregido

- Productos: el anillo de Efectivo queda sin medir ("Balance incompleto") cuando las cuentas de efectivo no comparten la moneda base, en vez de sumar monedas distintas (ADR-002).

## [0.35.0] - 2026-10-22 - Decimales exactos

### Agregado

- Dependencia `decimal.js-light` y utilidad `shared/lib/decimal.ts` (`toDecimal`, `sumDecimals`, `roundDecimal` con `ROUND_HALF_EVEN`, `decimalPercent`, `decimalAmount`).

### Cambiado

- Los totales y gráficos de dashboards, Suscripciones y el anillo suman los montos con esa utilidad, en vez de aritmética de `Number`, para no perder centavos con monedas fraccionarias.

## [0.34.1] - 2026-10-22

### Cambiado

- La nota del próximo corte con la cuenta regresiva se arma en `nextCycleNote`; el detalle de tarjeta solo la pinta.
- Spec de `nextCycleNote` (corte más cuenta regresiva, y casos parciales).

## [0.34.0] - 2026-10-22 - Tarjetas prácticas

### Agregado

- Detalle de tarjeta: barra de uso y crédito disponible del back (`availableCredit`), más el próximo corte y una cuenta regresiva a la fecha límite de pago (`card-credit.ts`).
- Productos: el crédito disponible de la tarjeta usa el valor del back, que ya descuenta los movimientos pendientes.

### Cambiado

- La proyección del ciclo de la tarjeta sale del back (`nextStatementDate`/`nextPaymentDueDate`) en vez de calcularse en la web; se retira `card-statement-cycle.ts`.
- Specs: días de corte y pago (1-31) en el formulario y cuenta regresiva del detalle.

## [0.33.3] - 2026-10-21

### Cambiado

- En el detalle de suscripción, el cambio de tab se resuelve en una función con nombre (`selectDetailTab`) que arma la URL, en vez de dentro del JSX.

## [0.33.2] - 2026-10-21

### Corregido

- El detalle de suscripción respeta el tab que pide el enlace (`?tab=`): «Revisar» en el sheet de Alertas entra en Precio o en Pagos, no en Resumen. El tab elegido vive en la URL y sobrevive a recargar.
- Las cards de suscripciones pausadas o canceladas ya no llevan el borde ámbar ni la etiqueta de la ventana de aviso: solo muestran su fecha, porque no cobran.
- El calendario muestra un error reintentable si falla el resumen del gasto mensual, en vez del centro del anillo en cero.

### Cambiado

- Se quita el descarte individual de alertas de la web (hook y endpoint de cliente) y el agrupador de cobros por día, sin uso desde la v3.
- El sheet de Alertas describe también los avisos de renovación.
- Specs: tab del detalle desde la URL, card de una suscripción que no cobra, y ciclos trimestral y semestral.

## [0.33.1] - 2026-10-21

### Cambiado

- La lista de suscripciones vive en su propio bloque (`components/subscriptions-list.tsx`) y el sheet de filtros carga sus propios datos: el cuerpo de la pantalla queda como orquestacion y el conteo de «Ver N resultados» sale de la misma consulta cacheada.
- El titulo del mes del calendario falla con un error explicito si el mes no existe, en vez de mostrar solo el año.

## [0.33.0] - 2026-10-21 - Suscripciones v3

### Agregado

- Vista de Suscripciones rehecha según los mockups v3: hero suelto con el gasto mensual y 4 atajos (Próximos, Alertas, Detectados y Calendario) con punto o conteo.
- Sheets de Próximos cobros, Alertas y Detectados del correo; Próximos, Alertas y Detectados ya no se expanden dentro de la vista.
- Filtros en bottom sheet con el picker real de cuenta o tarjeta y el de categoría múltiple, segmentados de estado y frecuencia, y «Ordenar por» (próximo cobro, monto, nombre). El icono de filtros muestra cuántos hay activos y cada filtro deja un chip descartable.
- Ruta `/finance/subscriptions/calendar`: rejilla del mes con los cobros de cada día, resto del mes por delante y distribución del gasto por categoría como resumen.
- Detalle con tabs Resumen / Pagos / Precio, como el detalle de tarjeta: el tab Precio trae el gráfico del monto en el tiempo y la lista de cambios, y la franja del hero muestra el ciclo actual y la fecha de alta.
- Cards con el anillo de progreso del ciclo alrededor del logo, borde ámbar y etiqueta «Hoy» / «Mañana» / «en N días» dentro de la ventana de aviso, fecha corta fuera de ella, y marca cuando el último cobro no cuadró con el monto esperado.
- Ajuste «Aviso de próximos cobros» en `/settings/finance` → Suscripciones: 3, 5, 7, 10 días o personalizado (1–30), 5 por defecto.
- Botón flotante para crear una suscripción.

### Cambiado

- El hero deja de vivir dentro de `SummarySection`; salen de la vista principal el anillo de distribución, la franja de próximos y las alertas en línea.
- El estado de los filtros vive en la URL, así que sobrevive a recargar y el botón Atrás lo respeta.
- Los días de aviso por suscripción salen del formulario de alta y edición: manda el ajuste global.

### Corregido

- El conteo de filtros activos y los chips no se pierden al abrir un sheet: los parámetros de la hoja sobreviven al cambio de filtros.

## [0.32.1] - 2026-10-15

### Agregado

- Correccion de fechas y descripciones en el CHANGELOG.md

## [0.32.0] - 2026-10-15 - Movimientos

### Agregado

- Vista «Cargos bancarios» en `/finance/bank-charges`: total del año, barras por mes y desglose por tipo y por banco. Se abre desde un atajo en Productos.

### Cambiado

- Comercios sale del menú lateral y se abre como vista secundaria desde el atajo de Productos.
- Productos deja de mostrar el atajo a Suscripciones.
- En Movimientos, cada movimiento es una tarjeta con el fondo de su categoría. Las patas de una misma transferencia siguen juntas.
- Al entrar al timeline de movimientos, la lista baja al día de hoy.
- El encabezado del día pasa a «Miércoles 14 Oct.».
- El icono de estado queda junto al monto. «¿Duplicado?» y «Revertido» van debajo, a color pleno, y una reversa también muestra su icono.
- La búsqueda de movimientos usa esas mismas tarjetas, ocupa media pantalla, se une al campo con una línea y se cierra al tocar el fondo desenfocado.
- Ajustes centra el nombre y el correo, y muestra la marca Beta junto a la versión. La insignia Beta de la barra lateral usa el mismo estilo.

### Corregido

- Al desplazar los resultados de búsqueda, el timeline de atrás ya no se mueve.

## [0.31.2] - 2026-10-14

### Agregado

- Informe de auditoría de reglas de UI y convenciones en `docs/reference/auditoria-reglas-ui-convenciones.md`: 60 hallazgos con archivo y línea, y su registro `REV-WEB-025`.

## [0.31.1] - 2026-10-14

### Corregido

- El diálogo de confirmación de «Recalcular» se cierra cuando el check deja de listar la desviación; antes quedaba abierto tras corregir el saldo.

### Cambiado

- Specs de integridad que cubren el cierre del diálogo tras el recálculo, además de la selección de desviaciones y el armado del body.

## [0.31.0] - 2026-10-14 - Integridad de saldos

### Agregado

- Banner de «Saldo descuadrado» en el detalle de cuenta y de tarjeta de crédito, con saldo guardado, esperado, diferencia y botón «Recalcular» con confirmación.
- Lista de desviaciones abiertas en Productos, con el mismo recálculo, y sección «Integridad de saldos» con «Verificar ahora» en `/settings/finance`.
- Hooks `useFinanceIntegrity` y `useRecalculateBalance`; ajuste de notificación «Saldos descuadrados».
- Specs de la lógica del banner, del badge y del flujo de recálculo.

## [0.30.2] - 2026-10-14

### Corregido

- El filtro de moneda del anillo de suscripciones se aplica a la lista de tarjetas, y los segmentos «Sin categoría» y «Sin método» filtran esas suscripciones.
- El calendario de próximos cobros reutiliza el agrupado por día compartido.
- Planificación deja de mostrar el atajo a Suscripciones, que ya está en el tab bar.

## [0.30.1] - 2026-10-14

### Cambiado

- Las claves internas de agrupación del anillo de suscripciones usan constantes con nombre. Sin cambio de comportamiento.

## [0.30.0] - 2026-10-14

### Agregado

- Vista Suscripciones rediseñada: hero con costo mensual, equivalente anual, activas y tendencia contra el mes anterior; anillo por categoría, tarjeta-cuenta o moneda que filtra las tarjetas; próximos cobros a 30 días y calendario mensual; alertas descartables; tarjetas con barra del ciclo; bandeja de detectados; y pie de canceladas con el ahorro anual.
- Hooks `useSubscriptionsBreakdown`, `useSubscriptionsUpcoming`, `useSubscriptionAlerts` y descarte de alertas.
- Selector de categoría en el formulario de suscripción.

### Cambiado

- La pestaña Recurrentes desaparece: confirmar un detectado crea la suscripción y actualiza el contador, y confirmados y descartados pasan a una bandeja aparte.

## [0.29.1] - 2026-10-14

### Corregido

- La tarjeta «Cargos bancarios» incluye el desglose por banco, además del gráfico mensual y el desglose por tipo.
- Las tarjetas de débito dejan de ofrecer «Conciliar» y «Conciliaciones»: su saldo se cierra desde la cuenta enlazada.

### Cambiado

- Specs del rango anual de cargos y de la magnitud de un monto.

## [0.29.0] - 2026-10-14 - Conciliación

### Agregado

- Sheet «Conciliar» en el detalle de cuenta y de tarjeta: saldo real, fecha de corte, diferencia en vivo y reparto en líneas por tipo con la sugerencia precargada.
- Sección «Conciliaciones» con el historial del producto, borrado del último cierre y Deshacer.
- Indicador del mes en Productos (productos conciliados y pendientes) y tarjeta «Cargos bancarios» en Planificación con el desglose mensual, por banco y por tipo.
- Tipos, hooks, endpoints y validación de la suma de los ajustes.

## [0.28.2] - 2026-10-14

### Corregido

- Editar una suscripción ya puede vaciar los campos opcionales (fin de la prueba, enlace de gestión y notas): el formulario envía `null` y el servidor deja de tomar la omisión como «sin cambios».

### Cambiado

- Specs del payload de suscripción que cubren el vaciado de los campos opcionales.

## [0.28.1] - 2026-10-14

### Cambiado

- El formulario de suscripción usa `undefined` como «sin borrador» y deja de mezclar `null` y `undefined` para el mismo caso. Sin cambio de comportamiento.

## [0.28.0] - 2026-10-14 - Suscripciones

### Agregado

- Vista `/finance/subscriptions` como principal del tab bar, entre Planificación y Productos: resumen de costo mensual y anual en la moneda base, recurrentes detectados, filtros por estado y moneda, búsqueda y lista con estado.
- Detalle de suscripción con costo mensual y anual, próximo cobro, historial de pagos vinculados a movimientos y acciones de pausar, reanudar, cancelar y registrar pago manual.
- Formulario de suscripción con buscador de marca, monto, ciclo e intervalo, ancla del primer cobro, prueba, tarjeta o cuenta, recordatorio, enlace de gestión y notas.
- Sección «Suscripciones» en los ajustes de Finanzas con días de recordatorio y agrupación; avisos de renovación y subidas de precio en las alertas del módulo.
- Specs del etiquetado de ciclo y estado, del formulario de suscripción y del registro de módulos.

### Cambiado

- `/settings/subscriptions` redirige a `/settings/finance#suscripciones`; el módulo Suscripciones sale del registro, el nav, los ajustes y el selector de contexto del chat.
- Los docs de Finanzas, Ajustes y IA reflejan que Suscripciones vive dentro de Finanzas.

## [0.27.2] - 2026-10-14

### Corregido

- El globo de la dona del bloque de chat `chart` formatea el monto con la moneda del bloque, igual que las barras y la línea.
- La tarjeta de un recurrente confirmado muestra el costo anual además del mensual.
- El total mensual de recurrentes confirmados solo aparece cuando la lista está completa, para no mostrar una suma parcial.

### Cambiado

- Los datos del bloque de chat `chart` viven en un helper puro cubierto con specs (serie, colores y título).
- `contracts/consumed-api.md` documenta las superficies `merchants` y `recurring`; `dominio.md` y `status.md` dejan de decir que el gráfico no tiene componente.

## [0.27.1] - 2026-10-14

### Corregido

- Suscripciones vuelve a quedar fuera del tab bar principal, con atajo en Planificación. El 07 entrega comercios y la detección de recurrentes; el gestor completo de suscripciones (tablas propias, pagos y recordatorios) pasa al pendiente 08 y no se implementa ahora.

### Cambiado

- La spec 07 se limita a comercios y recurrentes; el gestor de suscripciones se documenta en `docs/modules/finance/pendientes/08-suscripciones.md`.

## [0.27.0] - 2026-10-14 - Comercios y suscripciones detectadas

### Agregado

- Comercios: cada movimiento se asocia a un comercio canónico ("UBER *TRIP 1234" y "Uber Eats" caen en Uber). Pantalla `/finance/merchants` con el gasto del mes y detalle con sus movimientos, logo, renombrar y unir comercios, y categoría por defecto.
- Suscripciones: pantalla `/finance/subscriptions` (en el tab bar principal, entre Planificación y Productos) con los cobros recurrentes detectados por confirmar o descartar, los confirmados con próximo cobro, monto promedio y costo mensual y anual, y alta manual.
- El formulario de movimiento autocompleta el comercio y sugiere su categoría; la fila y el detalle muestran el comercio con su logo.
- Ajuste "Cobros recurrentes" en la configuración de Finanzas; las alertas de subida de precio, cobro no llegado y próximo cobro respetan ese interruptor.
- Atajo a Comercios en Productos; atajo a Suscripciones en Planificación.

### Cambiado

- `FINANCE_APP_NAV` incluye Comercios (fuera del tab bar) y Suscripciones (dentro, entre Planificación y Productos).

## [0.26.3] - 2026-10-14

### Cambiado

- Las claves de la query que precarga el flujo guiado viven en una constante, y el tipo del movimiento se resuelve en un helper con guard clause. Sin cambios de comportamiento.

## [0.26.2] - 2026-10-14

### Corregido

- El flujo guiado que abre "Registrar rápido" cuando falta algo llega precargado con el monto, la categoría, la fecha y el comercio que ya se conocían.

### Cambiado

- El armado y la lectura de los datos precargados viven en un helper con spec. Sin cambios de comportamiento.

## [0.26.1] - 2026-10-14

### Corregido

- El chat conserva las respuestas del agente que son solo un bloque (una tarjeta sin texto) al recargar la sesión.

### Cambiado

- El spec de `mergeSessionMessages` cubre los mensajes con bloques sin texto, el mensaje interno de tools y la preferencia por los bloques guardados. Sin cambios de comportamiento.

## [0.26.0] - 2026-10-14

### Agregado

- El chat muestra bloques nativos de Finanzas: un movimiento, una lista corta, el progreso de un presupuesto, el resumen de un préstamo y gráficos de gasto (barras, dona y línea). Cada tarjeta abre el detalle con `Link`; los tipos de bloque desconocidos se ignoran sin romper el chat.
- Barra "Registrar rápido" en Movimientos y en el Resumen. Interpreta una frase ("café 250 popular"), muestra una vista previa editable (tipo, monto, categoría, cuenta o tarjeta, fecha y comercio) y solo guarda al confirmar; si falta algo, abre el formulario guiado con lo que ya se sabe.
- Tarjeta de resumen semanal en el Resumen con gasto de la semana frente al promedio, top de categorías, presupuestos en riesgo, próximas cuotas, vencimientos de tarjeta y correos por revisar.
- Ajuste del día de envío del resumen semanal y de su aviso en la configuración de Finanzas (`notifications.weeklySummary` encendido por defecto).

## [0.25.1] - 2026-10-14

### Corregido

- Cerrar la hoja de cuota de préstamo o de corte de tarjeta ya no borra el contexto del chat: el botón del agente vuelve a abrir con la entidad de la pantalla de abajo.

### Cambiado

- El registro de contextos del chat guarda una entrada por consumidor montado y muestra la más nueva. Sin cambios de comportamiento aparte del arreglo anterior.

## [0.25.0] - 2026-10-14

### Agregado

- El agente sabe desde qué pantalla o entidad se abrió. Los detalles de Finanzas registran su entidad (`useRegisterChatContext`), el botón de la cabecera abre el chat con el contexto en la URL y el chat muestra un chip "Contexto: …" que se puede quitar. Cubre movimiento y transferencia, cuenta, tarjeta, institución, préstamo, cuota, cobro, meta de ahorro, presupuesto y corte de tarjeta.

## [0.24.3] - 2026-10-14

### Cambiado

- El spec del hook de listas infinitas tipa las filas de cada página. Sin cambios de comportamiento.

## [0.24.2] - 2026-10-14

### Cambiado

- El spec del hook de listas infinitas cubre el cursor que gana sobre los params, el recorrido de varias páginas y la página vacía. Sin cambios de comportamiento.

## [0.24.1] - 2026-10-14

### Cambiado

- El armado de la ruta paginada usa un objeto de opciones. Sin cambios de comportamiento.

## [0.24.0] - 2026-10-14

### Agregado

- Las listas que crecen cargan solas al hacer scroll, con un botón "Cargar más" de respaldo: cuotas de préstamo, cobros de un cobro, aportes de una meta, correos pendientes y procesados, movimientos de un presupuesto, cortes de tarjeta, eliminados de la papelera, presupuestos e historial de instrumento. Comparten el hook `useInfiniteFinanceList` y el componente `InfiniteListSentinel`.

### Cambiado

- El plan de amortización usa la proyección completa de `GET /finance/loans/:id/schedule` en vez de la lista paginada de cuotas.
- La papelera deja de mostrar un contador de eliminados: con cursor no hay total.

## [0.23.1] - 2026-10-14

### Corregido

- Al conectar Gmail, el resultado de "Sincronizar ahora" se muestra también después de guardar y pasar al resumen.
- Apagar la sincronización automática en el paso de onboarding ya no la vuelve a encender al guardar.

## [0.23.0] - 2026-10-14

### Agregado

- Al conectar Gmail, el resultado del OAuth ofrece un paso para activar la sincronización automática: horario (cada 15 min, cada hora, cada 6 h u horas fijas), modo de importación y "Sincronizar ahora". Si la sincronización automática ya estaba encendida, muestra el resumen con "Cambiar".

## [0.22.1] - 2026-10-14

### Corregido

- Al aplicar un estado de cuenta se refrescan los saldos, movimientos y cortes afectados.
- Una clave de PDF incorrecta muestra un aviso en vez de dejar el diálogo sin respuesta.

## [0.22.0] - 2026-10-14

### Agregado

- "Importar estado de cuenta" en el detalle de la tarjeta y de la cuenta bancaria: se sube el PDF (con clave si la tiene) y se abre la conciliación.
- Pantalla `/finance/statement-imports/[importId]`: cabecera del corte (periodo, saldos, mínimo y fecha límite), grupos "Coinciden", "Faltan en la app" y "Sobran en la app", diferencia de saldo con ajuste opcional y CTA "Aplicar".

## [0.21.2] - 2026-10-13

### Corregido

- Una reversa parcial junto a una reversa total del mismo movimiento ya no marca la fila completa como "Reversa parcial".

## [0.21.1] - 2026-10-13

### Corregido

- Agrupar una reversa con su original ya no pierde filas: un movimiento enlazado a sí mismo y un original con varias reversas conservan todas sus filas.
- Las patas desplegadas de una reversa muestran la fecha completa (día y hora), no solo la hora.

## [0.21.0] - 2026-10-13

### Agregado

- La lista de Movimientos muestra una sola fila por reversa, en la fecha del movimiento original y con la insignia "Revertido". Al tocarla se despliegan las dos patas (original y reversa) con su fecha y origen.
- Una reversa cuyo movimiento original aún no está cargado se muestra sola, con la insignia "Revertido" y el enlace "Ver original".

### Cambiado

- Una reversa parcial (monto distinto al original) no se agrupa: deja dos filas con la insignia "Reversa parcial".

## [0.20.1] - 2026-10-13

### Cambiado

- Todas las elecciones de categoría usan el mismo selector: movimientos, presupuestos y la categoría padre del catálogo. El modo de varias categorías recibe y devuelve la lista de ids, y alternar o limpiar vive en la hoja, no en cada formulario.
- El selector de varias categorías permite quitar una con la X, muestra una fila "Añadir categoría" cuando ya hay elegidas y se ve deshabilitado si no hay categorías.
- La categoría padre se elige con el mismo selector, con búsqueda y sin poder elegir la propia categoría.

### Corregido

- El formulario de tarjeta vuelve a agrupar red y color en la sección de detalles opcionales.
- El módulo Keep Awake ya no aparece en Ajustes > Módulos: no tiene configuración propia.

## [0.20.0] - 2026-10-13 - Reinicio de versionado beta

### Cambiado

- Nuevo esquema de versiones: el proyecto está en **beta** y usa `0.MINOR.PATCH` hasta `1.0.0`. Política completa en [docs/versionado.md](./docs/versionado.md).
- Las versiones `1.x` anteriores equivalen al historial `0.x` y sus tags se borraron. `0.20.0` continúa el orden de lo publicado hasta `1.19.x`.
- Marca "beta" en el README y una insignia "Beta" junto al nombre en la barra lateral.

> **Nota:** las entradas de abajo se publicaron como versiones `1.x` antes del reinicio de numeración. Se conservan como registro histórico; sus tags ya no existen.

## [1.19.0] - 2026-10-13

### Agregado

- Selector de varias categorías en el presupuesto: las elegidas se muestran como tarjetas y se abre la hoja de categorías en modo múltiple, con una marca en cada selección.
- Botón "Crear presupuesto" en la lista de presupuestos.
- El resumen del mes en el inicio muestra el mes y el año en una insignia, con el color del módulo de Finanzas.

### Cambiado

- Las pestañas de Planificación tienen color propio y nuevo orden: Ahorros, Presupuestos, Cobros y Préstamos.
- La lista de movimientos separa cada semana en su propia sección, con un encabezado más limpio y el buscador ajustado.
- Los detalles opcionales de préstamos, cobros y metas de ahorro se agrupan en una sección de resumen.
- El botón principal del login muestra una flecha que se reemplaza por el indicador de carga, y el campo de correo ya no trae texto de ejemplo.

## [1.18.1] - 2026-10-13

### Corregido

- Los sheets con acciones ya no avisan de una `key` faltante en el pie: cada acción lleva su propia clave.

## [1.18.0] - 2026-10-13

### Agregado

- Configuración de Finanzas en `/settings/finance`: ingreso fijo (monto, frecuencia, días de pago y cuenta), cuenta por defecto para gastos y transferencias, entrada de monto (teclado o calculadora), día de inicio del mes financiero, días de aviso antes del vencimiento de la tarjeta y modo de correo (directo o pendiente).

### Cambiado

- Los formularios de gasto y transferencia proponen la cuenta por defecto configurada.

## [1.17.0] - 2026-10-13

### Agregado

- Flujo guiado al crear un movimiento (categoría, monto y cuenta) y una transferencia (origen, destino y monto); el monto abre con el modo teclado o calculadora guardado en `module_config.finance.amountEntry`.
- Plan de amortización del préstamo en el detalle, con capital, interés y saldo restante por cuota.
- Registro manual del corte de tarjeta desde la pestaña de estados de cuenta (mínimo, balance y vencimiento con `PATCH`).
- Vínculo de un movimiento a una cuota, un cobro o una meta desde el detalle, con quitar vínculo y su reversa.

### Cambiado

- La etiqueta del estado `REVERSED` pasa a "Revertido" y el detalle enlaza al movimiento original cuando existe.

## [1.16.0] - 2026-10-12

### Agregado

- Formulario de presupuesto multicategoría: chips de varias categorías, "incluir subcategorías", rollover y recurrencia.
- El detalle del presupuesto lee `GET /budgets/:id/transactions` en vez de filtrar por una sola categoría.
- La comisión de una transferencia se muestra y suma en los totales del mes.
- "Desde otra cuenta" al apartar en una meta crea la transferencia y la enlaza con `fromTransferGroupId`.
- Hoja de detalle del corte y selector de moneda al pagar la tarjeta.
- Detalle de cuota del préstamo y campos de seguro y tipo de tasa en el formulario.
- Badge "¿Duplicado?" en la fila y filtro de posibles duplicados.
- Al crear una transferencia hacia la cuenta de una meta, el aviso ofrece contarla como aporte.

### Cambiado

- La lista de cortes lee la página de `GET /cards/:id/statements` (`items`).

## [1.15.0] - 2026-10-12

### Agregado

- Badge "¿Duplicado?" en el detalle del movimiento, con "Unir" y "No es duplicado".

## [1.14.0] - 2026-10-12

### Cambiado

- El presupuesto se envía con `categoryIds` (el formulario actual manda una categoría) y acepta `includeChildren` y `rollover`.

## [1.13.0] - 2026-10-12

### Agregado

- Si el cobro supera lo pendiente, la hoja muestra las 3 opciones (ingreso extra, saldo a favor o a otro cobro) y las envía como `excessHandling`.
- Acción "Castigar deuda" en el detalle del cobro y el estado `WRITTEN_OFF`.
- Se mapean los códigos `RECEIVABLE_EXCESS_UNRESOLVED` y `RECEIVABLE_NOT_FOUND`.

## [1.12.0] - 2026-10-12

### Agregado

- La cuenta muestra "Libre" y "Apartado" en su detalle.
- La meta pide cuenta y modo al crearla; los apartados usan `/allocations`.
- Se mapean los códigos `GOAL_ACCOUNT_REQUIRED`, `EARMARK_EXCEEDS_BALANCE` y `GOAL_NOT_FOUND`.

## [1.11.0] - 2026-10-12

### Agregado

- La lista de cuotas muestra capital e interés de cada una y su estado (`Pendiente`, `Parcial`, `Pagada`, `Vencida`).
- "Abonar a capital" en el detalle del préstamo, con monto, modo (reducir plazo o cuota), vista previa del interés restante y aviso de penalidad.
- Se mapean los códigos `PAYMENT_EXCEEDS_INSTALLMENT`, `LOAN_HAS_OVERDUE` y `LOAN_NOT_FOUND`.

## [1.10.0] - 2026-10-12

### Agregado

- "Pagar tarjeta" en el detalle de una tarjeta de crédito, con origen, monto y atajos de pago mínimo y balance al corte.
- La lista de cortes muestra el mínimo, lo pagado y los estados nuevos (`En curso`, `Cerrado`, `Mínimo pagado`, `Vencida`).
- Se mapean los códigos `CARD_NOT_FOUND`, `CARD_NOT_CREDIT` y `CARD_CURRENCY_MISSING`.

## [1.9.0] - 2026-10-12

### Cambiado

- Restaurar muestra los códigos nuevos (`ALREADY_RESTORED`, `RESTORE_CONFLICT`, `PARTIAL_OPERATION`) con su mensaje en español.
- "Eliminados recientes" avisa cuando un registro tiene muchos datos y restaurarlo puede tardar.

## [1.8.0] - 2026-10-12

### Cambiado

- Movimientos lee las transferencias como una operación agrupada (`groupOperations`), con todas sus patas.
- Se mapean los códigos nuevos del back: `TRANSFER_LOCKED`, `SAME_ACCOUNT`, `ACCOUNT_NOT_FOUND` y `TRANSFER_TARGET_NOT_ACCOUNT`.

## [1.7.0] - 2026-10-12

### Agregado

- Comisión opcional y carril (ACH, LBTR, mismo banco) al crear o editar una transferencia.
- El destino de una transferencia es solo una cuenta; el pago de tarjeta sale a su propia acción.
- "Marcar como pendiente" en una transferencia completada, para editarla.

## [1.6.0] - 2026-10-12

### Agregado

- Editar un movimiento completado sin tocar el monto: solo categoría, comercio, descripción y notas. La opción "Marcar como pendiente" lo desbloquea para editar todo.
- Historial de cuenta y tarjeta, con ajustes de saldo y cambios de límite, en una hoja desde el menú de opciones.

### Cambiado

- Los movimientos revertidos, cancelados o rechazados se ven atenuados, con el monto tachado, y no suman en los totales del día ni del mes.

## [1.5.0] - 2026-10-12

### Agregado

- Papelera de reciclaje (`/finance/recycle-bin`), con dos pestañas (archivados y eliminados) y restaurar por registro. Se entra desde la fila "Papelera de reciclaje" de los atajos de Productos.
- Archivar pide confirmación y el aviso ofrece "Deshacer" para desarchivar, en instituciones, cuentas, tarjetas y préstamos.

### Corregido

- Los atajos del menú de opciones (⋮) de un detalle ya abren su formulario. Cerrar el menú hacía un retroceso de historial que cancelaba la apertura de la cuenta, la tarjeta, el préstamo o la vista de edición en el mismo toque.
- Las tarjetas y filas que abren otra vista muestran su loader al tocarlas: presupuestos, metas, préstamos, cobros, cuentas, tarjetas y movimientos.

## [1.4.2] - 2026-10-12

### Corregido

- El asistente de préstamo contaba un mes de más cuando el día del vencimiento todavía no había llegado, y mostraba una cuota pagada de más con el saldo correspondiente.

## [1.4.1] - 2026-10-12

### Cambiado

- La versión que muestra Ajustes sale de `package.json` a través de `next.config.mjs`. Ya no hay que mantener `NEXT_PUBLIC_APP_VERSION` en el `.env`.
- La documentación pasa prettier: el script de formato cubre `md` y existe `format:check`.

## [1.4.0] - 2026-10-12

### Agregado

- Deshacer después de eliminar: cada borrado guarda un snapshot en el API y el toast permite reponerlo desde las 9 pantallas de detalle.
- Prefill del asistente de préstamo desde un enlace del chat con `amount`, `periods`, `ratePercent` o `installment`, `lenderName`, `freq` y `who`.
- El chat pinta enlaces markdown; una ruta interna se abre con `Link`.
- Confirmación con diálogo al cerrar un formulario con cambios sin guardar, en 12 sheets.
- La diferencia en vivo al ajustar el saldo de una cuenta o de una tarjeta.

### Cambiado

- La etiqueta de la cuenta en un movimiento sigue al tipo: "Desde" en un gasto, "Destino" en un ingreso.
- La rueda de fecha objetivo de una meta ya no ofrece días pasados.
- Las reglas de `.cursor/rules` y la documentación del módulo finance apuntan a las rutas reales por capability.
- Las auditorías de formularios viven en `docs/reference/auditorias/` con un resumen de lo aplicado y lo pendiente.

### Corregido

- La herramienta de IA de aporte a meta no enviaba la cuenta, lo que rompía el typecheck del paquete.
