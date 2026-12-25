import { useEffect, useMemo, useRef, useState } from 'react'
import ArchipelagoMap from './components/ArchipelagoMap.tsx'
import TravelPanel from './components/TravelPanel.tsx'
import {
  DEFAULT_DEPARTURE,
  DEFAULT_VESSEL,
  STARTER_ROUTE,
  STORAGE_KEY,
  VESSELS,
  vesselByCode,
} from './data.ts'
import {
  addStop,
  buildPlan,
  decodeLane,
  decodeStored,
  encodeLane,
  encodeStored,
  parseClock,
  reverseRoute,
  undoStop,
} from './logic.ts'

interface InitState {
  route: string[]
  vessel: string
  departure: string
}

function readInitial(): InitState {
  const fromUrl = decodeLane(window.location.search)
  if (fromUrl.route !== null) {
    return {
      route: fromUrl.route,
      vessel: fromUrl.vessel ?? DEFAULT_VESSEL,
      departure: fromUrl.departure ?? DEFAULT_DEPARTURE,
    }
  }
  try {
    const stored = decodeStored(window.localStorage.getItem(STORAGE_KEY))
    if (stored) return stored
  } catch {
    /* storage may be unavailable (private mode / file://) — use the sample lane */
  }
  return { route: [...STARTER_ROUTE], vessel: DEFAULT_VESSEL, departure: DEFAULT_DEPARTURE }
}

