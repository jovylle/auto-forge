export type Glyph = 'thorn' | 'bloom' | 'circuit' | 'eye'

export interface SealCfg {
  seed: number
  hue: number
  glyph: Glyph
  rings: number
}

export const GLYPHS: { id: Glyph; label: string; mark: string }[] = [
  { id: 'thorn', label: 'THORN', mark: '✦' },
  { id: 'bloom', label: 'BLOOM', mark: '❋' },
  { id: 'circuit', label: 'CIRCUIT', mark: '⌗' },
  { id: 'eye', label: 'EYE', mark: '◉' },
]

export const TAU = Math.PI * 2

export function mulberry32(a: number) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function sealCode(cfg: SealCfg) {
  return ((cfg.seed >>> 0) % 46655).toString(36).toUpperCase().padStart(3, '0') + '-' + cfg.glyph.slice(0, 2).toUpperCase()
}

export function palette(hue: number) {
  const h = ((hue % 360) + 360) % 360
  return {
    a: `hsl(${h} 100% 64%)`,
    b: `hsl(${(h + 196) % 360} 96% 66%)`,
    c: `hsl(${(h + 48) % 360} 100% 72%)`,
    dim: `hsl(${h} 80% 58% / 0.28)`,
  }
}

export function randomCfg(prev?: SealCfg): SealCfg {
  return {
    seed: Math.floor(Math.random() * 2 ** 31),
    hue: Math.floor(Math.random() * 360),
    glyph: GLYPHS[Math.floor(Math.random() * GLYPHS.length)].id,
    rings: prev?.rings ?? 2,
  }
}

