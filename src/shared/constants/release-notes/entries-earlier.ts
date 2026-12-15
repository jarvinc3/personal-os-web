import type { ReleaseNotesEntry } from "./release-notes-entry"

export const RELEASE_NOTES_EARLIER: readonly ReleaseNotesEntry[] = [
  {
    version: "0.100.14",
    highlights: [
      "Sin cambios visibles: esta versión ordena las carpetas de la app y separa los formularios y las hojas en archivos propios.",
    ],
  },
  {
    version: "0.100.13",
    highlights: [
      "En las listas de Finanzas, Ajustes, Inteligencia y Notificaciones, el dato secundario (fechas, correos, conteos) aparece a la derecha junto al valor, y el título tiene más espacio.",
      "Los textos largos de esas filas se recortan con puntos suspensivos para que la fila no se desarme en el móvil.",
    ],
  },
  {
    version: "0.100.12",
    highlights: [
      "El carrusel de instituciones de Finanzas → Productos ya no deja un hueco vacío antes de los puntos de navegación.",
      "En la tarjeta de una institución, cada cifra del patrimonio aparece junto a su moneda.",
    ],
  },
  {
    version: "0.100.11",
    highlights: [
      "El detalle de un movimiento abre con su monto y su estado arriba, y las acciones de confirmar, marcar como pendiente y reversar viven en el menú ⋮.",
      "La entrada rápida ya no aparece en Inicio ni en Movimientos.",
      "Un mes sin movimientos lo dice sobre la imagen del mes.",
      "Las pestañas de Planificación se anuncian con su nombre aunque en móvil solo se vea el icono.",
    ],
  },
  {
    version: "0.100.10",
    highlights: [
      "Sin cambios visibles: esta versión solo ordena el código de Inteligencia.",
    ],
  },
  {
    version: "0.100.9",
    highlights: [
      "Sin cambios visibles: esta versión solo ordena el código de las pantallas de detalle de Finanzas.",
    ],
  },
  {
    version: "0.100.6",
    highlights: [
      "El chat con el agente se ve como el mockup: el tab bar se convierte en el campo de texto y en escritorio abre como una ventana centrada.",
      "El agente puede proponer un cambio de tope de presupuesto y tú lo aplicas con un botón.",
      "Las sugerencias muestran tus datos reales y cada una se puede descartar.",
      "El chat explica por qué falló una respuesta y permite reintentar el mismo turno.",
      "El glosario de presupuesto explica qué es el tope.",
    ],
  },
  {
    version: "0.100.5",
    highlights: [
      "El detalle de un movimiento vuelve a abrir con su monto, su cuenta o tarjeta, su categoría y sus acciones.",
    ],
  },
  {
    version: "0.100.4",
    highlights: [
      "El monto de la tarjeta se lee bien tanto en los colores claros como en los oscuros.",
      "Los bloques pequeños de las pantallas llevan el mismo redondeo que el resto del sistema.",
      "Los issues y los PRs nuevos se agregan solos al Project 3.",
    ],
  },
  {
    version: "0.100.3",
    highlights: [
      "La hoja de zona horaria abre con tu zona a la vista y resaltada, también en escritorio.",
    ],
  },
  {
    version: "0.100.2",
    highlights: [
      "El catálogo de instituciones muestra los logos de Banco Popular y Banco Santa Cruz.",
      "La hoja de zona horaria llena la pantalla y deja a la vista la zona que ya tienes.",
      "El color propio se elige con un círculo limpio en vez de un cuadro.",
      "El comparativo de gastos del mes ya no muestra -100 % cuando el mes todavía no lleva gastos.",
    ],
  },
  {
    version: "0.100.1",
    highlights: [
      "El selector de color muestra el valor hex del color propio y el campo de monto conserva el símbolo de la moneda en todos sus estados.",
      "La cifra grande de la calculadora agrupa los miles, como el total.",
      "Las tarjetas de cuenta y de tarjeta mantienen legible el monto sobre su decoración.",
    ],
  },
  {
    version: "0.61.0",
    highlights: [
      "Las suscripciones se ven compactas en los pagos próximos, las alertas y el calendario.",
      "La categoría se ve como una píldora con su emoji y su color donde se menciona, y con su importe en Inicio.",
      "El estado de cuenta y los movimientos que sobran al importar usan la misma fila que Movimientos.",
      "Los recurrentes detectados, las bandejas de correo y el historial de sincronización se ven con su card y su estado.",
      "Patrimonio muestra cada producto con su card, su color y sus marcas.",
      "Las vistas previas de institución, tarjeta y cuenta son las cards reales.",
    ],
  },
  {
    version: "0.60.1",
    highlights: [
      "Sin cambios visibles: esta versión solo ordena detalles internos del proyecto.",
    ],
  },
  {
    version: "0.60.0",
    highlights: [
      "La galería de cards es permanente y ahora se abre desde el índice /dev; muestra las variantes reales de cada entidad.",
      "Institución, cuenta, tarjeta, préstamo, meta, cobro, presupuesto y comercio se ven en tamaño compacto cuando son un dato de otra pantalla.",
      "El detalle de un movimiento muestra su categoría y las cards de su cuenta, tarjeta y comercio.",
    ],
  },
  {
    version: "0.59.0",
    highlights: [
      "Nueva galería provisional para revisar las cards de cada entidad y sus variantes antes de aplicarlas en la app.",
      "Se abre desde Inicio y usa datos de ejemplo; se retira cuando los diseños estén aprobados.",
    ],
  },
  {
    version: "0.58.9",
    highlights: [
      "Al crear la cuenta o iniciar sesión, la contraseña puede tener 6 caracteres como mínimo, siempre con mayúsculas, minúsculas y números.",
    ],
  },
  {
    version: "0.58.8",
    highlights: [
      "Sin cambios visibles: esta versión solo ordena detalles internos del proyecto.",
    ],
  },
  {
    version: "0.58.7",
    highlights: [
      "Las fechas de Finanzas se ven igual en toda la app, con la abreviatura «sep» y sin fechas en formato técnico.",
      "El comercio de un movimiento se muestra tal como lo escribiste.",
      "Los nombres de las opciones y del menú de acciones ya no se cortan en el móvil, y el total de la dona de Suscripciones se ve completo.",
      "Al editar una suscripción, el selector de fecha empieza cerrado.",
    ],
  },
  {
    version: "0.58.6",
    highlights: [
      "La hora de cada movimiento se ve en tu zona horaria en la lista, el detalle y el formulario, y coincide en los tres.",
      "En Planificación, la cabecera muestra siempre el resumen de la pestaña en la que estás y la pestaña activa se lee bien.",
      "Una suscripción activa con la fecha de cobro pasada aparece marcada como «Vencida».",
      "Pausar una suscripción ahora pide confirmación; reanudarla no.",
      "El detalle de un presupuesto muestra su cabecera al instante y carga sus gastos en segundo plano.",
    ],
  },
  {
    version: "0.58.5",
    highlights: [
      "Sin cambios visibles: esta versión solo ordena detalles internos del proyecto.",
    ],
  },
  {
    version: "0.58.4",
    highlights: [
      "Productos, Patrimonio y la pestaña Cobros de Planificación dejan de caer en la pantalla de error cuando la respuesta del servidor viene incompleta: verás un aviso y el resto de la vista sigue funcionando.",
      "Un cobro con un monto ilegible se marca como no disponible y ya no tumba la lista; tampoco suma a los totales.",
      "El gastado de un presupuesto coincide siempre con la lista de gastos de su periodo.",
      "Actualizamos la base del cliente a una versión corregida por seguridad.",
    ],
  },
  {
    version: "0.58.3",
    highlights: [
      "Si tu inicio de sesión o tu registro falla, ahora ves el motivo en español y no un mensaje técnico en inglés.",
      "Al crear la cuenta, la contraseña debe tener al menos 10 caracteres e incluir mayúsculas, minúsculas y números; el formulario te lo dice antes de enviar.",
    ],
  },
  {
    version: "0.58.2",
    highlights: [
      "Sin cambios visibles: esta versión solo ajusta detalles internos del proyecto.",
    ],
  },
  {
    version: "0.58.1",
    highlights: [
      "Si falla el guardado de Apariencia, la hoja sigue abierta con el aviso y puedes reintentar o descartar el cambio.",
    ],
  },
  {
    version: "0.58.0",
    highlights: [
      "Apariencia ahora tiene tres ajustes: modo claro u oscuro, estilo visual y color primario.",
      "Elige el color primario de una paleta o con el selector; el texto sobre ese color se ajusta solo para que se lea.",
      "El estilo visual se elige con una vista previa y la app recuerda tu elección al recargar.",
    ],
  },
  {
    version: "0.57.0",
    highlights: [
      "Puedes ponerle un nombre a cada préstamo para distinguirlo, y elegir la cuenta donde entró el dinero: ese saldo sube y el patrimonio no baja por el capital recibido.",
      "Cada meta de ahorro muestra en qué cuenta vive su dinero, y ahora puedes retirar lo apartado hacia la cuenta que elijas sin borrar el historial.",
      "La vista de Efectivo queda propia de una institución del sistema: menú con Nueva cuenta, el saldo de cada moneda en el header y una pestaña Préstamos con los préstamos que no están ligados a un banco.",
    ],
  },
  {
    version: "0.56.1",
    highlights: [
      "El detalle de una institución muestra el saldo de cada moneda cuando tiene más de una, y con una sola moneda lo muestra en esa moneda, sin convertir.",
    ],
  },
  {
    version: "0.56.0",
    highlights: [
      "Al registrar un gasto, si te pasas del presupuesto de su categoría, la app te dice cuánto queda de exceso y te deja decidir si lo guardas igual.",
      "Movimientos muestra los compromisos que ya conoces, como la próxima cuota de un préstamo o el próximo cobro de una suscripción, marcados como programados y sin cambiar los totales.",
      "Si tienes cuentas o suscripciones en varias monedas, los totales de Productos y Suscripciones se muestran por moneda, sin convertir todo a una sola cifra.",
    ],
  },
  {
    version: "0.55.0",
    highlights: [
      "El patrimonio ahora tiene su propia vista: toca la cifra del balance en Productos para ver cuánto tienes disponible, cuánto te deben y qué debes, separado por moneda.",
      "Los cobros pendientes suman al patrimonio; los vencidos hace más de 90 días se muestran aparte como dudosos y no suman.",
      "Los avisos de descuadre y de productos sin conciliar ahora son dos indicadores con su lista y sus acciones, en vez de tarjetas rojas.",
      "Los botones de ayuda de esos avisos abren el glosario del Centro de ayuda.",
    ],
  },
  {
    version: "0.54.2",
    highlights: [
      "Un gasto ya no deja una cuenta de efectivo en negativo: la app lo bloquea y te dice cuánto tienes disponible.",
      "En una cuenta bancaria, si el gasto supera el saldo, la app muestra cómo quedaría la cuenta y pide confirmación antes de guardar.",
    ],
  },
  {
    version: "0.54.1",
    highlights: [
      "Sin cambios visibles: el Centro de ayuda queda igual por dentro, con los enlaces y la búsqueda más ordenados.",
    ],
  },
  {
    version: "0.54.0",
    highlights: [
      "Nuevo Centro de ayuda en Ajustes → Ayuda: glosario con buscador, guías paso a paso y preguntas frecuentes.",
      "Cada término del glosario tiene su propio enlace y las guías y respuestas llevan al término que explican.",
      "Guías para instalar la app en Android, iPhone y escritorio, y para conectar el correo, conciliar, presupuestar, ahorrar, prestar y cobrar.",
      "La sección Módulos de Ajustes ahora se llama Apps.",
    ],
  },
  {
    version: "0.53.0",
    highlights: [
      "El primer día de la semana se elige en Preferencias › Región y lo usan los calendarios. Finanzas y Agenda ya no guardan uno propio.",
      "Las fechas, las tasas y los montos respetan el idioma y la región de tu perfil, y puedes escribir montos con coma o punto.",
      "Ajustes de Finanzas ahora es una lista corta: Categorías, Monedas y Conciliación, y cada sección abre su propia hoja.",
      "En Privacidad y datos, vaciar todo abre una hoja que explica qué se borra y pide tu contraseña o tu cuenta de Google.",
      "Ajustes de Finanzas tiene su propia zona de peligro para vaciar solo los datos de ese módulo.",
    ],
  },
  {
    version: "0.52.1",
    highlights: [
      "La hoja de Idioma muestra el idioma guardado al abrirse, incluso si el perfil tarda en cargar.",
    ],
  },
  {
    version: "0.52.0",
    highlights: [
      "Ajustes ahora es una lista de secciones: Perfil y cuenta, Preferencias regionales, Apariencia, Asistente IA, Notificaciones, Privacidad y datos, y Módulos.",
      "Cada sección abre su propia pantalla y puedes volver con la flecha; la zona horaria, el idioma y la moneda quedan juntos en Preferencias regionales.",
    ],
  },
  {
    version: "0.51.1",
    highlights: [
      "En Productos, la gráfica ya no se rompe con saldos negativos: lo que tienes va a un lado y lo que debes al otro, cada grupo con su porcentaje.",
      "El centro sigue mostrando el patrimonio neto con su signo, y si todo está en cero aparece un estado vacío.",
    ],
  },
  {
    version: "0.51.0",
    highlights: [
      "La lista de Apps ya no dice Activo antes de tiempo: mientras el interruptor está encendido sin guardar, esa app aparece como «Pendiente de guardar».",
      "El botón Guardar se destaca mientras falta guardar y, si sales del panel, la app pide confirmación antes de descartar el cambio.",
    ],
  },
  {
    version: "0.50.1",
    highlights: [
      "Si los datos de un cobro llegan rotos, los totales de Cobros avisan en vez de mostrar una cifra inventada.",
    ],
  },
  {
    version: "0.50.0",
    highlights: [
      "En Cobros ves arriba de la lista cuánto te deben y cuánto ya cobraste, separado por moneda.",
      "Guardar el perfil ya no espera: el nombre o el avatar cambian al instante y, si algo falla, vuelve el valor anterior con un aviso.",
    ],
  },
]
