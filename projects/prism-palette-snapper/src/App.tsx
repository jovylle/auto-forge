import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

type RGB = { r: number; g: number; b: number }
type CVD = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia'

const CVD_LABELS: Record<CVD, string> = {
  normal: '通常 / NORMAL',
  protanopia: 'P型 / PROTANOPIA',
  deuteranopia: 'D型 / DEUTERANOPIA',
  tritanopia: 'T型 / TRITANOPIA',
  achromatopsia: 'A型 / ACHROMATOPSIA',
}

function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '')
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) }
}
function rgbToHex(c: RGB): string {
  const x = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  return '#' + x(c.r) + x(c.g) + x(c.b)
}
function rgbToHsl(c: RGB): { h: number; s: number; l: number } {
  const r = c.r / 255, g = c.g / 255, b = c.b / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break
      case g: h = (b - r) / d + 2; break
      case b: h = (r - g) / d + 4; break
    }
    h /= 6
  }
  return { h: h * 360, s: s * 100, l: l * 100 }
}
function hslToRgb(h: number, s: number, l: number): RGB {
  h /= 360; s /= 100; l /= 100
  if (s === 0) { const v = Math.round(l * 255); return { r: v, g: v, b: v } }
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  return {
    r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  }
}

const CVD_MATRICES: Record<CVD, number[][] | null> = {
  normal: null,
  protanopia: [[0.567, 0.433, 0], [0.558, 0.442, 0], [0, 0.242, 0.758]],
  deuteranopia: [[0.625, 0.375, 0], [0.7, 0.3, 0], [0, 0.3, 0.7]],
  tritanopia: [[0.95, 0.05, 0], [0, 0.433, 0.567], [0, 0.475, 0.525]],
  achromatopsia: null,
}
function simulateCVD(hex: string, type: CVD): string {
  const c = hexToRgb(hex)
  if (type === 'normal') return hex
  if (type === 'achromatopsia') {
    const y = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b
    return rgbToHex({ r: y, g: y, b: y })
  }
  const m = CVD_MATRICES[type]!
  const r = m[0][0] * c.r + m[0][1] * c.g + m[0][2] * c.b
  const g = m[1][0] * c.r + m[1][1] * c.g + m[1][2] * c.b
  const b = m[2][0] * c.r + m[2][1] * c.g + m[2][2] * c.b
  return rgbToHex({ r, g, b })
}

function colorDist(a: RGB, b: RGB): number {
  return Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2)
}

function sampleColors(img: HTMLImageElement, n = 8): string[] {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const max = 180
  const scale = Math.min(1, max / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  canvas.width = w; canvas.height = h
  ctx.drawImage(img, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h).data
  const counts = new Map<string, number>()
  const step = 4
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4
      const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3]
      if (a < 128) continue
      const key = `${r >> 4},${g >> 4},${b >> 4}`
      counts.set(key, (counts.get(key) || 0) + 1)
    }
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1])
  const candidates: RGB[] = sorted.slice(0, n * 4).map(([k]) => {
    const [r, g, b] = k.split(',').map((x) => (parseInt(x) << 4) + 8)
    return { r, g, b }
  })
  const out: RGB[] = []
  // top-up: relax distance if needed to reach n
  let dist = 38
  while (out.length < n && dist >= 8) {
    out.length = 0
    for (const c of candidates) {
      if (out.every((o) => colorDist(o, c) > dist)) out.push(c)
      if (out.length >= n) break
    }
    if (out.length < n) dist -= 6
  }
  if (out.length === 0) out.push({ r: 128, g: 128, b: 128 })
  return out.map(rgbToHex)
}

function generateRamp(hex: string, steps = 9): string[] {
  const hsl = rgbToHsl(hexToRgb(hex))
  const out: string[] = []
  const neutral = hsl.s < 2
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1)
    const l = 8 + t * 84
    const s = neutral ? 0 : Math.max(8, hsl.s * (0.6 + 0.4 * (1 - Math.abs(t - 0.5) * 0.6)))
    out.push(rgbToHex(hslToRgb(hsl.h, s, l)))
  }
  return out
}

const LS_KEY = 'prism-palette-snapper:v1'

