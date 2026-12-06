import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"

export const galleryInstitution: FinanceInstitution = {
  id: "inst-banco-ejemplo",
  name: "Banco Ejemplo",
  type: "bank",
  shortName: "Ejemplo",
  domain: "bancoejemplo.test",
  color: "#1D4ED8",
  logoUrl: null,
  country: "DO",
  isActive: true,
  isSystem: false,
}

export const galleryCashInstitution: FinanceInstitution = {
  id: "inst-efectivo",
  name: "Efectivo",
  type: "cash",
  color: "#334155",
  logoUrl: null,
  country: "DO",
  isActive: true,
  isSystem: true,
}
