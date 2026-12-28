import type { HelpTerm } from "@/src/modules/help/types/help.types"

export const PLANIFICACION_TERMS: readonly HelpTerm[] = [
  {
    slug: "presupuesto",
    term: "Presupuesto",
    category: "planificacion",
    definition:
      "Un tope de gasto para una o varias [[categorías|categoria]] en un periodo. El gasto se calcula con los movimientos de esas categorías; Finanzas lo compara con el tope y te avisa cuando te acercas.",
    related: ["categoria", "movimiento"],
  },
  {
    slug: "tope",
    term: "Tope",
    category: "planificacion",
    definition:
      "El monto máximo que asignas a un [[presupuesto|presupuesto]] en el periodo. Si lo gastado lo supera, el presupuesto queda sobre el tope.",
    aliases: ["límite del presupuesto"],
    related: ["presupuesto", "categoria", "movimiento"],
  },
  {
    slug: "meta-de-ahorro",
    term: "Meta de ahorro",
    category: "planificacion",
    definition:
      "Un objetivo de dinero, con fecha opcional, ligado a una [[cuenta|cuenta]]. Puede ser apartada, con [[aportes|aporte]] en una cuenta compartida, o dedicada, cuando la cuenta de inversión o de ahorros completa es la meta y su [[saldo|saldo]] marca el progreso. La meta se marca como completada cuando lo ahorrado alcanza el objetivo.",
    aliases: ["meta", "ahorro"],
    related: ["aporte", "cuenta", "saldo"],
  },
  {
    slug: "aporte",
    term: "Aporte",
    category: "planificacion",
    definition:
      "El dinero que apartas para una [[meta de ahorro|meta-de-ahorro]]. Sale de una cuenta y crea un [[movimiento|movimiento]]; si lo borras, el movimiento se revierte. El aporte no gasta el dinero: queda [[apartado|apartado]] en la cuenta de la meta. El retiro lo mueve a la cuenta elegida y no cuenta como ingreso ni gasto.",
    aliases: ["contribución"],
    related: ["meta-de-ahorro", "movimiento"],
  },
  {
    slug: "apartado",
    term: "Apartado",
    category: "planificacion",
    definition:
      "El dinero de una [[cuenta|cuenta]] reservado para una [[meta de ahorro|meta-de-ahorro]]. Sigue dentro del [[saldo|saldo]] de la cuenta: solo sale cuando lo retiras o lo gastas.",
    aliases: ["reservado", "earmarked"],
    related: ["meta-de-ahorro", "aporte", "saldo"],
  },
  {
    slug: "prestamo",
    term: "Préstamo",
    category: "planificacion",
    definition:
      "Dinero que te prestaron y debes devolver. Tiene monto, tasa, número de [[cuotas|cuota]] y un saldo pendiente.",
    related: ["cuota", "principal", "interes"],
  },
  {
    slug: "cuota",
    term: "Cuota",
    category: "planificacion",
    definition:
      "Cada pago programado de un [[préstamo|prestamo]]. Una parte paga [[interés|interes]] y el resto baja el [[principal|principal]]. El pago se aplica a la cuota pendiente más antigua.",
    aliases: ["instalment", "pago mensual"],
    related: ["prestamo", "principal", "interes"],
  },
  {
    slug: "principal",
    term: "Principal",
    category: "planificacion",
    definition:
      "La parte del [[préstamo|prestamo]] que todavía es capital, sin contar intereses. Es lo que baja cuando pagas una [[cuota|cuota]] o haces un abono a capital.",
    aliases: ["capital"],
    related: ["prestamo", "cuota", "interes"],
  },
  {
    slug: "interes",
    term: "Interés",
    category: "planificacion",
    definition:
      "Lo que cuesta el dinero prestado. En un [[préstamo|prestamo]] se calcula sobre el [[principal|principal]] pendiente; en una tarjeta, sobre el saldo que no pagas al corte.",
    aliases: ["tasa de interés"],
    related: ["prestamo", "cuota", "principal"],
  },
  {
    slug: "cobro",
    term: "Cobro",
    category: "planificacion",
    definition:
      "Dinero que te deben. Tiene deudor, monto y pagos parciales; no se borra, se cancela. Mientras esté pendiente suma al [[por cobrar|por-cobrar]]. Al marcarlo Pagado se completa el monto cobrado con lo que falte. Compartirlo genera un link de solo lectura que no necesita cuenta.",
    aliases: ["cuenta por cobrar", "receivable"],
    related: ["por-cobrar", "dudosos"],
  },
]
