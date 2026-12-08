import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  buildCorrection,
  describeVerificationPayload,
  RELEVANCE_LABELS,
  REVIEW_FORM_DEFAULTS,
  reviewSelectLabel,
  reviewFormSchema,
  SEMANTIC_TYPE_LABELS,
  TRANSACTION_DIRECTION_LABELS,
  TRANSACTION_KIND_LABELS,
  type ReviewFormValues,
} from "@/src/modules/intelligence/lib/review/review-labels"

describe("revisión humana de correo", () => {
  it("muestra etiquetas en los selectores cerrados", () => {
    assert.equal(
      reviewSelectLabel("irrelevant", RELEVANCE_LABELS, "Sin etiqueta"),
      "No relevante"
    )
    assert.equal(
      reviewSelectLabel("JOB", SEMANTIC_TYPE_LABELS, "Elige un tipo"),
      "Empleo"
    )
    assert.equal(
      reviewSelectLabel("PENDING", TRANSACTION_KIND_LABELS, "Elige un tipo"),
      "Pendiente"
    )
    assert.equal(
      reviewSelectLabel("DEBIT", TRANSACTION_DIRECTION_LABELS, "Sin dirección"),
      "Débito"
    )
    assert.equal(
      reviewSelectLabel("", SEMANTIC_TYPE_LABELS, "Elige un tipo"),
      "Elige un tipo"
    )
    assert.equal(
      reviewSelectLabel(null, RELEVANCE_LABELS, "Sin etiqueta"),
      "Sin etiqueta"
    )
  })

  it("ofrece los trece tipos y exige nota o kind cuando corresponde", () => {
    assert.equal(Object.keys(SEMANTIC_TYPE_LABELS).length, 13)
    assert.equal(
      reviewFormSchema.safeParse({
        ...REVIEW_FORM_DEFAULTS,
        semanticType: "OTHER",
      }).success,
      false
    )
    assert.equal(
      reviewFormSchema.safeParse({
        ...REVIEW_FORM_DEFAULTS,
        semanticType: "FIN_TRANSACTION",
      }).success,
      false
    )
  })

  it("envía dominios vacíos y una transacción tipada", () => {
    assert.deepEqual(
      buildCorrection({
        ...REVIEW_FORM_DEFAULTS,
        semanticType: "FIN_TRANSACTION",
        kind: "TRANSACTION",
        amount: "1250",
        currency: "DOP",
        direction: "DEBIT",
      }),
      {
        verdict: "CORRECTED",
        semanticType: "FIN_TRANSACTION",
        routes: [],
        transaction: {
          kind: "TRANSACTION",
          amount: 1250,
          currency: "DOP",
          direction: "DEBIT",
        },
      }
    )
  })

  it("omite kind en recibos y transacción en publicidad", () => {
    assert.equal(
      buildCorrection({
        ...REVIEW_FORM_DEFAULTS,
        semanticType: "PURCHASE_RECEIPT",
      }).transaction,
      undefined
    )
    assert.deepEqual(
      buildCorrection({
        ...REVIEW_FORM_DEFAULTS,
        semanticType: "PURCHASE_RECEIPT",
        amount: "500",
      }).transaction,
      { amount: 500 }
    )
    assert.equal(
      buildCorrection({ ...REVIEW_FORM_DEFAULTS, semanticType: "MARKETING" })
        .transaction,
      undefined
    )
  })

  it("fija relevancia de alertas de seguridad y códigos", () => {
    assert.equal(
      buildCorrection({
        ...REVIEW_FORM_DEFAULTS,
        semanticType: "SECURITY_ALERT",
      }).relevance,
      true
    )
    assert.equal(
      buildCorrection({ ...REVIEW_FORM_DEFAULTS, semanticType: "SECURITY_OTP" })
        .relevance,
      false
    )
  })

  it("muestra los nombres elegidos y la ausencia de dominios", () => {
    assert.match(
      describeVerificationPayload({
        semanticType: "FIN_TRANSACTION",
        routes: [],
        transaction: {
          kind: "PENDING",
          amount: 1250,
          currency: "DOP",
          direction: "DEBIT",
        },
      }),
      /Transacción · Sin dominios · Pendiente · 1250 · DOP · Débito/
    )
  })

  it("muestra la relevancia corregida junto al resto de etiquetas", () => {
    assert.equal(describeVerificationPayload({ relevance: true }), "Relevante")
    assert.match(
      describeVerificationPayload({
        relevance: false,
        semanticType: "MARKETING",
      }),
      /^No relevante · Publicidad \/ newsletter/
    )
  })

  it("señala el campo cuando la relevancia no corresponde al tipo", () => {
    const issuePaths = (patch: Partial<ReviewFormValues>): string[] => {
      const parsedForm = reviewFormSchema.safeParse({
        ...REVIEW_FORM_DEFAULTS,
        ...patch,
      })
      if (parsedForm.success) {
        assert.fail(`Esperaba un error con ${JSON.stringify(patch)}`)
      }
      return parsedForm.error.issues.map((issue) => issue.path.join("."))
    }

    assert.deepEqual(issuePaths({}), ["semanticType"])
    assert.deepEqual(
      issuePaths({ semanticType: "SECURITY_ALERT", relevance: "irrelevant" }),
      ["relevance"]
    )
    assert.deepEqual(
      issuePaths({ semanticType: "SECURITY_OTP", relevance: "relevant" }),
      ["relevance"]
    )
  })

  it("exige monto positivo, moneda ISO 4217 y cuatro dígitos de tarjeta", () => {
    const issuePaths = (patch: Partial<ReviewFormValues>): string[] => {
      const parsedForm = reviewFormSchema.safeParse({
        ...REVIEW_FORM_DEFAULTS,
        semanticType: "PURCHASE_RECEIPT",
        ...patch,
      })
      if (parsedForm.success) {
        assert.fail(`Esperaba un error con ${JSON.stringify(patch)}`)
      }
      return parsedForm.error.issues.map((issue) => issue.path.join("."))
    }

    assert.deepEqual(issuePaths({ amount: "-5" }), ["amount"])
    assert.deepEqual(issuePaths({ amount: "0" }), ["amount"])
    assert.deepEqual(issuePaths({ amount: "mucho" }), ["amount"])
    assert.deepEqual(issuePaths({ currency: "dolares" }), ["currency"])
    assert.deepEqual(issuePaths({ last4: "12" }), ["last4"])
    assert.equal(
      reviewFormSchema.safeParse({
        ...REVIEW_FORM_DEFAULTS,
        semanticType: "PURCHASE_RECEIPT",
        amount: "12.50",
        currency: " DOP ",
        last4: "4321",
      }).success,
      true
    )
  })

  it("acepta Otro con nota, la recorta y respeta su límite", () => {
    assert.deepEqual(
      buildCorrection({
        ...REVIEW_FORM_DEFAULTS,
        semanticType: "OTHER",
        notes: "  Es un aviso de mi banco  ",
      }),
      {
        verdict: "CORRECTED",
        semanticType: "OTHER",
        routes: [],
        notes: "Es un aviso de mi banco",
      }
    )
    assert.equal(
      reviewFormSchema.safeParse({
        ...REVIEW_FORM_DEFAULTS,
        semanticType: "OTHER",
        notes: "x".repeat(2001),
      }).success,
      false
    )
  })

  it("envía la transacción completa con los datos opcionales recortados", () => {
    assert.deepEqual(
      buildCorrection({
        ...REVIEW_FORM_DEFAULTS,
        semanticType: "SUBSCRIPTION_BILLING",
        relevance: "relevant",
        amount: "9.99",
        currency: " USD ",
        transactionDate: "2026-12-01",
        direction: "CREDIT",
        merchant: "  Netflix  ",
        bankReference: "  REF-1  ",
        last4: "4321",
        notes: "  cobro mensual  ",
      }),
      {
        verdict: "CORRECTED",
        semanticType: "SUBSCRIPTION_BILLING",
        routes: [],
        relevance: true,
        transaction: {
          amount: 9.99,
          currency: "USD",
          transactionDate: "2026-12-01",
          direction: "CREDIT",
          merchant: "Netflix",
          bankReference: "REF-1",
          last4: "4321",
        },
        notes: "cobro mensual",
      }
    )
  })

  it("arma la transacción con los datos que llegaron, sin inventar monto", () => {
    assert.deepEqual(
      buildCorrection({
        ...REVIEW_FORM_DEFAULTS,
        semanticType: "PURCHASE_RECEIPT",
        currency: "DOP",
        last4: "1234",
      }),
      {
        verdict: "CORRECTED",
        semanticType: "PURCHASE_RECEIPT",
        routes: [],
        transaction: { currency: "DOP", last4: "1234" },
      }
    )
  })

  it("ignora las rutas y el tipo de transacción desconocidos al describir", () => {
    assert.equal(describeVerificationPayload(null), "Sin etiquetas corregidas")
    assert.equal(
      describeVerificationPayload("texto suelto"),
      "Sin etiquetas corregidas"
    )
    assert.equal(describeVerificationPayload({}), "Sin etiquetas corregidas")
    assert.equal(
      describeVerificationPayload({ routes: ["MARTE"], semanticType: "MARTE" }),
      "Sin dominios"
    )
    assert.equal(
      describeVerificationPayload({ transaction: { kind: "MARTE" } }),
      "Transacción"
    )
  })

  it("describe la fecha, el comercio, la referencia y la tarjeta de la transacción", () => {
    assert.equal(
      describeVerificationPayload({
        semanticType: "FIN_ACCOUNT_NOTICE",
        routes: ["FINANCE", "MARTE"],
        transaction: {
          amount: 20,
          currency: "DOP",
          transactionDate: "2026-12-01",
          direction: "TRANSFER",
          merchant: "Banco",
          bankReference: "REF-2",
          last4: "9876",
        },
      }),
      "Aviso de producto financiero · Finanzas · Transacción · 20 · DOP · 2026-12-01 · Transferencia · Banco · REF-2 · •••• 9876"
    )
  })
})
