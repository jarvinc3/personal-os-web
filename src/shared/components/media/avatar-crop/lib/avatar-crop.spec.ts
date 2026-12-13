import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  AVATAR_CROP_OUTPUT_SIZE,
  AVATAR_CROP_ZOOM_MAX,
  AVATAR_CROP_ZOOM_MIN,
  AVATAR_CROP_ZOOM_STEP,
  canZoomAvatar,
  clampAvatarZoom,
  croppedAvatarFileName,
  nextAvatarZoom,
  resolveAvatarOutputSide,
} from "./avatar-crop"

describe("clampAvatarZoom", () => {
  it("deja el zoom dentro de los límites del pellizco", () => {
    assert.equal(clampAvatarZoom(2), 2)
    assert.equal(clampAvatarZoom(0.2), AVATAR_CROP_ZOOM_MIN)
    assert.equal(clampAvatarZoom(9), AVATAR_CROP_ZOOM_MAX)
  })

  it("trata un zoom imposible como el encaje de la foto", () => {
    assert.equal(clampAvatarZoom(Number.NaN), AVATAR_CROP_ZOOM_MIN)
    assert.equal(
      clampAvatarZoom(Number.POSITIVE_INFINITY),
      AVATAR_CROP_ZOOM_MIN
    )
  })
})

describe("nextAvatarZoom", () => {
  it("amplía en un paso desde el encaje", () => {
    assert.equal(
      nextAvatarZoom({ zoom: 1, delta: AVATAR_CROP_ZOOM_STEP }),
      1 + AVATAR_CROP_ZOOM_STEP
    )
  })

  it("no pasa del máximo ni del mínimo", () => {
    assert.equal(
      nextAvatarZoom({ zoom: AVATAR_CROP_ZOOM_MAX, delta: 1 }),
      AVATAR_CROP_ZOOM_MAX
    )
    assert.equal(
      nextAvatarZoom({ zoom: AVATAR_CROP_ZOOM_MIN, delta: -1 }),
      AVATAR_CROP_ZOOM_MIN
    )
  })
})

describe("canZoomAvatar", () => {
  it("avisa cuando ya no se puede ampliar más", () => {
    assert.equal(canZoomAvatar({ zoom: AVATAR_CROP_ZOOM_MAX, delta: 1 }), false)
    assert.equal(
      canZoomAvatar({
        zoom: AVATAR_CROP_ZOOM_MAX - AVATAR_CROP_ZOOM_STEP,
        delta: 1,
      }),
      true
    )
  })

  it("avisa cuando ya está encajada y no se puede alejar más", () => {
    assert.equal(
      canZoomAvatar({ zoom: AVATAR_CROP_ZOOM_MIN, delta: -1 }),
      false
    )
  })
})

describe("resolveAvatarOutputSide", () => {
  it("usa el menor lado del área recortada", () => {
    const side = resolveAvatarOutputSide({
      x: 0,
      y: 10,
      width: 400,
      height: 380,
    })

    assert.equal(side, 380)
  })

  it("no amplía una foto más pequeña que el avatar", () => {
    const side = resolveAvatarOutputSide({
      x: 0,
      y: 0,
      width: 96,
      height: 96,
    })

    assert.equal(side, 96)
  })

  it("no pasa del tamaño de avatar aunque el recorte sea enorme", () => {
    const side = resolveAvatarOutputSide({
      x: 0,
      y: 0,
      width: 3000,
      height: 4000,
    })

    assert.equal(side, AVATAR_CROP_OUTPUT_SIZE)
  })

  it("rechaza un área sin píxeles en vez de inventar un tamaño", () => {
    assert.throws(
      () => resolveAvatarOutputSide({ x: 0, y: 0, width: 0, height: 0 }),
      /Área de recorte inválida/
    )
  })
})

describe("croppedAvatarFileName", () => {
  it("conserva el nombre de la foto y pasa a PNG", () => {
    assert.equal(croppedAvatarFileName("retrato.jpeg"), "retrato.png")
    assert.equal(croppedAvatarFileName("mi foto.JPG"), "mi foto.png")
    assert.equal(croppedAvatarFileName("foto.tar.jpeg"), "foto.tar.png")
  })

  it("quita la ruta del nombre que llega del sistema", () => {
    assert.equal(croppedAvatarFileName("C:\\fotos\\perfil.jpg"), "perfil.png")
  })

  it("llama avatar al archivo cuando no trae un nombre útil", () => {
    assert.equal(croppedAvatarFileName(""), "avatar.png")
    assert.equal(croppedAvatarFileName(".gitkeep"), "avatar.png")
    assert.equal(croppedAvatarFileName("   "), "avatar.png")
  })
})
