import type { ReleaseNotesEntry } from "./release-notes-entry"

export const RELEASE_NOTES_LATEST: readonly ReleaseNotesEntry[] = [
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
  {
    version: "0.125.1",
    highlights: [
      "Las hojas de Ayuda, Keep Awake, Inteligencia y las novedades se cierran con la X o deslizando hacia abajo, sin el botón Cerrar al pie.",
      "Las acciones que estaban sueltas pasan al menú de tres puntos: quitar el recordatorio de Keep Awake (con confirmación), iniciar un chat nuevo, marcar las novedades como vistas y limpiar los filtros de revisión.",
      "La revisión por lote ya no tiene Cancelar al pie: se cierra con la X, y la hoja de resultado del lote ya no muestra Cerrar.",
    ],
  },
  {
    version: "0.125.0",
    highlights: [
      "Las hojas de Finanzas que solo muestran información ya no tienen un pie con Cerrar: se cierran con la X o deslizando hacia abajo, y sus acciones pasan al menú de tres puntos del encabezado.",
      "La cuota del préstamo ofrece Pagar cuota y Ver movimiento en ese menú, y el filtro de movimientos de un producto deja Aplicar en el pie y Limpiar en el menú.",
    ],
  },
  {
    version: "0.124.1",
    highlights: [
      "Sin cambios visibles: esta versión aclara la regla de acciones de las hojas y del detalle.",
    ],
  },
  {
    version: "0.124.0",
    highlights: [
      "Suscripciones ahora abre con el calendario del mes: cada día muestra sus marcas y al tocarlo se abre una hoja con sus cobros, el total y el botón para agregar una suscripción con esa fecha.",
      "Al cambiar de mes, la cabecera se actualiza con esa selección y el calendario muestra los días de los meses vecinos atenuados; cuando hay cobros dentro de tu ventana de aviso, también ves los próximos cobros. El atajo Calendario desaparece porque el calendario ya vive en la pantalla principal.",
    ],
  },
  {
    version: "0.123.0",
    highlights: [
      "Ajustes → Desarrollo → Arquitectura abre la galería de diagramas del sistema: Web, Back y Finanzas, con búsqueda y filtro por grupo.",
      "Cada diagrama abre en una pestaña nueva y funciona sin conexión, con sus controles de tema, zoom y exportar.",
      "Solo lo ve una cuenta ADMIN fuera de producción; en producción la ruta no existe.",
    ],
  },
  {
    version: "0.122.0",
    highlights: [
      "Si un borrado es demasiado grande para la papelera, la app te avisa y te deja confirmar el borrado definitivo: continuar no se puede restaurar, y cancelar no borra nada.",
      "Vale para cuentas, tarjetas, instituciones, comercios, categorías y movimientos, y se confirma o se cancela con el teclado.",
    ],
  },
  {
    version: "0.121.1",
    highlights: [
      "Sin cambios visibles: la app ya reconoce el borrado definitivo que publica el servidor, sin usarlo todavía en ninguna pantalla.",
    ],
  },
  {
    version: "0.121.0",
    highlights: [
      "Al elegir varios cobros aparece una barra flotante que dice cuántos llevas, cuánto falta y ofrece «Compartir», con el mismo estilo de la barra de pestañas.",
      "Un botón de la barra te saca de la selección; al deseleccionar todo también se va sola.",
    ],
  },
  {
    version: "0.118.3",
    highlights: [
      "El texto de los detalles de Finanzas se lee sobre cualquier color: si el fondo es claro, va en negro.",
      "Inicio ya no queda en blanco cuando los resúmenes de Finanzas tardan o fallan: cada uno muestra su forma, el aviso y un botón para reintentar.",
      "Si abres un enlace de la app sin sesión, al entrar vuelves a esa pantalla y no a Inicio.",
      "Los accesos de Ajustes → Finanzas y el botón de las guías avisan mientras abren la vista, sin dobles toques.",
      "Al vaciar datos, si los conteos cambiaron, el diálogo se queda abierto con la lista nueva para confirmar otra vez.",
      "Los puntos suspensivos se ven igual en toda la app.",
    ],
  },
  {
    version: "0.118.2",
    highlights: [
      "Productos estrena una dona segmentada para el patrimonio: toca un sector o una institución de la leyenda para ver su monto en el centro, y cambia de moneda con el botón junto al título.",
      "El monto del centro ya no redondea de más: 1.589.341 se muestra como 1.5 M.",
      "Las sugerencias se leen mejor sobre el contenido y el fondo se desvanece bajo la barra de pestañas; Instituciones y Atajos usan el mismo título que Patrimonio neto.",
    ],
  },
  {
    version: "0.118.1",
    highlights: [
      "Las gráficas se sienten más pulidas: el resaltado vuelve suave al salir, el tooltip queda donde tocás en el móvil, se lee bien en claro y oscuro y cambiar los datos de la galería ya no reinicia la animación.",
      "El anillo de patrimonio ya no se desarma al cambiar de moneda, y las barras y líneas ajustan su escala sin salirse de su espacio.",
    ],
  },
  {
    version: "0.118.0",
    highlights: [
      "Las gráficas siguen al puntero: el tooltip viaja con el cursor y se fija con un toque, el resto del gráfico se atenúa y el elemento que mirás crece. También entran en cascada cuando cambiás los datos o repetís la animación en Apariencia.",
    ],
  },
  {
    version: "0.117.1",
    highlights: [
      "Sin cambios visibles: esta versión agrega una prueba que vigila el orden y la numeración de las notas de Novedades.",
    ],
  },
  {
    version: "0.117.0",
    highlights: [
      "Las gráficas de la app usan el set propio: Uso, suscripciones, presupuestos, metas, préstamos, cobros, tarjetas, conciliación, agente y Productos. Productos pasa a barras radiales y la galería de Apariencia ya abre cada tipo.",
    ],
  },
  {
    version: "0.116.1",
    highlights: [
      "Sin cambios visibles: esta versión cierra las dudas de la regla de acciones de las hojas y del detalle, y estabiliza una prueba del agente.",
    ],
  },
  {
    version: "0.116.0",
    highlights: [
      "Ajustes → Apariencia estrena la Galería de gráficas: cada tipo con sus variantes, datos de ejemplo, repetición de la animación y cambio de datos. Todavía no reemplaza las gráficas de las pantallas; eso llega en la siguiente entrega.",
    ],
  },
  {
    version: "0.115.3",
    highlights: [
      "Sin cambios visibles: esta versión ordena por dentro los componentes de subida y la sección de apariencia de una institución.",
    ],
  },
  {
    version: "0.115.2",
    highlights: [
      "El color de una cuenta, una tarjeta, una categoría o una institución se elige ahora en el mismo campo: ves la muestra, el código del color y una flecha para abrir la paleta. En tarjetas e instituciones el campo deja de verse como un texto suelto dentro de la hoja.",
    ],
  },
  {
    version: "0.115.1",
    highlights: [
      "El logo de una institución y el de un comercio se cambia arrastrando la imagen o eligiéndola: el logo guardado aparece como un archivo más, lo reemplazas y, en el comercio, lo quitas. Si falla, el motivo se lee en el propio campo.",
      "Importar un estado de cuenta ya no es un botón escondido: arrastras el PDF o lo eliges en la zona de subida y ves cómo avanza. Si el PDF pide contraseña, la hoja te la pide y sigue con el mismo archivo; al terminar se abre el resultado, y si el servidor lo rechaza ves el motivo y puedes quitar el archivo.",
    ],
  },
  {
    version: "0.115.0",
    highlights: [
      "Sin cambios visibles: esta versión prepara la subida de archivos que después usan los logos y la importación de estados de cuenta.",
    ],
  },
  {
    version: "0.114.6",
    highlights: [
      "Sin cambios visibles: esta versión documenta la regla de acciones de las hojas y del detalle.",
    ],
  },
  {
    version: "0.114.5",
    highlights: [
      "Sin cambios visibles: esta versión ordena por dentro la relevancia, el veredicto y los tiempos de consulta de Inteligencia.",
    ],
  },
  {
    version: "0.114.4",
    highlights: [
      "Sin cambios visibles: esta versión ordena por dentro los conjuntos de valores del catálogo, los préstamos, las metas y los ajustes de Finanzas.",
    ],
  },
  {
    version: "0.114.3",
    highlights: [
      "Sin cambios visibles: esta versión ordena por dentro los umbrales de presupuesto y los ciclos de cobro.",
    ],
  },
  {
    version: "0.114.2",
    highlights: [
      "Sin cambios visibles: esta versión ordena por dentro los estados, los tipos y las esperas de los movimientos.",
    ],
  },
  {
    version: "0.114.1",
    highlights: [
      "Sin cambios visibles: esta versión ordena por dentro los valores compartidos de Finanzas.",
    ],
  },
  {
    version: "0.114.0",
    highlights: [
      "En Comercios, el menú del detalle ahora permite eliminar un comercio: va a la papelera y, si te arrepientes, lo recuperas con Deshacer o desde la papelera. Sus movimientos conservan el nombre del comercio y vuelven a quedar enlazados al restaurarlo.",
    ],
  },
  {
    version: "0.113.1",
    highlights: [
      "Sin cambios visibles: esta versión alinea los tipos internos con el contrato del API.",
    ],
  },
  {
    version: "0.113.0",
    highlights: [
      "Ajustes → Agente e IA ahora muestra cuánto usaste hoy de tu límite de IA, con el mismo medidor del chat y la hora en que se reinicia. También ves qué modelo procesó cada acción del agente y cada correo, y «Modelo no registrado» cuando el dato no existe.",
    ],
  },
  {
    version: "0.112.1",
    highlights: [
      "Sin cambios visibles: esta versión alinea por dentro los tipos del agente con el contrato del API.",
    ],
  },
  {
    version: "0.110.3",
    highlights: [
      "Las notificaciones sin leer, los títulos de la lista, el precio de una suscripción y las opciones de un registro se leen mejor con lector de pantalla. En modo oscuro se ven más claras las acciones del botón flotante y el panel de Keep Awake.",
    ],
  },
  {
    version: "0.110.0",
    highlights: [
      "Cuando al agente le falta un dato, ahora te lo pregunta en el chat con opciones para elegir sin escribir: cuenta, categoría, monto o fecha. Respondes con una opción o con el campo de siempre, y solo hace falta contestar la pregunta más reciente: si ya seguiste la conversación, queda como registro y no se puede cambiar.",
    ],
  },
  {
    version: "0.109.0",
    highlights: [
      "Cuando el agente propone un cambio que salió de un correo, la tarjeta ahora te dice de qué correo se trata: asunto, remitente y fecha, y al tocarlo abres el mensaje para revisarlo antes de confirmar. Si ese correo ya no está, te lo avisa y la propuesta sigue igual.",
    ],
  },
  {
    version: "0.108.0",
    highlights: [
      "En Ajustes → Agente e IA ves qué datos no usa el agente desde hace seis meses: llevan una etiqueta discreta «Sin usar». Siguen guardados y puedes borrarlos cuando quieras.",
    ],
  },
]