function circleText(
  ctx: CanvasRenderingContext2D,
  text: string,
  radius: number,
  color: string,
  size: number,
) {
  ctx.save()
  ctx.fillStyle = color
  ctx.font = `500 ${Math.max(6, Math.round(size * 0.016))}px "JetBrains Mono", ui-monospace, monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const step = TAU / text.length
  for (let i = 0; i < text.length; i++) {
    ctx.save()
    ctx.rotate(i * step)
    ctx.translate(0, -radius)
    ctx.fillText(text[i], 0, 0)
    ctx.restore()
  }
  ctx.restore()
}

export function drawSeal(
  ctx: CanvasRenderingContext2D,
  size: number,
  cfg: SealCfg,
  rot: number,
  now: number,
  pulses: { t0: number }[] = [],
) {
  const S = size
  const c = S / 2
  const p = palette(cfg.hue)
  const rnd = mulberry32(cfg.seed || 1)
  const code = sealCode(cfg)

  ctx.clearRect(0, 0, S, S)
  ctx.save()

  // plate
  const plate = ctx.createRadialGradient(c * 0.9, c * 0.8, S * 0.04, c, c, S * 0.7)
  plate.addColorStop(0, '#171024')
  plate.addColorStop(0.55, '#0b0714')
  plate.addColorStop(1, '#06040c')
  ctx.fillStyle = plate
  ctx.fillRect(0, 0, S, S)

  // micro grid
  ctx.globalAlpha = 0.22
  ctx.strokeStyle = 'hsl(270 40% 60% / 0.22)'
  ctx.lineWidth = 1
  for (let i = 0; i <= S; i += 30) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, S)
    ctx.moveTo(0, i)
    ctx.lineTo(S, i)
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  // ambient aura
  const aura = ctx.createRadialGradient(c, c, S * 0.08, c, c, S * 0.5)
  aura.addColorStop(0, p.dim)
  aura.addColorStop(1, 'hsl(270 60% 50% / 0)')
  ctx.fillStyle = aura
  ctx.fillRect(0, 0, S, S)

  ctx.translate(c, c)
  ctx.rotate(rot)

  // outer rotating dashed rings
  ctx.save()
  ctx.strokeStyle = p.a
  ctx.globalAlpha = 0.55
  ctx.lineWidth = 1.2
  ctx.setLineDash([2, 10])
  ctx.beginPath()
  ctx.arc(0, 0, S * 0.455, 0, TAU)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  // ticks
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * TAU
    const long = i % 8 === 0
    const r1 = S * 0.418
    const r2 = r1 - (long ? S * 0.034 : S * 0.015)
    ctx.strokeStyle = long ? p.c : 'hsl(270 45% 65% / 0.5)'
    ctx.lineWidth = long ? 2 : 1
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1)
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2)
    ctx.stroke()
  }

  // engraved circular text (fixed orientation, reads around)
  ctx.save()
  ctx.rotate(-rot * 0.35)
  circleText(
    ctx,
    `LARKSPUR SEAL SALON · GLYPH ${code} · NOT VALID WITHOUT LIGHT · `.repeat(3),
    S * 0.475,
    'hsl(52 30% 82% / 0.72)',
    S,
  )
  ctx.restore()

  // main rings
  const rings = Math.min(4, Math.max(1, cfg.rings))
  for (let k = 0; k < rings; k++) {
    ctx.beginPath()
    ctx.arc(0, 0, S * (0.37 - k * 0.028), 0, TAU)
    ctx.strokeStyle = k % 2 === 0 ? p.b : 'hsl(280 50% 70% / 0.45)'
    ctx.globalAlpha = 0.75 - k * 0.1
    ctx.lineWidth = k === 0 ? 2 : 1
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  // glyph band
  const n = 6 + rings * 4
  const baseR = S * 0.315
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rnd() * 0.05
    const accent = i % 3 === 0 ? p.c : i % 3 === 1 ? p.a : p.b
    ctx.save()
    ctx.rotate(a)
    ctx.translate(0, -baseR)
    ctx.strokeStyle = accent
    ctx.fillStyle = accent
    ctx.lineWidth = 2
    ctx.shadowColor = accent
    ctx.shadowBlur = 12
    const s = 0.9 + rnd() * 0.35

    if (cfg.glyph === 'thorn') {
      ctx.beginPath()
      ctx.moveTo(0, -S * 0.03 * s)
      ctx.lineTo(S * 0.018 * s, -S * 0.085 * s)
      ctx.lineTo(S * 0.006 * s, -S * 0.068 * s)
      ctx.lineTo(S * 0.028 * s, -S * 0.14 * s)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, S * 0.012, 2.4, 0, TAU)
      ctx.fill()
    } else if (cfg.glyph === 'bloom') {
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(S * 0.055 * s, -S * 0.03, S * 0.05 * s, -S * 0.11, 0, -S * 0.13 * s)
      ctx.bezierCurveTo(-S * 0.05 * s, -S * 0.11, -S * 0.055 * s, -S * 0.03, 0, 0)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, -S * 0.062, 2.2, 0, TAU)
      ctx.fill()
    } else if (cfg.glyph === 'circuit') {
      const w = S * 0.022 * s
      const len = S * (0.07 + (i % 4) * 0.024) * s
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(0, -len * 0.55)
      ctx.lineTo(w, -len * 0.55)
      ctx.lineTo(w, -len)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(w, -len, 2.6, 0, TAU)
      ctx.fill()
      ctx.globalAlpha = 0.5
      ctx.fillRect(-w * 0.35, -S * 0.022, w * 0.7, w * 0.7)
      ctx.globalAlpha = 1
    } else {
      const ew = S * 0.042 * s
      const eh = S * 0.024 * s
      ctx.beginPath()
      ctx.moveTo(-ew, 0)
      ctx.quadraticCurveTo(0, -eh * 1.7, ew, 0)
      ctx.quadraticCurveTo(0, eh * 1.7, -ew, 0)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 0, eh * 0.5, 0, TAU)
      ctx.fill()
    }
    ctx.restore()
  }

  // inner collar
  ctx.setLineDash([1, 6])
  ctx.lineWidth = 1
  ctx.strokeStyle = 'hsl(50 40% 85% / 0.5)'
  ctx.beginPath()
  ctx.arc(0, 0, S * 0.175, 0, TAU)
  ctx.stroke()
  ctx.setLineDash([])

  // core hexagon
  const hexR = S * 0.135
  ctx.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU - Math.PI / 2
    const x = Math.cos(a) * hexR
    const y = Math.sin(a) * hexR
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fillStyle = 'hsl(268 45% 8% / 0.9)'
  ctx.fill()
  ctx.strokeStyle = p.a
  ctx.shadowColor = p.a
  ctx.shadowBlur = 22
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.shadowBlur = 0

  // core type
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'hsl(50 40% 94% / 0.55)'
  ctx.font = '500 7px "JetBrains Mono", ui-monospace, monospace'
  ctx.letterSpacing = '2px'
  ctx.fillText('LARKSPUR', 0, -S * 0.038)
  ctx.fillStyle = p.c
  ctx.font = '700 27px "JetBrains Mono", ui-monospace, monospace'
  ctx.shadowColor = p.c
  ctx.shadowBlur = 16
  ctx.fillText(code.split('-')[0], 0, S * 0.005)
  ctx.shadowBlur = 0
  ctx.letterSpacing = '0px'
  ctx.fillStyle = 'hsl(50 40% 90% / 0.7)'
  ctx.font = '500 7px "JetBrains Mono", ui-monospace, monospace'
  ctx.fillText('HOLO SEAL', 0, S * 0.045)

  // orbit spark
  const orbit = now * 0.0004
  for (let i = 0; i < 3; i++) {
    const a = orbit + (i / 3) * TAU
    const rr = S * 0.395
    ctx.beginPath()
    ctx.fillStyle = [p.a, p.c, p.b][i]
    ctx.shadowColor = ctx.fillStyle
    ctx.shadowBlur = 14
    ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 2.6, 0, TAU)
    ctx.fill()
  }
  ctx.shadowBlur = 0

  // stamp pulses
  for (const pulse of pulses) {
    const age = (now - pulse.t0) / 1000
    if (age < 0 || age > 1.1) continue
    const e = age / 1.1
    ctx.beginPath()
    ctx.globalAlpha = (1 - e) * 0.8
    ctx.strokeStyle = p.c
    ctx.lineWidth = 3 - e * 2
    ctx.arc(0, 0, S * (0.2 + e * 0.26), 0, TAU)
    ctx.stroke()
    ctx.beginPath()
    ctx.globalAlpha = (1 - e) * 0.35
    ctx.arc(0, 0, S * (0.18 + e * 0.4), 0, TAU)
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  ctx.restore()

  // frame corner marks (fixed, unrotated)
  ctx.strokeStyle = 'hsl(50 40% 90% / 0.3)'
  ctx.lineWidth = 1
  const m = S * 0.035
  const pad = S * 0.03
  ctx.beginPath()
  ctx.moveTo(pad, pad + m)
  ctx.lineTo(pad, pad)
  ctx.lineTo(pad + m, pad)
  ctx.moveTo(S - pad - m, S - pad)
  ctx.lineTo(S - pad, S - pad)
  ctx.lineTo(S - pad, S - pad - m)
  ctx.stroke()
}
