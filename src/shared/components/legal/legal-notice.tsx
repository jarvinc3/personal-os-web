import {
  LANDING_LEGAL_PATHS,
  landingUrl,
} from "@/src/shared/constants/landing.mjs"

const LINK_CLASS = "font-medium text-foreground underline underline-offset-2"

type LegalLinkProps = {
  path: string
  children: string
}

/** La landing es otro origen: el enlace sale en otra pestaña. */
function LegalLink({ path, children }: LegalLinkProps) {
  return (
    <a
      href={landingUrl(path)}
      target="_blank"
      rel="noopener noreferrer"
      className={LINK_CLASS}
    >
      {children}
    </a>
  )
}

/** Aviso legal del alta: sin aceptación no hay cuenta que crear. */
export function LegalNotice() {
  return (
    <p className="text-center text-xs leading-relaxed text-muted-foreground">
      Al crear una cuenta aceptas los{" "}
      <LegalLink path={LANDING_LEGAL_PATHS.terms}>Términos de uso</LegalLink> y
      la{" "}
      <LegalLink path={LANDING_LEGAL_PATHS.privacy}>
        Política de privacidad
      </LegalLink>
      .
    </p>
  )
}
