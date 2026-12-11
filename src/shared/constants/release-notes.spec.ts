import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { describe, it } from "node:test"

import { compareReleaseVersions } from "@/src/shared/lib/release-notes-format"

import { LATEST_RELEASE_VERSION, RELEASE_NOTES } from "./release-notes"

/** La raíz del repo queda tres carpetas arriba de este archivo. */
const PACKAGE_JSON_URL = new URL("../../../package.json", import.meta.url)

function releaseNoteVersions(): readonly string[] {
  return RELEASE_NOTES.map((entry) => entry.version)
}

function packageVersion(): string {
  const manifest = JSON.parse(readFileSync(PACKAGE_JSON_URL, "utf8")) as {
    version: string
  }
  return manifest.version
}

describe("RELEASE_NOTES", () => {
  it("no repite una versión", () => {
    const versions = releaseNoteVersions()
    const repeated = versions.filter(
      (version, index) => versions.indexOf(version) !== index
    )

    assert.deepEqual(
      repeated,
      [],
      `Versiones repetidas: ${repeated.join(", ")}`
    )
  })

  it("va de la versión más nueva a la más vieja", () => {
    const versions = releaseNoteVersions()
    const outOfOrder = versions.slice(1).filter((version, index) => {
      return compareReleaseVersions(versions[index], version) <= 0
    })

    assert.deepEqual(outOfOrder, [], `Fuera de orden: ${outOfOrder.join(", ")}`)
  })

  it("empieza en la versión de package.json", () => {
    assert.equal(LATEST_RELEASE_VERSION, packageVersion())
  })
})
