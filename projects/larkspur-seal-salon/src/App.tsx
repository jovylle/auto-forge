import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { drawSeal, GLYPHS, randomCfg, sealCode, type Glyph, type SealCfg } from './lib/seal'

const LS_LEDGER = 'larkspur.ledger.v1'
const LS_MUTE = 'larkspur.mute.v1'

interface Impression {
  id: string
  cfg: SealCfg
  at: number
}

function parseHash(): SealCfg | null {
  const h = window.location.hash.replace(/^#/, '')
  if (!h) return null
  const q = new URLSearchParams(h)
  const seed = Number(q.get('s'))
  const hue = Number(q.get('h'))
  const g = q.get('g') ?? ''
  const rings = Number(q.get('r'))
  if (!Number.isFinite(seed) || !seed) return null
  const glyph = GLYPHS.find((x) => x.id === g)?.id ?? 'thorn'
  return {
    seed: seed >>> 0,
    hue: Number.isFinite(hue) ? ((hue % 360) + 360) % 360 : 78,
    glyph: glyph as Glyph,
    rings: Number.isFinite(rings) ? Math.min(4, Math.max(1, rings)) : 2,
  }
}

function cfgHash(cfg: SealCfg) {
  return `#s=${cfg.seed}&h=${Math.round(cfg.hue)}&g=${cfg.glyph}&r=${cfg.rings}`
}

// sync conversion keeps the user gesture alive for navigator.share on Safari
function fileFromCanvas(canvas: HTMLCanvasElement, name: string) {
  const bin = atob(canvas.toDataURL('image/png').split(',')[1])
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new File([bytes], name, { type: 'image/png' })
}

const initial: SealCfg = { seed: 917423, hue: 78, glyph: 'bloom', rings: 2 }

function loadLedger(): Impression[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(LS_LEDGER) ?? '[]')
    if (!Array.isArray(raw)) return []
    return raw
      .filter((x): x is Impression => {
        const imp = x as Impression
        const c = imp?.cfg
        return (
          !!c &&
          Number.isFinite(c.seed) &&
          Number.isFinite(c.hue) &&
          Number.isFinite(c.rings) &&
          GLYPHS.some((g) => g.id === c.glyph) &&
          typeof imp.id === 'string' &&
          Number.isFinite(imp.at)
        )
      })
      .slice(0, 14)
  } catch {
    return []
  }
}