export default function App() {
  const [init] = useState<InitState>(readInitial)
  const [route, setRoute] = useState<string[]>(init.route)
  const [vessel, setVessel] = useState<string>(init.vessel)
  const [departure, setDeparture] = useState<string>(init.departure)
  const [hoverCode, setHoverCode] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [copyMsg, setCopyMsg] = useState('')
  const permalinkRef = useRef<HTMLInputElement>(null)
  const copyTimer = useRef<number | null>(null)

  const departMin = parseClock(departure) ?? (parseClock(DEFAULT_DEPARTURE) as number)
  const plan = useMemo(() => buildPlan(route, vessel, departMin), [route, vessel, departMin])
  const query = useMemo(() => encodeLane(route, vessel, departure), [route, vessel, departure])
  const activeVessel = vesselByCode(vessel) ?? VESSELS[1]

  const permalink = useMemo(() => {
    const url = new URL(window.location.href)
    url.search = `?${query}`
    url.hash = ''
    return url.toString()
  }, [query])

  // Keep the address bar shareable and remember the lane locally.
  useEffect(() => {
    try {
      const url = new URL(window.location.href)
      url.search = `?${query}`
      url.hash = ''
      window.history.replaceState(null, '', url)
    } catch {
      /* history can be unavailable on sandboxed origins */
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, encodeStored(route, vessel, departure))
    } catch {
      /* ignore quota / privacy failures */
    }
  }, [query, route, vessel, departure])

  useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current)
    },
    [],
  )

  function flash(copiedNow: boolean, msg: string) {
    setCopied(copiedNow)
    setCopyMsg(msg)
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => {
      setCopied(false)
      setCopyMsg('')
    }, 2200)
  }

  async function copyPermalink() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(permalink)
        flash(true, 'copied')
        return
      }
    } catch {
      /* fall through to manual selection */
    }
    const el = permalinkRef.current
    if (el) {
      el.focus()
      el.select()
      try {
        if (document.execCommand('copy')) {
          flash(true, 'copied')
          return
        }
      } catch {
        /* manual select still leaves the link ready to copy */
      }
    }
    flash(false, 'manual')
  }

  // Keep keyboard focus on the chart if the pressed toolbar button disables itself.
  function focusChart() {
    requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>('.island')?.focus()
    })
  }

  const pick = (code: string) => setRoute((r) => addStop(r, code))
  const undo = () => {
    if (route.length <= 1) focusChart()
    setRoute((r) => undoStop(r))
  }
  const clear = () => {
    if (route.length > 0) focusChart()
    setRoute([])
  }
  const reverse = () => setRoute((r) => reverseRoute(r))
  const loadSample = () => setRoute([...STARTER_ROUTE])

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="atmos" aria-hidden="true" />
      <div className="crt" aria-hidden="true" />

      {/* ── Status strip ─────────────────────────────────────── */}
      <div className="topbar">
        <div className="mx-auto flex w-full max-w-[1380px] items-center gap-4 px-4 text-[9px] tracking-[0.12em] sm:px-6 sm:text-[10px] sm:tracking-[0.16em] lg:px-8">
          <span className="flex shrink-0 items-center gap-2 text-neon-cyan">
            <span className="live-dot" aria-hidden="true" />
            KAGERŌ MARITIME GRID // NODE 04
          </span>
          <div className="topbar-ticker hidden min-w-0 flex-1 overflow-hidden md:block" aria-hidden="true">
            <div className="ticker__track">
              <span>
                TIDE +1.2 M ▲ · WIND 04 KN NE · SWELL 0.6 M · VISIBILITY 9 KM · ALL FERRY LANES OPEN ·
                航路開通 ·
              </span>
              <span>
                TIDE +1.2 M ▲ · WIND 04 KN NE · SWELL 0.6 M · VISIBILITY 9 KM · ALL FERRY LANES OPEN ·
                航路開通 ·
              </span>
            </div>
          </div>
          <span className="ml-auto hidden shrink-0 text-neon-amber sm:inline">LANE LINK READY</span>
        </div>
      </div>

      {/* ── Masthead ─────────────────────────────────────────── */}
      <header className="mx-auto w-full max-w-[1380px] px-4 pt-7 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-6">
          <div className="min-w-0">
            <p className="kicker flex flex-wrap items-center gap-x-2 gap-y-1 text-neon-pink">
              <span className="inline-block h-px w-7 bg-neon-pink" aria-hidden="true" />
              <span lang="ja" className="font-jp text-[11px] tracking-[0.3em]">
                航路計画端末
              </span>
              <span className="text-bone/40">//</span> ARCHIPELAGO TRANSIT SKETCHPAD
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.55rem,7.6vw,5.9rem)] leading-[0.84] font-extrabold tracking-[-0.02em] uppercase">
              <span className="glitch block text-bone" data-text="FERRY LANE">
                FERRY LANE
              </span>
              <span className="title-outline block">
                PLANNER
                <span className="title-kanji" lang="ja" aria-hidden="true">
                  航路
                </span>
              </span>
            </h1>
          </div>
          <div className="hidden shrink-0 items-end gap-3 pb-1 sm:flex">
            <p className="kanji-vertical text-neon-cyan/80" lang="ja" aria-hidden="true">
              海路を描け
            </p>
            <div className="sun-disc" aria-hidden="true">
              <span>陽</span>
            </div>
          </div>
        </div>
        <p className="mt-5 max-w-2xl text-[13px] leading-relaxed text-bone/70 sm:text-[15px]">
          Sketch ferry lanes across the Kagerō archipelago and read distance, sailing time and
          arrival the instant a stop lands. Tab to an island, press Enter to moor — every lane is a
          shareable link.
        </p>
      </header>

      {/* ── Workspace ────────────────────────────────────────── */}
      <main className="mx-auto w-full max-w-[1380px] px-4 pt-7 pb-10 sm:px-6 lg:px-8">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] lg:gap-7">
          {/* left column: chart + fleet controls */}
          <div className="flex min-w-0 flex-col gap-5">
            <section className="hud-panel chart-panel" aria-labelledby="chart-heading">
              <div className="chart-head flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3.5 sm:px-5">
                <div className="min-w-0">
                  <h2 id="chart-heading" className="section-title">
                    ARCHIPELAGO CHART <span className="text-bone/35">//</span>{' '}
                    <span lang="ja" className="font-jp text-neon-amber">
                      陽炎諸島
                    </span>
                  </h2>
                  <p className="mt-1 font-mono text-[10px] tracking-wider text-bone/50 uppercase">
                    9 islands · click or Tab + Enter to moor · arrow keys hop between islands
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Route actions">
                  <button type="button" className="btn-tool" onClick={undo} disabled={route.length === 0}>
                    <span aria-hidden="true">↶</span> UNDO
                  </button>
                  <button type="button" className="btn-tool" onClick={reverse} disabled={route.length < 2}>
                    <span aria-hidden="true">⇄</span> REVERSE
                  </button>
                  <button
                    type="button"
                    className="btn-tool btn-tool--danger"
                    onClick={clear}
                    disabled={route.length === 0}
                  >
                    <span aria-hidden="true">✕</span> CLEAR
                  </button>
                  <button type="button" className="btn-tool" onClick={loadSample}>
                    <span aria-hidden="true">◈</span> SAMPLE
                  </button>
                </div>
              </div>

              <ArchipelagoMap
                route={route}
                plan={plan}
                hoverCode={hoverCode}
                onPick={pick}
                onHover={setHoverCode}
              />

              <div className="chart-foot flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 sm:px-5">
                <span className="font-mono text-[10px] tracking-wider text-bone/55 uppercase">
                  <span className="text-neon-pink">■</span> MOORED STOP{' '}
                  <span className="text-neon-amber">◆</span> LAST STOP{' '}
                  <span className="text-neon-cyan">□</span> OPEN ISLAND
                </span>
                <span className="font-mono text-[10px] tracking-wider text-bone/45 uppercase">
                  1 UNIT = 55 M · 1 KN = 1.852 KM/H
                </span>
              </div>
            </section>

            {/* Fleet & departure */}
            <section className="hud-panel p-4 sm:p-5" aria-labelledby="fleet-heading">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="fleet-heading" className="section-title">
                  FLEET &amp; DEPARTURE <span className="text-bone/35">//</span>{' '}
                  <span lang="ja" className="font-jp text-neon-pink">
                    船団
                  </span>
                </h2>
                <span className="kicker text-bone/45">SET LANE PARAMETERS</span>
              </div>

              <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:gap-7">
                <div className="min-w-0">
                  <p className="kicker mb-2 text-bone/60" id="vessel-label">
                    VESSEL CLASS
                  </p>
                  <div className="segmented" role="group" aria-labelledby="vessel-label">
                    {VESSELS.map((v) => (
                      <button
                        key={v.code}
                        type="button"
                        className="seg-btn"
                        aria-pressed={v.code === vessel}
                        onClick={() => setVessel(v.code)}
                      >
                        <span className="seg-kanji" lang="ja" aria-hidden="true">
                          {v.kanji}
                        </span>
                        <span className="seg-name">{v.name}</span>
                        <span className="seg-kn">{v.knots} kn</span>
                      </button>
                    ))}
                  </div>
                  <p className="mt-2.5 font-mono text-[10px] leading-relaxed tracking-wider text-bone/55 uppercase">
                    {activeVessel.note} · {activeVessel.knots} kn ≈{' '}
                    {(activeVessel.knots * 1.852).toFixed(0)} km/h · {plan.dwellMin > 0 ? '4 min berth at each intermediate stop' : '4 min berth per intermediate stop'}
                  </p>
                </div>

                <div className="flex flex-col">
                  <label htmlFor="departure" className="kicker mb-2 text-bone/60">
                    DEPARTURE · 出港
                  </label>
                  <input
                    id="departure"
                    type="time"
                    className="time-input"
                    value={departure}
                    onChange={(e) => {
                      if (parseClock(e.target.value) !== null) setDeparture(e.target.value)
                    }}
                  />
                  <p className="mt-2.5 font-mono text-[10px] tracking-wider text-bone/55 uppercase">
                    Leaves the first moored island · local time
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* right column: travel cards + permalink */}
          <aside className="min-w-0" aria-label="Travel cards and permalink">
            <TravelPanel
              plan={plan}
              permalink={permalink}
              copied={copied}
              copyMsg={copyMsg}
              inputRef={permalinkRef}
              onCopy={copyPermalink}
            />
          </aside>
        </div>
      </main>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="mx-auto w-full max-w-[1380px] px-4 pb-8 sm:px-6 lg:px-8">
        <div className="hatch h-1.5 w-full opacity-70" aria-hidden="true" />
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-[10px] tracking-wider text-bone/55 uppercase">
            <kbd>Tab</kbd> roam controls &amp; islands <span className="text-bone/25">/</span>
            <kbd>↵</kbd> moor stop <span className="text-bone/25">/</span>
            <kbd>←</kbd>
            <kbd>→</kbd> hop islands <span className="text-bone/25">/</span>
            <kbd>Tab</kbd> to COPY LINK then <kbd>↵</kbd>
          </p>
          <p className="font-mono text-[10px] tracking-wider text-bone/35 uppercase">
            KAGERŌ INLAND SEA · FICTIONAL CHART · STATE KEPT LOCALLY
          </p>
        </div>
      </footer>
    </div>
  )
}
