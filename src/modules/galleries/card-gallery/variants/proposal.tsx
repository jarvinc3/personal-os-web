import { ProposalCard } from "@/src/modules/finance/product-proposals/components/proposal-card"
import {
  galleryAccountProposal,
  galleryApprovedProposal,
  galleryCardProposal,
  galleryCheckingAccount,
} from "@/src/modules/galleries/card-gallery/fixtures/finance"
import type { GalleryVariant } from "@/src/modules/galleries/card-gallery/variants/types"

/** Propuesta de producto detectada en el correo, antes de aprobarla (#410). */
export const proposalVariants: readonly GalleryVariant[] = [
  {
    id: "detectado-cuenta",
    label: "Cuenta pendiente",
    propLabel: "ProposalCard con evidencia",
    height: "≈ 250 px",
    render: ({ display }) => (
      <ProposalCard
        proposal={galleryAccountProposal}
        accounts={[galleryCheckingAccount]}
        display={display}
        locale={display.locale}
      />
    ),
  },
  {
    id: "detectado-tarjeta",
    label: "Tarjeta pendiente",
    propLabel: "Con la cuenta asociada",
    height: "≈ 230 px",
    render: ({ display }) => (
      <ProposalCard
        proposal={galleryCardProposal}
        accounts={[galleryCheckingAccount]}
        display={display}
        locale={display.locale}
      />
    ),
  },
  {
    id: "detectado-aprobada",
    label: "Aprobada",
    propLabel: "Sin acciones",
    height: "≈ 220 px",
    render: ({ display }) => (
      <ProposalCard
        proposal={galleryApprovedProposal}
        accounts={[galleryCheckingAccount]}
        display={display}
        locale={display.locale}
      />
    ),
  },
]
