import {
  EMAIL_PRODUCT_PROPOSAL_STATUSES,
  type EmailProductProposalStatus,
} from "@/src/modules/finance/shared/types/entities.types"

export const PROPOSAL_STATUS_QUERY_PARAM = "status"

/** Pendientes es el filtro con el que abre la vista, por eso no escribe la URL. */
export const DEFAULT_PROPOSAL_STATUS: EmailProductProposalStatus = "PENDING"

export const PROPOSAL_STATUS_LABEL: Record<EmailProductProposalStatus, string> =
  {
    PENDING: "Pendientes",
    APPROVING: "En curso",
    APPROVED: "Aprobadas",
    DISCARDED: "Descartadas",
  }

/** Una propuesta suelta se nombra en singular. */
export const PROPOSAL_STATUS_BADGE_LABEL: Record<
  EmailProductProposalStatus,
  string
> = {
  PENDING: "Pendiente",
  APPROVING: "En curso",
  APPROVED: "Aprobada",
  DISCARDED: "Descartada",
}

export const PROPOSAL_EMPTY_COPY: Record<
  EmailProductProposalStatus,
  { title: string; description: string }
> = {
  PENDING: {
    title: "Sin propuestas pendientes",
    description: "Busca en correos para detectar cuentas y tarjetas.",
  },
  APPROVING: {
    title: "Sin propuestas en curso",
    description: "Ninguna propuesta se está aprobando ahora.",
  },
  APPROVED: {
    title: "Sin propuestas aprobadas",
    description: "Las que apruebes aparecen aquí y en Productos.",
  },
  DISCARDED: {
    title: "Sin propuestas descartadas",
    description: "Las que descartes quedan aquí como registro.",
  },
}

function isProposalStatus(
  value: string | null
): value is EmailProductProposalStatus {
  if (!value) {
    return false
  }
  return EMAIL_PRODUCT_PROPOSAL_STATUSES.some((status) => status === value)
}

/** El estado llega por la URL, que se comparte y se recarga: uno desconocido vuelve a pendientes. */
export function proposalStatusFromSearchParams(searchParams: {
  get: (name: string) => string | null
}): EmailProductProposalStatus {
  const value = searchParams.get(PROPOSAL_STATUS_QUERY_PARAM)
  if (!isProposalStatus(value)) {
    return DEFAULT_PROPOSAL_STATUS
  }
  return value
}

export function withProposalStatus(
  search: string,
  status: EmailProductProposalStatus
): string {
  const params = new URLSearchParams(search)
  if (status === DEFAULT_PROPOSAL_STATUS) {
    params.delete(PROPOSAL_STATUS_QUERY_PARAM)
    return params.toString()
  }
  params.set(PROPOSAL_STATUS_QUERY_PARAM, status)
  return params.toString()
}
