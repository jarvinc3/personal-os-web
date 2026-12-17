import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"

import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type EditorModule =
  typeof import("@/src/modules/finance/institutions/hooks/use-institution-editor")

const MAX_FORM_RENDERS = 12
const STORED_LOGO_URL = "https://cdn.test/bhd.png"

const BHD: FinanceInstitution = {
  id: "7ffcd0cb-b34a-4241-8755-451d0af13471",
  name: "Banco BHD",
  type: "bank",
  shortName: "BHD",
  sortOrder: 1,
  domain: "bhd.com.do",
  color: "#123456",
  logoUrl: STORED_LOGO_URL,
  country: "DO",
  isActive: true,
}

const CASH: FinanceInstitution = {
  id: "0576637c-35b7-4123-9e87-fb65659bf5c8",
  name: "Efectivo",
  type: "cash",
  shortName: "Efectivo",
  sortOrder: 2,
  domain: null,
  color: "#333333",
  logoUrl: null,
  country: "DO",
  isActive: true,
  isSystem: true,
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let useInstitutionEditor: EditorModule["useInstitutionEditor"]
const renders: number[] = []

function EditorProbe({ institution }: { institution: FinanceInstitution }) {
  renders.push(1)
  if (renders.length > MAX_FORM_RENDERS) {
    throw new Error("La edición de institución entró en un bucle de renders")
  }
  const editor = useInstitutionEditor({
    institution,
    prefill: {},
    onDone: () => {},
    onInstitutionCreated: () => {},
  })
  const [logo] = editor.logo.storedLogo

  return createElement(
    "output",
    null,
    [
      editor.identity.name,
      String(editor.logo.storedLogo.length),
      logo?.url ?? "sin-logo",
      editor.previewCard.logoUrl ?? "sin-vista",
    ].join("|")
  )
}

function renderEditor(institution: FinanceInstitution): Promise<void> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(
        TestNextRouter,
        { initialPath: "/finance/institutions/edit" },
        createElement(EditorProbe, { institution })
      )
    )
  )
}

function outputText(): string {
  return dom.container.querySelector("output")?.textContent ?? ""
}

before(async () => {
  delete process.env.NEXT_PUBLIC_LOGO_DEV_PUBLISHABLE_KEY
  dom = await installTestDom()
  const editorModule =
    await import("@/src/modules/finance/institutions/hooks/use-institution-editor")
  useInstitutionEditor = editorModule.useInstitutionEditor
})

beforeEach(async () => {
  renders.length = 0
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

describe("useInstitutionEditor", () => {
  it("edita una institución con logo guardado sin entrar en bucle de renders", async () => {
    await renderEditor(BHD)

    assert.ok(
      renders.length <= 3,
      `el editor se renderizó ${renders.length} veces`
    )
    assert.equal(
      outputText(),
      `Banco BHD|1|${STORED_LOGO_URL}|${STORED_LOGO_URL}`
    )
  })

  it("edita una institución sin logo sin entrar en bucle de renders", async () => {
    await renderEditor(CASH)

    assert.ok(
      renders.length <= 3,
      `el editor se renderizó ${renders.length} veces`
    )
    assert.equal(outputText(), "Efectivo|0|sin-logo|sin-vista")
  })
})