export default function App() {
  const [colors, setColors] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LS_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed) && parsed.length > 0 && parsed.every((x) => typeof x === 'string' && /^#[0-9a-fA-F]{6}$/.test(x))) {
          return parsed
        }
      }
    } catch {}
    return ['#FF2E97','#22E6FF','#DFFF4F','#FF4A1C','#F3E7D6']
  })
  const [selected, setSelected] = useState<string>(colors[0] || '#FF2E97')
  const [rampSteps, setRampSteps] = useState(9)
  const [perception, setPerception] = useState<CVD>('normal')
  const [drag, setDrag] = useState(false)
  const [imgUrl, setImgUrl] = useState<string | null>(null)
  const [egg, setEgg] = useState(false)
  const [eggRain, setEggRain] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const konamiRef = useRef<string[]>([])

  useEffect(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(colors)) } catch {}
  }, [colors])
  useEffect(() => {
    if (colors.length === 0) return
    if (!colors.includes(selected)) setSelected(colors[0])
  }, [colors, selected])

  // draw preview canvas
  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')!
    const w = c.width, h = c.height
    ctx.clearRect(0, 0, w, h)
    const shown = colors.map((col) => simulateCVD(col, perception))
    // background gradient from colors
    const g = ctx.createLinearGradient(0, 0, w, h)
    shown.forEach((col, i) => g.addColorStop(i / Math.max(1, shown.length - 1), col))
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    // swatch row
    const sw = w / colors.length
    shown.forEach((col, i) => {
      ctx.fillStyle = col
      ctx.fillRect(i * sw, h * 0.55, sw, h * 0.45)
    })
  }, [colors, perception])

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return
    const url = URL.createObjectURL(file)
    setImgUrl(url)
    const img = new Image()
    img.onload = () => {
      imgRef.current = img
      const sampled = sampleColors(img, 8)
      setColors(sampled)
      setSelected(sampled[0])
      URL.revokeObjectURL(url)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      setImgUrl(null)
      imgRef.current = null
    }
    img.src = url
  }, [])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDrag(false)
    const f = e.dataTransfer.files?.[0]
    if (f) handleFile(f)
  }, [handleFile])

  // konami code easter egg
  useEffect(() => {
    const seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
    const typedRef = { current: '' }
    const handler = (e: KeyboardEvent) => {
      const k = e.key
      // typed trigger
      typedRef.current = (typedRef.current + k).slice(-6)
      if (typedRef.current.toLowerCase() === 'sakura') {
        setEgg(true); setEggRain(true); typedRef.current = ''
        setTimeout(() => setEggRain(false), 6000)
      }
      const arr = konamiRef.current
      const kk = k.length === 1 ? k.toLowerCase() : k
      if (kk === seq[arr.length]) {
        arr.push(kk)
        if (arr.length === seq.length) {
          setEgg(true)
          setEggRain(true)
          konamiRef.current = []
          setTimeout(() => setEggRain(false), 6000)
        }
      } else {
        konamiRef.current = k === seq[0] ? [k] : []
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // click logo 5 times easter egg
  const logoClicks = useRef(0)
  const onLogoClick = () => {
    logoClicks.current++
    if (logoClicks.current >= 5) {
      setEgg(true)
      setColors(['#FF2E97','#22E6FF','#DFFF4F','#FF4A1C','#F3E7D6','#07060B'])
      logoClicks.current = 0
    }
  }

  const ramp = useMemo(() => generateRamp(selected, rampSteps), [selected, rampSteps])

  const exportCSS = async () => {
    const vars = colors.map((c, i) => `  --prism-${i + 1}: ${c};`).join('\n')
    const rampVars = ramp.map((c, i) => `  --prism-ramp-${i + 1}: ${c};`).join('\n')
    const text = `:root {\n${vars}\n${rampVars}\n}`
    try {
      await navigator.clipboard.writeText(text)
      alert('CSS copied to clipboard')
    } catch {
      alert('Copy failed — clipboard unavailable')
    }
  }

  const exportJSON = () => {
    const obj = { palette: colors, ramp: { base: selected, colors: ramp } }
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'prism-palette.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const exportPNG = () => {
    const canvas = document.createElement('canvas')
    const cols = colors.length
    const cell = 80
    canvas.width = cols * cell + 40
    canvas.height = cell * 2 + 80
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#07050f'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    colors.forEach((c, i) => {
      ctx.fillStyle = c
      ctx.fillRect(20 + i * cell, 20, cell - 8, cell - 8)
      ctx.fillStyle = '#f4ecff'
      ctx.font = '10px monospace'
      ctx.fillText(c, 20 + i * cell, cell + 32)
    })
    // ramp
    ramp.forEach((c, i) => {
      ctx.fillStyle = c
      ctx.fillRect(20 + i * (canvas.width - 40) / ramp.length, cell + 50, (canvas.width - 40) / ramp.length - 2, 30)
    })
    const url = canvas.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url; a.download = 'prism-palette.png'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const removeColor = (i: number) => setColors((cs) => cs.filter((_, idx) => idx !== i))
  const addColor = () => setColors((cs) => [...cs, selected])

  return (
    <div className="min-h-screen relative">
      {/* header */}
      <header className="px-6 md:px-10 pt-6 pb-4 flex items-center justify-between border-b border-[var(--line)]">
        <div className="flex items-center gap-4">
          <button type="button" aria-label="Prism logo" onClick={onLogoClick} className="display text-2xl md:text-3xl glitch neon-m select-none">
            ◆ PRISM
          </button>
          <span className="kanji text-xs opacity-60 hidden md:inline vert">パレット・スナッパー</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="mono text-xs opacity-50 hidden md:inline">v.01 // tokyo-night</span>
        </div>
      </header>

      <main className="px-6 md:px-10 py-6 grid grid-cols-12 gap-6">
        {/* left rail */}
        <aside className="col-span-12 md:col-span-2 flex md:flex-col gap-4 md:gap-6">
          <div className="card p-4 flex-1">
            <div className="kanji text-xs neon-c mb-2">入力 / INPUT</div>
            <div
              role="button"
              tabIndex={0}
              aria-label="Upload image to sample colors"
              className={`dropzone rounded p-4 text-center cursor-pointer ${drag ? 'drag' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
              onDragLeave={() => setDrag(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInputRef.current?.click() } }}
            >
              <div className="mono text-xs opacity-70">drop image</div>
              <div className="kanji text-[10px] opacity-40 mt-1">画像をドロップ</div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              aria-label="Upload image"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
            />
            {imgUrl && (
              <canvas
                className="mt-3 w-full rounded border border-[var(--line)]"
                width={200}
                height={120}
                aria-hidden="true"
                ref={(el) => {
                  if (el && imgRef.current) {
                    const ctx = el.getContext('2d')!
                    ctx.clearRect(0, 0, el.width, el.height)
                    ctx.drawImage(imgRef.current, 0, 0, el.width, el.height)
                  }
                }}
              />
            )}
          </div>
          <div className="card p-4">
            <div className="kanji text-xs neon-c mb-2">知覚 / PERCEPTION</div>
            <div className="flex flex-col gap-1">
              {(Object.keys(CVD_LABELS) as CVD[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setPerception(k)}
                  className={`mono text-[10px] text-left px-2 py-1 rounded border ${perception === k ? 'border-[var(--cyan)] text-[var(--cyan)]' : 'border-transparent opacity-60'}`}
                >
                  {CVD_LABELS[k]}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* main */}
        <section className="col-span-12 md:col-span-7 space-y-6">
          <div className="card p-5 fade-in">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="display text-lg neon-c">SAMPLED PALETTE</div>
                <div className="kanji text-xs opacity-50">抽出色 / extracted hues</div>
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn btn-ghost px-3 py-2" onClick={addColor}>+ add</button>
              </div>
            </div>
            {colors.length === 0 ? (
              <div className="mono text-xs opacity-50 py-6 text-center">no colors — drop an image</div>
            ) : (
            <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
              {colors.map((c, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Select color ${c}`}
                    className="swatch w-full aspect-square rounded"
                    style={{ background: simulateCVD(c, perception), boxShadow: `0 0 12px ${c}55` }}
                    onClick={() => setSelected(c)}
                    title={c}
                  />
                  <span className="mono text-[9px] opacity-60">{simulateCVD(c, perception)}</span>
                  <button type="button" aria-label={`Remove ${c}`} className="mono text-[9px] opacity-40 hover:text-[var(--magenta)]" onClick={() => removeColor(i)}>×</button>
                </div>
              ))}
            </div>
            )}
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <div>
                <div className="display text-lg neon-m">GRADIENT RAMP</div>
                <div className="kanji text-xs opacity-50">グラデーション / lightness steps</div>
              </div>
              <div className="flex items-center gap-3">
                <label htmlFor="ramp-steps" className="mono text-xs opacity-60">steps</label>
                <input
                  id="ramp-steps"
                  type="range" min={5} max={12} value={rampSteps}
                  onChange={(e) => setRampSteps(parseInt(e.target.value))}
                  className="accent-[var(--magenta)]"
                  aria-label="Ramp steps"
                />
                <span className="mono text-xs">{rampSteps}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <span className="mono text-xs opacity-60">base</span>
              <div className="w-8 h-8 rounded border border-white/30" style={{ background: selected }} />
              <span className="mono text-xs">{selected}</span>
            </div>
            <div className="flex rounded overflow-hidden border border-[var(--line)]">
              {ramp.map((c, i) => (
                <div key={i} className="ramp-bar flex-1" style={{ background: c }} title={c} />
              ))}
            </div>
            <div className="flex mt-2">
              {ramp.map((c, i) => (
                <div key={i} className="flex-1 mono text-[8px] opacity-50 text-center truncate">{c}</div>
              ))}
            </div>
            {/* live perception preview */}
            <div className="mt-4 card p-3 card-cyan">
              <div className="mono text-xs neon-c mb-2">LIVE PERCEPTION // {CVD_LABELS[perception]}</div>
              <div className="flex gap-1">
                {ramp.map((c, i) => (
                  <div key={i} className="flex-1 h-10 rounded-sm" style={{ background: simulateCVD(c, perception) }} />
                ))}
              </div>
            </div>
          </div>

          <div className="card p-5">
            <div className="display text-lg neon-c mb-1">PREVIEW CANVAS</div>
            <div className="kanji text-xs opacity-50 mb-3">ライブプレビュー</div>
            <canvas ref={canvasRef} width={640} height={220} className="w-full rounded border border-[var(--line)]" aria-hidden="true" />
          </div>
        </section>

        {/* right rail */}
        <aside className="col-span-12 md:col-span-3 space-y-6">
          <div className="card p-5">
            <div className="display text-lg neon-m mb-1">EXPORT</div>
            <div className="kanji text-xs opacity-50 mb-3">書き出し</div>
            <div className="flex flex-col gap-2">
              <button type="button" className="btn btn-m px-4 py-3" onClick={exportCSS}>copy css</button>
              <button type="button" className="btn btn-c px-4 py-3" onClick={exportJSON}>export json</button>
              <button type="button" className="btn btn-ghost px-4 py-3" onClick={exportPNG}>export png</button>
            </div>
          </div>

          <div className="card p-5">
            <div className="display text-sm neon-c mb-2">PERCEPTION PREVIEW</div>
            <div className="kanji text-xs opacity-50 mb-3">色覚シミュレーション</div>
            <div className="grid grid-cols-2 gap-2">
              {colors.slice(0, 6).map((c, i) => (
                <div key={i} className="space-y-1">
                  <div className="h-8 rounded" style={{ background: c }} />
                  <div className="h-8 rounded" style={{ background: simulateCVD(c, perception) }} />
                </div>
              ))}
            </div>
            <div className="mono text-[9px] opacity-50 mt-2">top: original / bottom: {perception}</div>
          </div>

          <div className="card p-5">
            <div className="display text-sm neon-m mb-2">SHORTCUTS</div>
            <div className="kanji text-xs opacity-50 mb-2">ヒント</div>
            <ul className="mono text-[10px] space-y-1 opacity-70">
              <li>↑↑↓↓←→←→BA → neon rain</li>
              <li>click ◆ PRISM 5× → tokyo palette</li>
              <li>drag image to sample</li>
            </ul>
          </div>
        </aside>
      </main>

      {egg && (
        <div className="fixed bottom-6 right-6 z-[9999] card p-4 max-w-xs fade-in">
          <div className="display text-sm neon-m">SECRET UNLOCKED</div>
          <div className="kanji text-xs opacity-60 mt-1">隠しモード解放</div>
          <p className="mono text-[10px] mt-2 opacity-70">neon rain engaged. the prism sees you.</p>
          <button type="button" className="btn btn-ghost px-3 py-1 mt-2" onClick={() => setEgg(false)}>close</button>
        </div>
      )}

      {eggRain && (
        <div className="egg-overlay">
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              className="raindrop"
              style={{ left: `${(i * 3.3) % 100}%`, animationDelay: `${(i * 0.07) % 1.4}s`, animationDuration: `${1.2 + (i % 5) * 0.15}s` }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
