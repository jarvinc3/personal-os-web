import { readFile } from "node:fs/promises"
import { NextResponse } from "next/server"

import { ARCHITECTURE_DOCUMENT_CSP } from "@/src/modules/architecture/constants/architecture"
import { resolveArchitectureDocumentPath } from "@/src/modules/architecture/lib/architecture-document"
import { requireArchitectureAccess } from "@/src/modules/architecture/lib/architecture-guard"

export const dynamic = "force-dynamic"

/** Cabeceras del HTML del diagrama: nada se cachea y la CSP es la del visor. */
const DOCUMENT_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store, max-age=0",
  "Content-Security-Policy": ARCHITECTURE_DOCUMENT_CSP,
  "X-Content-Type-Options": "nosniff",
} as const

type ArchitectureViewRouteContext = {
  params: Promise<{ slug: string }>
}

export async function GET(
  _request: Request,
  { params }: ArchitectureViewRouteContext
) {
  const access = await requireArchitectureAccess()

  if (access === "unauthenticated") {
    return new NextResponse("Sin sesión", { status: 401 })
  }

  if (access === "not-found") {
    return new NextResponse("No encontrado", { status: 404 })
  }

  const { slug } = await params
  const documentPath = resolveArchitectureDocumentPath({
    slug,
    projectRoot: process.cwd(),
  })

  if (!documentPath) {
    return new NextResponse("No encontrado", { status: 404 })
  }

  const html = await readFile(documentPath, "utf8")

  return new NextResponse(html, { status: 200, headers: DOCUMENT_HEADERS })
}