export default function App() {
  const [cfg, setCfg] = useState<SealCfg>(() => parseHash() ?? initial)
  const [ledger, setLedger] = useState<Impression[]>(loadLedger)
  const [count, setCount] = useState(() => {
    try {
      return Number(localStorage.getItem('larkspur.count.v1')) || 0
    } catch {
      return 0
    }
  })
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem(LS_MUTE) === '1'
    } catch {
      return false
    }
  })
  const [spin, setSpin] = useState(true)
  const [toast, setToast] = useState('')
  const [flash, setFlash] = useState(false)

  const cfgRef = useRef(cfg)
  cfgRef.current = cfg
  const spinRef = useRef(spin)
  spinRef.current = spin
  const mutedRef = useRef(muted)
  mutedRef.current = muted
  const scrollRef = useRef(0)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const rotRef = useRef(0)
  const pulsesRef = useRef<{ t0: number }[]>([])
  const sizeRef = useRef(560)
  const dprRef = useRef(1)
  const visibleRef = useRef(true)
  const dragRef = useRef({ down: false, moved: 0, x: 0, rot: 0 })
  const toastTimer = useRef<number | null>(null)
  const audioRef = useRef<AudioContext | null>(null)
  const reduced = useMemo(
    () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  const say = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2600)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(LS_LEDGER, JSON.stringify(ledger.slice(0, 14)))
      localStorage.setItem('larkspur.count.v1', String(count))
      localStorage.setItem(LS_MUTE, muted ? '1' : '0')
    } catch {
      /* storage unavailable — session still works */
    }
  }, [ledger, count, muted])

  // scroll chrome
  useEffect(() => {
    const root = document.documentElement
    let queued = false
    const apply = () => {
      queued = false
      const max = root.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      scrollRef.current = p
      root.style.setProperty('--p', p.toFixed(4))
    }
    const onScroll = () => {
      if (!queued) {
        queued = true
        requestAnimationFrame(apply)
      }
    }
    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // share links opened in an already-running tab re-forge immediately
  useEffect(() => {
    const onHash = () => {
      const next = parseHash()
      if (next) {
        setCfg(next)
        rotRef.current = 0
      }
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // keep the address bar shareable as the seal changes
  useEffect(() => {
    const h = cfgHash(cfg)
    if (window.location.hash !== h) window.history.replaceState(null, '', h)
  }, [cfg])

  // reveal on scroll
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-reveal]'))
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('is-in')),
      { threshold: 0.18, rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // seal render loop
  useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    dprRef.current = Math.min(2, window.devicePixelRatio || 1)
    cv.width = Math.round(sizeRef.current * dprRef.current)
    cv.height = cv.width

    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width)
      if (!w) return
      sizeRef.current = w
      dprRef.current = Math.min(2, window.devicePixelRatio || 1)
      cv.width = Math.round(w * dprRef.current)
      cv.height = cv.width
    })
    if (stageRef.current) ro.observe(stageRef.current)

    const io = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting
    }, { rootMargin: '160px' })
    io.observe(cv)

    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(48, now - last)
      last = now
      if (spinRef.current && !dragRef.current.down && !reduced) rotRef.current += dt * 0.00009
      if (visibleRef.current) {
        ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0)
        drawSeal(ctx, sizeRef.current, cfgRef.current, rotRef.current + (reduced ? 0 : scrollRef.current * 2.1), now, pulsesRef.current)
      }
      pulsesRef.current = pulsesRef.current.filter((p) => now - p.t0 < 1200)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [reduced])

  const ping = useCallback(() => {
    if (mutedRef.current) return
    try {
      const AC = window.AudioContext
      audioRef.current ??= new AC()
      const ac = audioRef.current
      const o = ac.createOscillator()
      const g = ac.createGain()
      o.type = 'triangle'
      o.frequency.setValueAtTime(620, ac.currentTime)
      o.frequency.exponentialRampToValueAtTime(180, ac.currentTime + 0.16)
      g.gain.setValueAtTime(0.06, ac.currentTime)
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.22)
      o.connect(g).connect(ac.destination)
      o.start()
      o.stop(ac.currentTime + 0.24)
    } catch {
      /* audio optional */
    }
  }, [])

  const stamp = useCallback(() => {
    const snap = { ...cfgRef.current }
    pulsesRef.current.push({ t0: performance.now() })
    setCount((c) => c + 1)
    setLedger((prev) =>
      [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, cfg: snap, at: Date.now() }, ...prev].slice(0, 14),
    )
    ping()
    say(`IMPRESSION LOGGED · ${sealCode(snap)}`)
  }, [ping, say])

  const reroll = useCallback(() => {
    const next = randomCfg(cfgRef.current)
    setCfg(next)
    pulsesRef.current.push({ t0: performance.now() })
    say(`WALK-IN FORGED · GLYPH ${sealCode(next)}`)
  }, [say])

  const onStageKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      stamp()
    }
  }

  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragRef.current = { down: true, moved: 0, x: e.clientX, rot: rotRef.current }
  }
  const onMove = (e: React.PointerEvent) => {
    if (!dragRef.current.down) return
    const dx = e.clientX - dragRef.current.x
    dragRef.current.moved = Math.max(dragRef.current.moved, Math.abs(dx))
    rotRef.current = dragRef.current.rot + dx * 0.012
  }
  const onUp = (e: React.PointerEvent) => {
    if (!dragRef.current.down) return
    const tapped = dragRef.current.moved < 7
    dragRef.current.down = false
    if (tapped) stamp()
    else say('SEAL ROTATED · PULL THE PRESS TO STAMP')
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }

  const onCancel = () => {
    dragRef.current.down = false
  }

  const setPart = <K extends keyof SealCfg>(k: K, v: SealCfg[K]) => setCfg((c) => ({ ...c, [k]: v }))

  const buildExport = useCallback((): HTMLCanvasElement | null => {
    const out = document.createElement('canvas')
    out.width = 1080
    out.height = 1350
    const ctx = out.getContext('2d')
    if (!ctx) return null
    const code = sealCode(cfg)
    ctx.fillStyle = '#0E0A16'
    ctx.fillRect(0, 0, 1080, 1350)

    // framing grid
    ctx.strokeStyle = 'rgba(241,234,218,0.06)'
    ctx.lineWidth = 1
    for (let i = 0; i < 1080; i += 60) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, 1350)
      ctx.stroke()
    }
    for (let i = 0; i < 1350; i += 60) {
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(1080, i)
      ctx.stroke()
    }

    ctx.fillStyle = '#B9F227'
    ctx.font = '500 20px "JetBrains Mono", monospace'
    ctx.fillText('LARKSPUR SEAL SALON', 80, 96)
    ctx.textAlign = 'right'
    ctx.fillStyle = 'rgba(241,234,218,0.55)'
    ctx.font = '500 18px "JetBrains Mono", monospace'
    ctx.fillText(`GLYPH ${code}`, 1000, 96)
    ctx.textAlign = 'left'

    ctx.strokeStyle = 'rgba(241,234,218,0.2)'
    ctx.beginPath()
    ctx.moveTo(80, 126)
    ctx.lineTo(1000, 126)
    ctx.stroke()

    // seal plate
    const seal = document.createElement('canvas')
    seal.width = 760
    seal.height = 760
    const sctx = seal.getContext('2d')
    if (!sctx) return null
    drawSeal(sctx, 760, cfg, 0, performance.now(), [])

    ctx.save()
    ctx.shadowColor = `hsla(${cfg.hue} 100% 60% / 0.35)`
    ctx.shadowBlur = 90
    ctx.drawImage(seal, 160, 196, 760, 760)
    ctx.restore()

    ctx.fillStyle = '#F1EADA'
    ctx.font = 'italic 400 56px "Instrument Serif", Georgia, serif'
    ctx.fillText('Sealed after hours.', 80, 1086)
    ctx.fillStyle = 'rgba(241,234,218,0.6)'
    ctx.font = '400 20px "JetBrains Mono", monospace'
    ctx.fillText('FORGED IN THE LARKSPUR DISTRICT · NOT VALID WITHOUT LIGHT', 80, 1132)

    ctx.fillStyle = '#B9F227'
    ctx.font = '500 18px "JetBrains Mono", monospace'
    ctx.fillText(`SEAL ${code}`, 80, 1236)
    ctx.fillStyle = 'rgba(241,234,218,0.5)'
    ctx.fillText(window.location.host + window.location.pathname, 80, 1266)

    return out
  }, [cfg])

  const download = useCallback(async () => {
    const out = buildExport()
    if (!out) return
    out.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `larkspur-seal-${sealCode(cfg)}.png`
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 4000)
      setFlash(true)
      window.setTimeout(() => setFlash(false), 750)
      say(`SEALED · PNG SAVED AS ${a.download}`)
    }, 'image/png')
  }, [buildExport, cfg, say])

  const copyLink = useCallback(async () => {
    const url = window.location.origin + window.location.pathname + cfgHash(cfg)
    try {
      await navigator.clipboard.writeText(url)
      say('SHARE LINK COPIED · CONFIG EMBEDDED')
    } catch {
      say('COPY BLOCKED · LINK IS ' + url)
    }
  }, [cfg, say])

  const share = useCallback(async () => {
    const out = buildExport()
    try {
      const file = out ? fileFromCanvas(out, `larkspur-seal-${sealCode(cfg)}.png`) : null
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Larkspur Seal Salon',
          text: `Holo-seal ${sealCode(cfg)} — forged after hours.`,
        })
        say('SEAL SHARED')
      } else {
        await copyLink()
      }
    } catch {
      /* user dismissed the share sheet */
    }
  }, [buildExport, cfg, say, copyLink])

  const restore = (imp: Impression) => {
    setCfg(imp.cfg)
    rotRef.current = 0
    pulsesRef.current.push({ t0: performance.now() })
    say(`RECALLED ${sealCode(imp.cfg)} FROM THE LEDGER`)
    document.getElementById('forge')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const time = (t: number) =>
    new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })

  return (
    <div className="shell">
      <div className="scan" aria-hidden="true" />

      <header className="topbar">
        <a className="brand" href="#top" aria-label="Larkspur Seal Salon home">
          <span className="brand-dot" aria-hidden="true" />
          LARKSPUR<span className="brand-thin">/SEAL SALON</span>
        </a>
        <nav className="navlinks" aria-label="Sections">
          <a href="#forge">FORGE</a>
          <a href="#ledger">LEDGER</a>
          <a href="#export">EXPORT</a>
        </nav>
        <div className="topmeta">
          <span className="openpill" aria-hidden="true">● OPEN</span>
          <button
            className="ghostbtn"
            onClick={() => setMuted((m) => !m)}
            aria-pressed={muted}
            aria-label={muted ? 'Unmute stamp sound' : 'Mute stamp sound'}
          >
            {muted ? 'SND OFF' : 'SND ON'}
          </button>
        </div>
        <div className="progress" aria-hidden="true" />
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="kicker">
              <span>LATE-NIGHT HOLOGRAPHY</span>
              <span>EST. 02:00 · LARKSPUR DISTRICT</span>
            </p>
            <h1 className="display">
              <span className="line">
                <span>LARKSPUR</span>
              </span>
              <span className="line line-2">
                <span>
                  SEAL <em>SALON</em>
                </span>
              </span>
            </h1>
            <p className="lede">
              The city goes grey at 2 a.m. <span className="hl">Your seal doesn’t.</span>
            </p>
            <div className="hero-actions">
              <a className="press" href="#forge">
                <span className="press-shadow" aria-hidden="true" />
                <span className="press-face">PULL THE PRESS</span>
              </a>
              <button className="linkbtn" onClick={reroll}>
                ⤳ WALK-IN (RANDOM SEAL)
              </button>
            </div>
            <p className="hero-note">
              01 — drag the seal to spin it · tap to stamp · copy the link and the glyph travels with it.
            </p>
          </div>

          <aside className="hero-side" aria-hidden="true">
            <div className="spine">EST. 02:00 — LARKSPUR DISTRICT</div>
            <div className="aperture">
              <div className="ap-ring ap-r1" />
              <div className="ap-ring ap-r2" />
              <div className="ap-ring ap-r3" />
              <div
                className="ap-core"
                style={{
                  borderColor: `hsl(${cfg.hue} 100% 64% / 0.7)`,
                  boxShadow: `inset 0 0 40px hsl(${cfg.hue} 100% 60% / 0.12), 0 0 70px hsl(${cfg.hue} 100% 60% / 0.16)`,
                }}
              >
                <span>LS</span>
                <small>GLYPH {sealCode(cfg)}</small>
              </div>
              <div className="ap-tick" />
            </div>
            <div className="side-card">
              <span className="mono-label">TONIGHT’S SPECIAL</span>
              <p>Acid ink · coolant band · one hot petal</p>
              <span className="side-price">FREE / FOREVER</span>
            </div>
          </aside>

          <div className="scroll-cue" aria-hidden="true">
            <span className="scroll-line" />
            SCROLL TO ENGRAVE
          </div>
        </section>

        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {Array.from({ length: 4 }).map((_, k) => (
              <span key={k}>
                FORGE A SEAL ✦ STAMP THE LEDGER ✦ EXPORT THE PNG ✦ SHARE THE LINK ✦ NO TWO SEALS ALIKE ✦ OPEN
                UNTIL THE GRID FAILS ✦
              </span>
            ))}
          </div>
        </div>

        <section id="forge" className="forge">
          <div className="console" data-reveal>
            <div className="sec-head">
              <span className="sec-num">02</span>
              <h2>THE PRESS</h2>
              <span className="sec-note">TUNE · STAMP · KEEP</span>
            </div>

            <fieldset className="control">
              <legend className="mono-label">GLYPH FAMILY</legend>
              <div className="glyph-grid">
                {GLYPHS.map((g) => (
                  <button
                    key={g.id}
                    className={`glyphbtn ${cfg.glyph === g.id ? 'on' : ''}`}
                    aria-pressed={cfg.glyph === g.id}
                    onClick={() => setPart('glyph', g.id)}
                  >
                    <span className="gmark" aria-hidden="true">
                      {g.mark}
                    </span>
                    {g.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="control">
              <legend className="mono-label">
                INK FREQUENCY <span className="val">{Math.round(cfg.hue)}°</span>
              </legend>
              <div className="hue-wrap">
                <input
                  className="hue"
                  type="range"
                  min={0}
                  max={359}
                  value={Math.round(cfg.hue)}
                  onChange={(e) => setPart('hue', Number(e.target.value))}
                  aria-label="Seal ink hue"
                />
                <span className="hue-chip" style={{ background: `hsl(${cfg.hue} 100% 64%)` }} aria-hidden="true" />
              </div>
              <div className="swatches" role="group" aria-label="Ink presets">
                {[
                  ['ACID', 78],
                  ['COOLANT', 168],
                  ['LARKSPUR', 264],
                  ['PETAL', 338],
                ].map(([label, h]) => (
                  <button
                    key={label}
                    className="swatch"
                    style={{ ['--sw' as string]: `hsl(${h} 95% 62%)` }}
                    onClick={() => setPart('hue', h as number)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="control">
              <legend className="mono-label">ENGRAVING DENSITY</legend>
              <div className="seg" role="group" aria-label="Ring density">
                {[1, 2, 3, 4].map((r) => (
                  <button
                    key={r}
                    className={cfg.rings === r ? 'on' : ''}
                    aria-pressed={cfg.rings === r}
                    aria-label={r === 1 ? '1 ring' : `${r} rings`}
                    onClick={() => setPart('rings', r)}
                  >
                    {'▮'.repeat(r)}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="controls-foot">
              <button className="minibtn" onClick={() => setSpin((s) => !s)} aria-pressed={spin}>
                {spin ? '◼ HOLD STILL' : '▶ LET IT SPIN'}
              </button>
              <button className="minibtn" onClick={reroll}>
                ⟳ NEW SEAL
              </button>
              <button className="minibtn" onClick={() => setCfg(initial)}>
                ↺ RESET
              </button>
            </div>

            <p className="console-hint">
              Every seal is generated from one seed. Copy the link and the exact glyph reopens on any screen.
            </p>
          </div>

          <div className="stage-wrap" data-reveal>
            <div
              ref={stageRef}
              className="stage"
              role="button"
              tabIndex={0}
              aria-label={`Seal ${sealCode(cfg)} — press Enter or Space to stamp, drag to rotate`}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onCancel}
              onKeyDown={onStageKey}
              data-flash={flash}
            >
              <canvas ref={canvasRef} className="seal-canvas" aria-hidden="true" />
              <div className="stage-scan" aria-hidden="true" />
              <span className="corner c1" aria-hidden="true" />
              <span className="corner c2" aria-hidden="true" />
              <span className="corner c3" aria-hidden="true" />
              <span className="corner c4" aria-hidden="true" />
            </div>
            <div className="stage-meta">
              <span>GLYPH {sealCode(cfg)}</span>
              <span className="stage-status">
                <i aria-hidden="true" /> TAP TO STAMP
              </span>
              <span>{String(count).padStart(3, '0')} IMPRESSIONS</span>
            </div>
            <button className="press wide" onClick={stamp}>
              <span className="press-shadow" aria-hidden="true" />
              <span className="press-face">STAMP THE SEAL <kbd>SPACE</kbd></span>
            </button>
          </div>
        </section>

        <section id="ledger" className="ledger" data-reveal>
          <div className="sec-head">
            <span className="sec-num">03</span>
            <h2>THE LEDGER</h2>
            <span className="sec-note">CLICK A ROW TO RECALL ITS SEAL</span>
          </div>
          {ledger.length === 0 ? (
            <p className="ledger-empty">No impressions yet. The press is warm — pull it.</p>
          ) : (
            <ul className="ledger-list">
              {ledger.map((imp, i) => (
                <li key={imp.id} style={{ ['--indent' as string]: `${(i % 3) * 18}px` }}>
                  <button className="ledger-row" onClick={() => restore(imp)}>
                    <span className="lr-idx">{String(i + 1).padStart(2, '0')}</span>
                    <span className="lr-code">{sealCode(imp.cfg)}</span>
                    <span className="lr-glyph">{imp.cfg.glyph.toUpperCase()}</span>
                    <span className="lr-ink">
                      <i style={{ background: `hsl(${imp.cfg.hue} 100% 62%)` }} aria-hidden="true" />
                      {Math.round(imp.cfg.hue)}°
                    </span>
                    <span className="lr-time">{time(imp.at)}</span>
                    <span className="lr-go" aria-hidden="true">↗</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section id="export" className="export" data-reveal>
          <div className="export-left">
            <span className="mono-label">04 — LEAVE THE SALON</span>
            <h2>
              Take it <em>with</em> you.
            </h2>
            <p>1080 × 1350 PNG, share-link or native share sheet. The seal travels; the ledger stays local.</p>
          </div>
          <div className="export-actions">
            <button className={`press big ${flash ? 'sealed' : ''}`} onClick={download}>
              <span className="press-shadow" aria-hidden="true" />
              <span className="press-face">{flash ? 'SEALED ✓' : 'EXPORT PNG'}</span>
            </button>
            <button className="linkbtn light" onClick={copyLink}>
              ⧉ COPY SHARE LINK
            </button>
            <button className="linkbtn light" onClick={share}>
              ↗ SHARE SEAL
            </button>
          </div>
          <div className="export-stamp" aria-hidden="true">
            <span>LS</span>
            <small>APPROVED</small>
          </div>
        </section>
      </main>

      <footer className="foot">
        <span>LARKSPUR SEAL SALON © 2026 — A PARLOUR FOR AFTER-HOURS SIGNATURES</span>
        <span className="foot-mono">TAB · SPACE = STAMP · DRAG = SPIN · LOCALSTORAGE ONLY</span>
        <span>BUILT IN THE NEON · NO COOKIES, NO CLOUD</span>
      </footer>

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  )
}
