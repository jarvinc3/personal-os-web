import type { ReleaseNotesEntry } from "./release-notes-entry"

export const RELEASE_NOTES_LATEST: readonly ReleaseNotesEntry[] = [
  {
    version: "0.136.0",
    highlights: [
      "El alta de instituciones usa el catálogo completo de bancos, cooperativas, fondos y billeteras, con Alcanza entre los fondos; al elegir una marca se respeta su tipo.",
      "Crear una cuenta sigue al tipo de institución: los fondos y casas de bolsa abren una cuenta de inversión con la referencia opcional, las billeteras digitales dejan el número opcional y los bancos siguen pidiendo número en corriente y ahorros.",
      "En una meta de ahorro puedes crear la institución y la cuenta que necesitas sin salir de la hoja.",
    ],
  },
  {
    version: "0.135.20",
    highlights: [
      "Al crear una transferencia hacia una cuenta con metas de ahorro, el aviso ahora te dice el nombre de la meta si hay una sola y, si hay varias, te deja elegir en cuál contar el aporte.",
    ],
  },
  {
    version: "0.135.19",
    highlights: [
      "Las secciones plegables del menú lateral, como Finanzas, y los demás paneles que se abren y cierran ahora se despliegan y se pliegan con una animación suave, con la flecha girando al mismo ritmo. Si tu dispositivo pide reducir el movimiento, el cambio se hace de inmediato.",
    ],
  },
  {
    version: "0.135.18",
    highlights: [
      "Al eliminar una meta de ahorro, la confirmación ahora avisa que puedes deshacerlo después, en línea con el aviso de Deshacer que aparece al borrarla.",
    ],
  },
  {
    version: "0.135.17",
    highlights: [
      "En Movimientos, al entrar en modo selección desaparece la franja de la cabecera con la cuenta y Salir: el título del header pasa a mostrar el icono y la cuenta, y la cápsula del tab bar queda solo con los botones de acción.",
      "En Planificación → Cobros el header muestra el icono, la cuenta y el pendiente total, y el tab bar concentra Compartir, Todos de … y la X para salir. En la cola de Revisión de Inteligencia el título también muestra el icono y la cuenta mientras seleccionas correos.",
    ],
  },
  {
    version: "0.135.16",
    highlights: [
      "En Movimientos, al seleccionar varios movimientos la cuenta y su icono quedan centrados arriba, y las acciones ocupan botones más grandes, del mismo tamaño que la X para salir, con más espacio entre ellos y desde el borde.",
    ],
  },
  {
    version: "0.135.15",
    highlights: [
      "En Movimientos, al seleccionar varios movimientos la barra muestra arriba la cuenta con su icono y debajo las acciones con su color: Confirmar en verde, Pendiente en ámbar, Reversar en azul y Eliminar en rojo. El selector de fecha suma «Ir al mes» para saltar al mes sin elegir un día, y un botón flotante translúcido con blur, icono primario y chevron te devuelve al mes actual cuando estás en otro.",
      "Los programados de Movimientos se muestran solo en el mes en curso, desde hoy, y en el mes siguiente; los meses futuros más lejanos ya no repiten cuotas ni suscripciones.",
      "La búsqueda fija de los selectores llega hasta arriba y tapa el contenido que pasa por detrás. La marca de sistema o personal de las categorías queda solo en la vista de Categorías.",
      "Las hojas ajustan el espacio entre título y descripción. En el detalle de un movimiento o transferencia el título largo pasa a varias líneas en la card superior, y en móvil el toggle Completado, Recibido o Pagado queda debajo de la fecha y, al abrir la rueda, debajo de ella. El diálogo de búsqueda de movimientos deja margen a los lados y los filtros ya no tienen descripción.",
      "Las acciones principales de las hojas pasan al pie como botón primario: Entendido en Novedades, Marcar vistas en Alertas, Agregar en el día de Suscripciones, Registrar corte en Estado de cuenta, Pagar cuota en Cuota y Nuevo chat en Conversaciones. El menú de tres puntos queda solo para acciones secundarias o destructivas.",
    ],
  },
  {
    version: "0.135.14",
    highlights: [
      "En Movimientos, los resultados de la búsqueda se ven como las cards del timeline, con borde, redondeo y hover, y al cerrar la búsqueda se limpia el texto y se borran los resultados anteriores.",
      "En los filtros de Movimientos, el pie tiene Limpiar filtros y Aplicar filtros, y Categoría y Comercio u origen se eligen en su drawer con pestañas para gastos e ingresos y para comercios u orígenes. En los selectores, la búsqueda queda fija arriba y las cards de «Todas» se ven como las demás.",
      "En el móvil, las cabeceras de las hojas reparten la X a la izquierda y las acciones a la derecha sin mover el título, que queda centrado.",
      "El detalle de un movimiento o transferencia muestra el estado con su icono y color, la categoría como card y los campos de texto con borde y fondo, con las etiquetas fuera de la card. En Trazabilidad se ven el asunto, el remitente y la fecha del correo de origen, y el botón de vincular planificación es más grande y ocupa todo el ancho en móvil.",
      "El formulario de comercio u origen estrena una card de vista previa con su logo, permite subir un logo propio desde la creación, usa textos de «origen» cuando corresponde y elige la categoría en un drawer con pestañas. La vista Comercios suma un botón Nuevo comercio.",
    ],
  },
  {
    version: "0.135.13",
    highlights: [
      "Los logos del banco y de la red de la tarjeta ahora se ven apilados y ligeramente superpuestos en las tarjetas y los movimientos, con un borde que los separa para distinguir ambos.",
      "En el calendario de suscripciones, los dos logos de un día con dos cobros se ven con la misma pila.",
    ],
  },
  {
    version: "0.135.12",
    highlights: [
      "En Nueva transacción, Comercio u Origen se elige de una lista con búsqueda o se crea en el momento, y el movimiento muestra la card del comercio elegido.",
      "Los selectores de Nueva transacción y Nueva transferencia te dicen en qué paso estás y para qué, y al entrar en una institución conservan su nombre como subtítulo.",
      "Las categorías con subcategorías se abren y cierran con su chevrón, y en Nueva transferencia la comisión tiene una ayuda breve.",
    ],
  },
  {
    version: "0.135.11",
    highlights: [
      "En el detalle de un movimiento, la categoría se ve como su propia card (y «Sin categoría» si falta) debajo de Comercio u Origen; la fecha, la descripción, las notas y la tasa se leen en bloques con fondo y borde.",
      "La planificación queda al final del detalle como un solo botón para vincular o quitar el vínculo, sin etiqueta aparte.",
      "Trazabilidad ahora es una sección plegable que empieza cerrada y solo muestra el correo de origen con «Ver correo» o «No disponible»; la señal del correo ya no aparece.",
      "En una transferencia, la tarjeta superior dice «Monto recibido» y muestra el monto que llegó a la cuenta o tarjeta de destino; se eliminan la ruta y el monto recibido duplicado del cuerpo. En un pago de tarjeta la tarjeta superior sigue diciendo «Monto».",
    ],
  },
  {
    version: "0.135.10",
    highlights: [
      "En Movimientos, la lupa abre una paleta de búsqueda con resultados, carga, vacío y reintento; puedes moverte con el teclado y elegir un movimiento para abrir su detalle.",
      "En los filtros de Movimientos, Categoría, Comercio u origen y Cuenta o tarjeta se eligen en su propio drawer, sin selects largos en el formulario, y Tipo y Estado muestran su icono.",
      "El campo de búsqueda de Movimientos tiene una sola X para limpiar el texto.",
    ],
  },
  {
    version: "0.135.9",
    highlights: [
      "En Movimientos las tarjetas quedan más compactas y el icono queda más cerca del texto.",
      "Al deslizar una fila para marcarla pendiente, la acción dice «Pendiente» y ya no se corta.",
      "Al seleccionar movimientos, la marca circular ocupa el lugar del icono y las acciones (Confirmar, Pendiente, Reversar y Eliminar) pasan a la barra de pestañas, que también aparece en escritorio con una X para salir.",
      "Mientras seleccionas en Movimientos, las sugerencias del agente se apartan con una animación y vuelven al salir.",
    ],
  },
  {
    version: "0.135.8",
    highlights: [
      "En Nueva transacción, el flujo te guía por categoría, cuenta o tarjeta y monto, en ese orden; al elegir el destino el cursor queda listo en el monto o se abre la calculadora.",
      "En el campo Comercio u Origen ya puedes elegir uno existente desde una lista con búsqueda, además de seguir escribiendo uno nuevo.",
      "Puedes vincular un gasto o ingreso nuevo a una cuota de préstamo, una meta de ahorro o un cobro compatible; si el vínculo no se puede aplicar, el movimiento queda guardado y te avisamos.",
      "El selector de cuenta o tarjeta ahora dice «Seleccionar institución», tiene Atrás en el pie y en un ingreso solo muestra cuentas.",
      "Al crear una transferencia, después de elegir la cuenta de origen se abre directamente la de destino.",
    ],
  },
  {
    version: "0.135.7",
    highlights: [
      "El detalle de un movimiento ahora usa el color de su tipo en el encabezado y en la tarjeta principal: rojo en gastos, verde en ingresos, azul en transferencias y pagos de tarjeta y ámbar en reajustes. El tipo de movimiento aparece como texto en lugar de la categoría.",
      "La tarjeta o cuenta, la categoría, el comercio o el origen y la planificación quedan dentro de Movimiento junto con la fecha, la descripción y las notas; las secciones Detalles y Planificación se eliminan.",
      "Desde las opciones del movimiento puedes vincularlo a una cuota, cobro o meta o quitar el vínculo, y Trazabilidad muestra la señal del correo y el correo de origen con acceso para abrirlo.",
      "El detalle de una transferencia o de un pago de tarjeta usa la misma estructura y mantiene sus productos, la ruta, la tasa y el monto recibido.",
    ],
  },
  {
    version: "0.135.6",
    highlights: [
      "En Movimientos, la lupa de la cabecera abre una hoja para buscar por comercio o descripción y abrir el detalle del movimiento que elijas.",
      "En Movimientos puedes filtrar por tipo, estado, categoría, cuenta o tarjeta, comercio u origen y rango de monto; los filtros se aplican a todos los meses y a los totales, y el botón te dice cuántos hay activos. Con filtros activos no se mezclan los movimientos programados.",
      "El selector de mes queda a la izquierda sin flechas de cambio de mes, y a su derecha están los botones de búsqueda y filtros. Los gastos e ingresos sin categoría se tiñen de rojo o verde, y los programados se ven como el resto de movimientos sin repetir el día.",
    ],
  },
  {
    version: "0.135.5",
    highlights: [
      "Al iniciar sesión en otro dispositivo, entrar a una vista protegida ya no muestra un error 404: el login te recuerda la vista que pediste y te lleva de vuelta después de iniciar sesión.",
      "El botón de volver de la página 404 ahora te regresa a la pantalla anterior o a Inicio, en lugar de llevarte a la landing.",
    ],
  },
  {
    version: "0.135.4",
    highlights: [
      "En una tarjeta con saldos en varias monedas, abrir «Conciliar» desde un pendiente ya muestra la moneda que falta por conciliar y su saldo en la app, en lugar de la moneda principal.",
      "En la hoja de conciliación de una tarjeta con varias monedas puedes elegir otra moneda; al cambiarla se actualizan el saldo y el formulario para esa moneda.",
    ],
  },
  {
    version: "0.135.3",
    highlights: [
      "En Movimientos, un pago de tarjeta se muestra como «Pago de tarjeta» con la ruta de tu cuenta a tu tarjeta y las dos tarjetas de producto, en lugar de verse como una transferencia entre la misma cuenta.",
      "La acción Editar ya no aparece en un pago de tarjeta, porque todavía no tiene un formulario propio para editarlo.",
    ],
  },
  {
    version: "0.135.2",
    highlights: [
      "Sin cambios visibles: esta versión sincroniza el contrato del API con el servidor.",
    ],
  },
  {
    version: "0.135.1",
    highlights: [
      "En Imports en revisión, al reintentar la carga de más movimientos originales después de un error, la lista pide la página que faltó.",
    ],
  },
  {
    version: "0.135.0",
    highlights: [
      "En Imports en revisión, tocar un import abre una hoja para resolverlo según lo que falte: confirmar el pago de una tarjeta, asignar una cuenta o tarjeta, poner la fecha, enlazar un reverso con su movimiento original o descartarlo con un motivo obligatorio.",
      "Si el servidor todavía necesita otro dato, la hoja sigue abierta y te dice qué falta.",
      "En Movimientos ves arriba un aviso cuando hay imports pendientes, con cuántos hay y un toque para abrir la revisión; desaparece cuando no queda ninguno.",
      "Movimientos estrena el selector de mes compartido y la lista suma meses sin tope al hacer scroll; al elegir una fecha lejana te lleva a ese día.",
      "En Propuestas, la nota de las sugerencias ahora dice que vienen de correos de tus bancos ya guardados.",
    ],
  },
  {
    version: "0.134.8",
    highlights: [
      "En Productos, al deslizar una institución con las tarjetas apiladas, solo se mueve la tarjeta de adelante; las de atrás quedan quietas y, al soltar, la de adelante pasa atrás y la siguiente queda al frente.",
      "Las notificaciones y otras listas con acciones muestran cada fila como una tarjeta separada, sin marcos ni separadores de más; en Movimientos y en los detalles de cuentas, tarjetas, préstamos y comercios las filas ya no quedan dentro de otra caja.",
    ],
  },
  {
    version: "0.134.7",
    highlights: [
      "Sin cambios visibles: esta versión actualiza los diagramas de Arquitectura y su galería.",
    ],
  },
  {
    version: "0.134.6",
    highlights: [
      "Las tarjetas que se deslizan ahora son opacas y sus botones de acción quedan ocultos hasta que deslizas.",
      "Deslizar una fila responde solo a un gesto claramente horizontal: el scroll vertical sigue funcionando y, dentro de pestañas que cambian deslizando, deslizar cambia de pestaña en lugar de mover la fila.",
      "En Productos, el carrusel de instituciones se mueve completo con el gesto y deslizar rápido ya no abre el detalle de la institución siguiente.",
    ],
  },
  {
    version: "0.134.5",
    highlights: [
      "Sin cambios visibles: esta versión alinea la documentación con el código actual.",
    ],
  },
  {
    version: "0.134.4",
    highlights: [
      "Tocar una tarjeta de institución en Productos abre su detalle sin mandar a la pantalla de error.",
      "Las acciones de editar en presupuestos, metas de ahorro, cobros y comercios, y la de pagar una cuota de préstamo, abren su formulario desde el detalle sin cerrar primero el menú de opciones.",
    ],
  },
  {
    version: "0.134.3",
    highlights: [
      "Editar una institución ya abre bien, tenga o no logo guardado, y muestra sus datos actuales sin el error «Algo salió mal».",
    ],
  },
  {
    version: "0.134.2",
    highlights: [
      "El detalle de un movimiento abre de nuevo correctamente: al entrar ya no aparece «Algo salió mal» ni se queda cargando sin fin.",
    ],
  },
  {
    version: "0.134.1",
    highlights: [
      "Sin cambios visibles: esta versión sincroniza el contrato del API con el servidor y devuelve el CI a verde.",
    ],
  },
  {
    version: "0.134.0",
    highlights: [
      "Las sugerencias del agente ahora aparecen también en escritorio y en todas las vistas principales de la app, como Inicio, Ayuda, Notificaciones o Inteligencia.",
      "No se muestran en formularios, Ajustes ni la administración de Inteligencia, y desaparecen mientras el chat, una hoja o un selector están abiertos.",
    ],
  },
  {
    version: "0.133.0",
    highlights: [
      "En el detalle de un movimiento, la tarjeta o cuenta con la que se pagó queda justo debajo de la cabecera y abre ese producto al tocarla; la sección Detalles ahora solo muestra la categoría y el comercio.",
    ],
  },
  {
    version: "0.132.0",
    highlights: [
      "En Planificación, tocar el chip «Tope de …» abre la propuesta de cambio de tope del presupuesto lista para aplicar o descartar, sin escribirle al agente.",
      "Si el gasto o el tope cambiaron mientras la propuesta estaba pendiente, la app avisa y no cambia nada; al aplicarla, el tope nuevo se ve en la vista.",
    ],
  },
  {
    version: "0.131.0",
    highlights: [
      "En Movimientos, Comercios, Categorías, Suscripciones, cobros detectados y la Papelera, mantén presionada una fila o pide su menú para ver sus acciones; deslizarla revela sus acciones rápidas.",
      "Los botones sueltos de Confirmar, Descartar, Restaurar y quitar una subcategoría desaparecen de las filas: ahora viven en ese menú y al deslizar. Las acciones delicadas piden confirmación y las que se pueden revertir te dejan deshacerlas.",
    ],
  },
  {
    version: "0.130.0",
    highlights: [
      "El detalle de una suscripción estrena un menú de tres puntos con sus acciones: editar, pausar, reanudar o reactivar según su estado, registrar un pago y cancelar al final, con confirmación.",
      "Los botones de estado al final del detalle y el de registrar pago en la pestaña de pagos desaparecen; ahora todo se hace desde ese menú.",
    ],
  },
  {
    version: "0.129.2",
    highlights: [
      "Cuando el agente propone pagar una cuota, prepagar un préstamo o registrar el pago de un cobro, la tarjeta avisa antes de confirmar que la acción no se puede deshacer.",
    ],
  },
  {
    version: "0.129.1",
    highlights: [
      "La papelera y el selector del catálogo de instituciones ahora usan tarjetas compactas como el resto de la app: cada registro muestra su logo o icono, su tipo y la acción Restaurar.",
    ],
  },
  {
    version: "0.129.0",
    highlights: [
      "En Planificación, mantén presionada o haz clic derecho en un presupuesto, una meta, un cobro o un préstamo para abrir sus acciones sin entrar a su detalle; también puedes deslizarlos para ver las dos acciones más usadas.",
      "Cobros mantiene «Seleccionar» al final del menú; archivar se puede deshacer desde el aviso y eliminar pide confirmación.",
    ],
  },
  {
    version: "0.128.0",
    highlights: [
      "Las hojas explican en una línea qué hacen y guardan el detalle en su glosario; las advertencias de acciones irreversibles o que cambian totales siguen junto al campo o botón.",
      "El glosario de las hojas suma conceptos de notificaciones y de la importación de Gmail, y ahora también explica Unir comercio, Vincular movimiento, Conectar Gmail, Horario silencioso y Configuración de notificaciones.",
    ],
  },
  {
    version: "0.127.0",
    highlights: [
      "En Productos, mantén presionada o haz clic derecho en una institución para abrir sus acciones sin entrar a su detalle.",
      "En el detalle de una institución, mantén presionada o desliza una cuenta o una tarjeta para editar, ajustar el saldo, pagar, archivar o eliminar al momento; archivar se puede deshacer desde el aviso.",
    ],
  },
  {
    version: "0.126.0",
    highlights: [
      "En Propuestas, Inteligencia y Notificaciones, mantén presionada una fila o haz clic derecho para abrir sus acciones; también puedes deslizarla hacia la izquierda para ver las acciones rápidas.",
      "Las propuestas se revisan o descartan desde ese menú, las memorias del agente se editan o borran, la cola y los grupos de revisión se revisan o etiquetan, y las notificaciones sin leer se marcan como leídas. Los botones sueltos desaparecen de las filas.",
      "En Roles, el menú contextual cambia el rol de una cuenta, y en Conocimiento permite promover o revertir. En la cola de revisión, Seleccionar está al final del menú.",
    ],
  },
]
