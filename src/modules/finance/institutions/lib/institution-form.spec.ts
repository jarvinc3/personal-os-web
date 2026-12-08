import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import {
  institutionSchema,
  toInstitutionFormValues,
} from "./institution-form.ts"

const validInstitution = {
  name: "Banco",
  color: "",
  country: "",
  type: "bank" as const,
  shortName: "",
  sortOrder: "",
  domain: "",
}

const savedInstitution: FinanceInstitution = {
  id: "institution-1",
  name: "Banreservas",
  type: "credit_union",
  shortName: null,
  sortOrder: 3,
  domain: null,
  color: null,
  logoUrl: null,
  country: null,
  isActive: true,
}

describe("institutionSchema", () => {
  it("accepts a known institution type", () => {
    assert.equal(institutionSchema.safeParse(validInstitution).success, true)
  })

  it("rejects an unknown institution type", () => {
    assert.equal(
      institutionSchema.safeParse({ ...validInstitution, type: "unknown" })
        .success,
      false
    )
  })
})

describe("toInstitutionFormValues", () => {
  it("arranca el alta con los valores del correo que llegaron", () => {
    const values = toInstitutionFormValues(null, {
      name: "Banco del correo",
      color: "#123456",
      country: "CO",
      type: "digital_wallet",
      shortName: "BC",
      sortOrder: "7",
      domain: "banco.co",
    })

    assert.deepEqual(values, {
      name: "Banco del correo",
      color: "#123456",
      country: "CO",
      type: "digital_wallet",
      shortName: "BC",
      sortOrder: "7",
      domain: "banco.co",
    })
  })

  it("arranca el alta en blanco con el país y el tipo por defecto", () => {
    const values = toInstitutionFormValues(null)

    assert.deepEqual(values, {
      name: "",
      color: "",
      country: "DO",
      type: "bank",
      shortName: "",
      sortOrder: "0",
      domain: "",
    })
  })

  it("en la edición manda lo guardado y el correo solo rellena lo vacío", () => {
    const values = toInstitutionFormValues(savedInstitution, {
      name: "Nombre del correo",
      color: "#abcdef",
      country: "PA",
      shortName: "BR",
      domain: "bhd.com.do",
    })

    assert.deepEqual(values, {
      name: "Banreservas",
      color: "#abcdef",
      country: "PA",
      type: "credit_union",
      shortName: "BR",
      sortOrder: "3",
      domain: "bhd.com.do",
    })
  })

  it("usa el orden del correo cuando la institución no tiene uno", () => {
    const values = toInstitutionFormValues(
      { ...savedInstitution, sortOrder: undefined },
      { sortOrder: "7" }
    )

    assert.equal(values.sortOrder, "7")
  })

  it("respeta los datos guardados de la institución cuando los tiene", () => {
    const values = toInstitutionFormValues(
      {
        ...savedInstitution,
        color: "#123456",
        country: "CO",
        shortName: "BHD",
        type: "bank",
        domain: "bhd.com.do",
      },
      { color: "#abcdef", country: "PA", shortName: "BR", domain: "otro.do" }
    )

    assert.deepEqual(values, {
      name: "Banreservas",
      color: "#123456",
      country: "CO",
      type: "bank",
      shortName: "BHD",
      sortOrder: "3",
      domain: "bhd.com.do",
    })
  })

  it("usa el tipo del correo cuando la institución no tiene uno", () => {
    const values = toInstitutionFormValues(
      { ...savedInstitution, type: undefined },
      { type: "digital_wallet" }
    )

    assert.equal(values.type, "digital_wallet")
  })

  it("convierte el orden guardado a texto para el formulario", () => {
    const values = toInstitutionFormValues({
      ...savedInstitution,
      sortOrder: 12,
    })

    assert.equal(values.sortOrder, "12")
  })
})
