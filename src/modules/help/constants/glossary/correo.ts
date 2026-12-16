import type { HelpTerm } from "@/src/modules/help/types/help.types"

export const CORREO_TERMS: readonly HelpTerm[] = [
  {
    slug: "importar-estado-de-cuenta",
    term: "Importar estado de cuenta",
    category: "correo",
    definition:
      "Subir el PDF que da el banco para leer el corte y sus movimientos, y compararlos con lo que ya tienes en la app. Si el PDF tiene clave, la app la pide solo para leerlo y no la guarda. La revisión se llama conciliación del import.",
    aliases: ["importación", "PDF del banco"],
    related: ["estado-de-cuenta", "conciliar"],
  },
  {
    slug: "periodo-de-importacion",
    term: "Período de importación",
    category: "correo",
    definition:
      "Cuánto correo de Gmail se lee al conectar: hoy, el último mes o los últimos tres meses. Al reconectar puedes mantener el período actual; elegir uno nuevo mueve el inicio hacia adelante y no borra lo ya importado.",
    aliases: ["período de Gmail"],
  },
]
