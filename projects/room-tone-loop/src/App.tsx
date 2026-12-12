import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import {
  DEFAULT_PARAMS,
  RoomEngine,
  cutoffHz,
  type PadParams,
} from './audio/engine'
import { downloadBlob } from './audio/wav'

type Phase = 'idle' | 'recording' | 'ready'

type Notice = { tone: 'warn' | 'good'; text: string }

const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`)

function describeMicError(error: unknown): string {
  const name = error instanceof DOMException ? error.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError')
    return 'MIC BLOCKED — allow access in the address bar, then hit R again. Or load the demo room.'
  if (name === 'NotFoundError') return 'NO INPUT FOUND — plug in a mic, or load the demo room.'
  if (name === 'NotReadableError') return 'INPUT BUSY — another app is holding the mic.'
  if (name === 'NotSupportedError' || name === 'TypeError')
    return 'MIC UNAVAILABLE HERE — the page needs HTTPS or localhost. Load the demo room instead.'
  return `CAPTURE FAILED — ${error instanceof Error ? error.message : 'unknown fault'}`
}

function Dial(props: {
  id: string
  label: string
  value: number
  min: number
  max: number
  step: number
  display: string
  hint: string
  onChange: (value: number) => void
}) {
  const { id, label, value, min, max, step, display, hint, onChange } = props
  const t = (value - min) / (max - min)
  const angle = -135 + t * 270
  return (
    <div className="dial">
      <label className="dial-label" htmlFor={id}>
        {label}
      </label>
      <div
        className="dial-face"
        style={{ '--angle': `${angle}deg` } as CSSProperties}
        aria-hidden="true"
      >
        <span className="dial-tick" />
        <span className="dial-hub" />
      </div>
      <output className="dial-value" htmlFor={id}>
        {display}
      </output>
      <input
        id={id}
        className="dial-range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={label}
        aria-valuetext={hint}
      />
    </div>
  )
}

function Meter({ engine }: { engine: RoomEngine }) {
  const [level, setLevel] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setLevel(engine.getLevel()), 120)
    return () => window.clearInterval(id)
  }, [engine])
  const lit = Math.max(0, Math.min(12, Math.round(level * 260)))
  return (
    <div
      className="meter"
      role="meter"
      aria-label="Output level"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round((lit / 12) * 100)}
    >
      <div className="meter-ladder" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <span
            key={index}
            className={index < lit ? 'seg on' : 'seg'}
            data-hot={index >= 10 ? 'true' : undefined}
          />
        ))}
      </div>
      <span className="meter-caption">OUT</span>
    </div>
  )
}

function Scope({
  engine,
  peaks,
  duration,
  crossfade,
  playing,
  phase,
  progress,
}: {
  engine: RoomEngine
  peaks: Float32Array
  duration: number
  crossfade: number
  playing: boolean
  phase: Phase
  progress: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (peaks.length > 0) setReady(true)
  }, [peaks])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    const styles = getComputedStyle(document.documentElement)
    const ink = styles.getPropertyValue('--paper').trim() || '#e8e1d2'
    const rust = styles.getPropertyValue('--rust').trim() || '#c4551f'
    const acid = styles.getPropertyValue('--acid').trim() || '#d6f24a'
    const iron = styles.getPropertyValue('--iron').trim() || '#2b2320'

    const draw = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const width = canvas.clientWidth
      const height = canvas.clientHeight || 220
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const mid = height / 2

      ctx.strokeStyle = 'rgba(232,225,210,0.07)'
      ctx.lineWidth = 1
      for (let y = 1; y < 5; y++) {
        const gy = (height / 5) * y
        ctx.beginPath()
        ctx.moveTo(0, gy + 0.5)
        ctx.lineTo(width, gy + 0.5)
        ctx.stroke()
      }
      ctx.strokeStyle = 'rgba(232,225,210,0.16)'
      ctx.beginPath()
      ctx.moveTo(0, mid + 0.5)
      ctx.lineTo(width, mid + 0.5)
      ctx.stroke()

      if (peaks.length > 0) {
        const bar = width / peaks.length
        ctx.fillStyle = ink
        for (let i = 0; i < peaks.length; i++) {
          const amp = Math.max(1.5, Math.pow(peaks[i], 0.72) * height * 0.44)
          if (i % 29 === 0) ctx.fillStyle = rust
          else ctx.fillStyle = ink
          ctx.globalAlpha = 0.82
          ctx.fillRect(i * bar, mid - amp, Math.max(1, bar * 0.62), amp * 2)
        }
        ctx.globalAlpha = 1

        if (duration > 0) {
          const fadeWidth = Math.min(width * 0.45, (crossfade / duration) * width)
          ctx.fillStyle = 'rgba(196,85,31,0.14)'
          ctx.fillRect(0, 0, fadeWidth, height)
          ctx.strokeStyle = 'rgba(196,85,31,0.55)'
          ctx.beginPath()
          ctx.moveTo(fadeWidth + 0.5, 0)
          ctx.lineTo(fadeWidth + 0.5, height)
          ctx.stroke()
          ctx.fillStyle = rust
          ctx.font = '10px "Space Mono", monospace'
          ctx.fillText('XF', 8, height - 10)

          ctx.strokeStyle = acid
          ctx.setLineDash([4, 5])
          ctx.beginPath()
          ctx.moveTo(width - 1, 0)
          ctx.lineTo(width - 1, height)
          ctx.stroke()
          ctx.setLineDash([])

          const x = (engine.getPlayhead() / duration) * width
          if (playing) {
            ctx.fillStyle = acid
            ctx.shadowColor = acid
            ctx.shadowBlur = 12
            ctx.fillRect(Math.min(width - 2, x), 0, 2, height)
            ctx.shadowBlur = 0
            ctx.beginPath()
            ctx.moveTo(x - 4, 0)
            ctx.lineTo(x + 4, 0)
            ctx.lineTo(x, 7)
            ctx.closePath()
            ctx.fill()
          }
        }
      } else {
        ctx.strokeStyle = 'rgba(232,225,210,0.35)'
        ctx.beginPath()
        for (let x = 0; x < width; x += 3) {
          const noise = Math.sin(x * 0.15) * 1.6 + Math.sin(x * 0.031) * 2.2
          if (x === 0) ctx.moveTo(x, mid + noise)
          else ctx.lineTo(x, mid + noise)
        }
        ctx.stroke()
        ctx.fillStyle = 'rgba(232,225,210,0.42)'
        ctx.font = '11px "Space Mono", monospace'
        ctx.fillText('NO TAPE — PRESS R OR HIT REC', 16, mid - 16)
      }

      if (phase === 'recording') {
        ctx.fillStyle = 'rgba(16,13,11,0.62)'
        ctx.fillRect(0, 0, width, height)
        const barWidth = Math.max(0, Math.min(1, progress)) * width
        ctx.fillStyle = rust
        ctx.globalAlpha = 0.85
        ctx.fillRect(0, height - 8, barWidth, 8)
        ctx.globalAlpha = 1
        ctx.fillStyle = acid
        ctx.font = '700 13px "Space Mono", monospace'
        ctx.fillText(`CAPTURING ${Math.round(progress * 100)}%`, 16, height / 2 + 4)
        ctx.fillStyle = 'rgba(232,225,210,0.55)'
        ctx.font = '10px "Space Mono", monospace'
        ctx.fillText('KEEP THE ROOM QUIET —', 16, height / 2 + 26)
        ctx.fillText('THE AIR IS THE INSTRUMENT', 16, height / 2 + 40)
      }

      ctx.strokeStyle = iron
      ctx.lineWidth = 1
      ctx.strokeRect(0.5, 0.5, width - 1, height - 1)

      if (playing) raf = window.requestAnimationFrame(draw)
    }

    draw()
    return () => window.cancelAnimationFrame(raf)
  }, [engine, peaks, duration, crossfade, playing, phase, progress])

  return (
    <div className="scope-frame">
      <span className="scope-screw s1" aria-hidden="true" />
      <span className="scope-screw s2" aria-hidden="true" />
      <span className="scope-screw s3" aria-hidden="true" />
      <span className="scope-screw s4" aria-hidden="true" />
      <canvas ref={canvasRef} className="scope-canvas" aria-hidden="true" />
      <span className="scope-sticker" aria-hidden="true">
        ROOM / {duration > 0 ? duration.toFixed(2) : '0.00'}s
      </span>
      <p className="sr-only">
        {ready
          ? `Waveform of the captured room loop, ${duration.toFixed(2)} seconds with a ${Math.round(
              crossfade * 1000,
            )} millisecond crossfade at the seam.`
          : 'No room captured yet.'}
      </p>
    </div>
  )
}

function Reels({ spinning }: { spinning: boolean }) {
  return (
    <div className={spinning ? 'reels spinning' : 'reels'} aria-hidden="true">
      <span className="reel" />
      <span className="reel second" />
    </div>
  )
}

export default function App() {
  const engineRef = useRef<RoomEngine | null>(null)
  if (!engineRef.current) engineRef.current = new RoomEngine()
  const engine = engineRef.current

  const [phase, setPhase] = useState<Phase>('idle')
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [params, setParams] = useState<PadParams>({ ...DEFAULT_PARAMS })
  const [peaks, setPeaks] = useState<Float32Array>(new Float32Array(0))
  const [duration, setDuration] = useState(0)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [exporting, setExporting] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [status, setStatus] = useState('STANDBY')
  const recordLock = useRef(false)
  const playRef = useRef<HTMLButtonElement>(null)

  const syncLoop = () => {
    setPeaks(engine.getWaveform(260))
    setDuration(engine.getLoopDuration())
  }

  useEffect(() => {
    engine.onLoopChange = syncLoop
    return () => {
      engine.onLoopChange = null
      engine.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine])

  useEffect(() => {
    if (!notice) return
    const id = window.setTimeout(() => setNotice(null), 7000)
    return () => window.clearTimeout(id)
  }, [notice])

  const update = (key: keyof PadParams, value: number) => {
    const next = { ...params, [key]: value }
    setParams(next)
    engine.setParams(next)
  }

  const record = async () => {
    if (phase === 'recording' || recordLock.current) return
    recordLock.current = true
    setPhase('recording')
    setProgress(0)
    setPlaying(false)
    setStatus('LISTENING')
    setAnnounce('Recording two seconds of room tone. Allow microphone access if asked.')
    try {
      await engine.capture((elapsed) => setProgress(elapsed))
      syncLoop()
      setPhase('ready')
      setPlaying(true)
      setStatus('LOOP LIVE')
      setNotice({ tone: 'good', text: 'TAKE CAPTURED — tail folded, seam shaved.' })
      setAnnounce(`Loop ready, ${engine.getLoopDuration().toFixed(2)} seconds, playing.`)
      playRef.current?.focus({ preventScroll: true })
    } catch (error) {
      setPhase(peaks.length > 0 ? 'ready' : 'idle')
      setStatus('INPUT FAULT')
      setNotice({ tone: 'warn', text: describeMicError(error) })
      setAnnounce(describeMicError(error))
    } finally {
      recordLock.current = false
    }
  }

  const demo = () => {
    if (phase === 'recording') return
    engine.loadDemo()
    syncLoop()
    setPhase('ready')
    setPlaying(true)
    setStatus('DEMO AIR')
    setNotice({ tone: 'good', text: 'DEMO ROOM SYNTHESISED — your microphone stayed untouched.' })
    setAnnounce('Demo room tone loaded and playing.')
    playRef.current?.focus({ preventScroll: true })
  }

  const togglePlay = () => {
    if (phase === 'recording') return
    if (!engine.getLoop()) {
      setNotice({ tone: 'warn', text: 'NOTHING ON TAPE — capture the room first (R).' })
      setAnnounce('Nothing captured yet. Press R to record.')
      return
    }
    const next = engine.toggle()
    setPlaying(next)
    setStatus(next ? 'LOOP LIVE' : 'PAUSED')
    setAnnounce(next ? 'Loop playing.' : 'Loop paused.')
  }

  const doExport = async () => {
    if (phase === 'recording') {
      setNotice({ tone: 'warn', text: 'CAPTURING — wait for the two seconds to finish, then export.' })
      return
    }
    if (!engine.getLoop() || exporting) {
      if (!engine.getLoop()) {
        setNotice({ tone: 'warn', text: 'NOTHING TO EXPORT — capture the room first (R).' })
        setAnnounce('Nothing captured yet. Press R to record before exporting.')
      }
      return
    }
    setExporting(true)
    setStatus('RENDERING WAV')
    setAnnounce('Rendering the looped pad to a WAV file.')
    try {
      const blob = await engine.exportWav()
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
      downloadBlob(blob, `room-tone-loop-${stamp}.wav`)
      setStatus('WAV SAVED')
      setNotice({ tone: 'good', text: 'WAV SAVED — the room is now a file.' })
      setAnnounce('WAV exported. Check your downloads.')
    } catch (error) {
      setStatus('RENDER FAULT')
      setNotice({ tone: 'warn', text: `EXPORT FAILED — ${error instanceof Error ? error.message : 'unknown fault'}` })
      setAnnounce('Export failed.')
    } finally {
      setExporting(false)
    }
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.repeat) return
      const target = event.target as HTMLElement | null
      const inControl = target?.closest('input, button, select, textarea, a, [contenteditable]')
      const key = event.key.toLowerCase()
      if (key === 'r') {
        event.preventDefault()
        void record()
        return
      }
      if (key === 'e') {
        event.preventDefault()
        void doExport()
        return
      }
      if (event.key === ' ' && !inControl) {
        event.preventDefault()
        togglePlay()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const recording = phase === 'recording'
  const hasLoop = duration > 0
  const crossfadeMs = Math.round(params.crossfade * 1000)
  const lampState = recording ? 'hot' : playing ? 'live' : notice?.tone === 'warn' ? 'fault' : 'idle'

  return (
    <div className="shell">
      <div className="grain" aria-hidden="true" />
      <a className="skip" href="#console">
        Skip to the console
      </a>

      <header className="masthead">
        <div className="brand">
          <span className="brand-kicker">AUTO-FORGE SOUND DEPT. · FIELD UNIT 02</span>
          <h1>
            ROOM <span className="outline">TONE</span>
            <br />
            LOOP
          </h1>
        </div>
        <p className="lede">
          Two seconds of your room.
          <br />
          Looped until it hums.
        </p>
        <div className="status-slab" aria-hidden="true">
          <span className={`lamp ${lampState}`} />
          <span className="status-text">{status}</span>
          <span className="status-sub">MONO CAPTURE · 2.0s · NO CLOUD</span>
        </div>
      </header>

      <main className="workspace" id="console" tabIndex={-1}>
        <aside className="rail" aria-label="Session strip">
          <div className="rail-marquee">
            <div className="rail-track">
              <span>
                ROOM TONE / SIDE A &nbsp;·&nbsp; REC ● 00:02 &nbsp;·&nbsp; DO NOT ERASE &nbsp;·&nbsp; DAMP AIR,
                LOW HUM &nbsp;·&nbsp;
              </span>
              <span aria-hidden="true">
                ROOM TONE / SIDE A &nbsp;·&nbsp; REC ● 00:02 &nbsp;·&nbsp; DO NOT ERASE &nbsp;·&nbsp; DAMP AIR,
                LOW HUM &nbsp;·&nbsp;
              </span>
            </div>
          </div>
          <Reels spinning={playing} />
          <span className="rail-catalog">CAT. RTL—02</span>
        </aside>

        <section className="console" aria-label="Room tone console">
          <div className="tape-strip" aria-hidden="true">
            <span>SPECIMEN: EXISTING AIR</span>
            <span className="tape-strip-code">2.00s / CH 01</span>
          </div>

          <div className="console-head">
            <p className="console-title">
              EXISTING AIR <span>— take 01</span>
            </p>
            <p className="console-meta">
              {hasLoop ? `${duration.toFixed(2)}s LOOP` : 'NO LOOP'} ·{' '}
              <span className={playing ? 'live-word' : ''}>{playing ? 'LIVE' : 'PAUSED'}</span>
            </p>
          </div>

          <Scope
            engine={engine}
            peaks={peaks}
            duration={duration}
            crossfade={params.crossfade}
            playing={playing}
            phase={phase}
            progress={progress}
          />

          {notice && (
            <div className={`notice ${notice.tone}`}>
              <span className="notice-mark" aria-hidden="true">
                {notice.tone === 'warn' ? '!' : '✓'}
              </span>
              <p>{notice.text}</p>
              {notice.tone === 'warn' && !hasLoop && (
                <button type="button" className="notice-demo" onClick={demo}>
                  LOAD DEMO ROOM
                </button>
              )}
            </div>
          )}

          <div className="transport">
            <div className="transport-primary">
              <button
                type="button"
                className={`rec-button ${recording ? 'recording' : ''}`}
                onClick={() => void record()}
                aria-pressed={recording}
                aria-disabled={recording}
                aria-label={recording ? 'Recording room tone, two seconds' : 'Record two seconds of room tone'}
                aria-keyshortcuts="R"
                style={{ '--progress': `${Math.round(progress * 360)}deg` } as CSSProperties}
              >
                <span className="rec-ring" aria-hidden="true" />
                <span className="rec-core">
                  <span className="rec-dot" aria-hidden="true" />
                  {recording ? 'HOLD' : 'REC'}
                </span>
              </button>
              <div className="rec-copy">
                <span className="rec-caption">{recording ? 'CAPTURING AIR…' : 'ONE TAP · 2 SECONDS'}</span>
                <span className="rec-sub">
                  {recording ? 'Auto loop-point smoothing armed' : 'Then it loops forever, slightly wrong'}
                </span>
              </div>
            </div>

            <div className="transport-buttons">
              <button
                ref={playRef}
                type="button"
                className="key-button"
                onClick={togglePlay}
                aria-disabled={recording}
                aria-label={playing ? 'Pause the loop' : 'Play the loop'}
                aria-keyshortcuts="Space"
              >
                <span className="key-icon" aria-hidden="true">
                  {playing ? 'II' : '▶'}
                </span>
                {playing ? 'PAUSE' : 'PLAY'}
              </button>
              <button
                type="button"
                className="export-button"
                onClick={() => void doExport()}
                aria-disabled={exporting}
                aria-label="Export the looped pad as a WAV file"
                aria-keyshortcuts="E"
              >
                <span aria-hidden="true">{exporting ? '…' : '⇩'}</span> {exporting ? 'RENDERING' : 'EXPORT WAV'}
              </button>
            </div>

            <Meter engine={engine} />
          </div>

          <div className="deck-note" aria-hidden="true">
            <span>SEAM: {crossfadeMs}ms CROSSFADE</span>
            <span className="deck-note-mid">Fold the tail into the head. Hide the edit.</span>
            <span>{playing ? 'TAPE MOVING' : 'TAPE PARKED'}</span>
          </div>
        </section>

        <aside className="controls" aria-label="Sound shaping controls">
          <div className="controls-head">
            <h2>SHAPE THE HUM</h2>
            <span>3 KNOBS / 1 SEAM</span>
          </div>

          <div className="knob-grid">
            <Dial
              id="pitch"
              label="PITCH"
              value={params.pitch}
              min={-12}
              max={12}
              step={1}
              display={`${signed(params.pitch)} st`}
              hint={`Pitch, ${signed(params.pitch)} semitones`}
              onChange={(value) => update('pitch', value)}
            />
            <Dial
              id="filter"
              label="FILTER"
              value={params.filter}
              min={0}
              max={1}
              step={0.01}
              display={`${Math.round(cutoffHz(params.filter))} Hz`}
              hint={`Lowpass filter, ${Math.round(cutoffHz(params.filter))} hertz`}
              onChange={(value) => update('filter', value)}
            />
            <Dial
              id="drift"
              label="DRIFT"
              value={params.drift}
              min={0}
              max={1}
              step={0.01}
              display={`${Math.round(params.drift * 100)}%`}
              hint={`Drift, ${Math.round(params.drift * 100)} percent`}
              onChange={(value) => update('drift', value)}
            />
          </div>

          <div className="slider-block">
            <div className="slider-head">
              <label htmlFor="crossfade">CROSSFADE</label>
              <output htmlFor="crossfade">{crossfadeMs} ms</output>
            </div>
            <input
              id="crossfade"
              type="range"
              min={10}
              max={500}
              step={5}
              value={crossfadeMs}
              onChange={(event) => update('crossfade', Number(event.target.value) / 1000)}
              aria-valuetext={`Crossfade, ${crossfadeMs} milliseconds`}
            />
            <p className="slider-hint">Shaves the seam where the room bites its own tail.</p>
          </div>

          <div className="slider-block slim">
            <div className="slider-head">
              <label htmlFor="volume">OUTPUT</label>
              <output htmlFor="volume">{Math.round(params.volume * 100)}%</output>
            </div>
            <input
              id="volume"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={params.volume}
              onChange={(event) => update('volume', Number(event.target.value))}
              aria-valuetext={`Output level, ${Math.round(params.volume * 100)} percent`}
            />
          </div>

          <button type="button" className="demo-button" onClick={demo} aria-disabled={recording}>
            NO MIC? LOAD DEMO ROOM
          </button>

          <p className="controls-note">
            Everything stays on this device. The microphone is open for two seconds, then shut.
          </p>
        </aside>
      </main>

      <section className="keys" aria-label="Keyboard shortcuts">
        <span className="keys-title">KEYBOARD, NO MOUSE</span>
        <span>
          <kbd>R</kbd> capture
        </span>
        <span>
          <kbd>SPACE</kbd> play / pause
        </span>
        <span>
          <kbd>E</kbd> export
        </span>
        <span>
          <kbd>←</kbd>
          <kbd>→</kbd> tweak the focused slider
        </span>
      </section>

      <footer className="footer">
        <p className="ticker" aria-hidden="true">
          <span>
            EVERY ROOM HAS A NOTE · EVERY NOTE HAS A ROOM · NO CLOUD · NO ACCOUNT · MIC STAYS LOCAL · SEAM
            SHAVED · TAPE RUNNING ·&nbsp;
          </span>
          <span>
            EVERY ROOM HAS A NOTE · EVERY NOTE HAS A ROOM · NO CLOUD · NO ACCOUNT · MIC STAYS LOCAL · SEAM
            SHAVED · TAPE RUNNING ·&nbsp;
          </span>
        </p>
        <p className="colophon">RTL—02 · GRUNGE AMBIENT UNIT · BUILT FOR HEADPHONES AND BAD LIGHT</p>
      </footer>

      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  )
}
