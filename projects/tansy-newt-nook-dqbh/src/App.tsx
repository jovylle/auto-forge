import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { BEHAVIORS, PONDS, SPECIES, compatibility, pondById, speciesById, type Pond } from './data'
import { buildExport, loadEntries, saveEntries, today, type Entry } from './store'

type Tab = 'log' | 'finder' | 'export'
type Fmt = 'md' | 'json' | 'csv'
type Draft = {
  date: string
  speciesId: string
  pondId: string
  count: number
  behaviors: string[]
  notes: string
}

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `rec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

const shiftDate = (days: number) => {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString().slice(0, 10)
}

const STATION = 'TANSY MARSH · SECTOR TC-07'

/* ── specimen illustration ─────────────────────────────────────── */
function NewtArt() {
  return (
    <svg className="newt" viewBox="0 0 220 100" role="img" aria-label="Line drawing of a pond newt">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M74 56 C 54 62 32 55 12 39" strokeWidth="9" opacity=".22" />
        <path d="M76 56 C 57 60 38 55 20 42" strokeWidth="3.5" opacity=".85" />
        <ellipse cx="118" cy="54" rx="43" ry="12.5" transform="rotate(-7 118 54)" strokeWidth="1.8" />
        <ellipse cx="165" cy="46" rx="14" ry="9.5" transform="rotate(-14 165 46)" strokeWidth="1.8" />
        <path d="M178 40 L 187 37" strokeWidth="1.6" opacity=".7" />
        <path d="M100 64 L 90 80 M 100 64 L 106 81" strokeWidth="1.6" opacity=".75" />
        <path d="M146 57 L 140 72 M 146 57 L 153 70" strokeWidth="1.6" opacity=".75" />
        <path d="M104 43 L 99 33 M 118 42 L 116 31 M 132 43 L 138 33" strokeWidth="1.3" opacity=".45" />
      </g>
      <circle cx="169" cy="43" r="2.4" fill="currentColor" className="newt-eye" />
    </svg>
  )
}

function BootOverlay({ onSkip }: { onSkip: () => void }) {
  return (
    <div className="boot" aria-hidden="true" onClick={onSkip}>
      <div className="boot-inner">
        <div className="bl">NEWT—OS v2.4.1</div>
        <div>[ OK ] BIOS · pond telemetry bus</div>
        <div>[ OK ] Mounted local field vault</div>
        <div>[ OK ] Sonar array · 4 nodes <span className="ok">linked</span></div>
        <div className="boot-bar">
          <i />
        </div>
      </div>
    </div>
  )
}

/* ── log module ─────────────────────────────────────────────────── */
type LogProps = {
  entries: Entry[]
  draft: Draft
  onDraft: (patch: Partial<Draft>) => void
  onSubmit: () => void
  onSeed: () => void
  onDelete: (id: string) => void
  onClear: () => void
  confirming: boolean
  onConfirm: (v: boolean) => void
}

function LogPanel({ entries, draft, onDraft, onSubmit, onSeed, onDelete, onClear, confirming, onConfirm }: LogProps) {
  const toggleBehavior = (b: string) =>
    onDraft({
      behaviors: draft.behaviors.includes(b)
        ? draft.behaviors.filter((x) => x !== b)
        : [...draft.behaviors, b],
    })

  return (
    <section className="panel" role="tabpanel" id="panel-log" aria-labelledby="tab-log">
      <div className="panel-head">
        <div>
          <h2>Newt Log</h2>
          <p>Capture sightings · stored in the local vault</p>
        </div>
        <span className="hint">REC ● {entries.length} entries</span>
      </div>

      <form
        className="grid-form"
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
      >
        <div className="field f-span-3">
          <label htmlFor="log-date">
            Date <b>*</b>
          </label>
          <input
            id="log-date"
            type="date"
            value={draft.date}
            max={today()}
            onChange={(e) => onDraft({ date: e.target.value })}
            required
          />
        </div>

        <div className="field f-span-6">
          <label htmlFor="log-species">
            Species <b>*</b>
          </label>
          <select
            id="log-species"
            value={draft.speciesId}
            onChange={(e) => onDraft({ speciesId: e.target.value })}
          >
            {SPECIES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.latin}
              </option>
            ))}
          </select>
        </div>

        <div className="field f-span-3">
          <label htmlFor="log-count">Count</label>
          <input
            id="log-count"
            type="number"
            min={1}
            max={99}
            value={draft.count}
            onChange={(e) => onDraft({ count: Number(e.target.value) })}
          />
        </div>

        <div className="field f-span-6">
          <label htmlFor="log-pond">Pond</label>
          <select id="log-pond" value={draft.pondId} onChange={(e) => onDraft({ pondId: e.target.value })}>
            {PONDS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {p.sector} ({p.km} km)
              </option>
            ))}
          </select>
        </div>

        <div className="field f-span-6">
          <span className="field-label" id="beh-label">
            Behaviour
          </span>
          <div className="chips" role="group" aria-labelledby="beh-label">
            {BEHAVIORS.map((b) => (
              <button
                key={b}
                type="button"
                className="chip"
                data-on={draft.behaviors.includes(b)}
                aria-pressed={draft.behaviors.includes(b)}
                onClick={() => toggleBehavior(b)}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div className="field f-span-12">
          <label htmlFor="log-notes">Field notes</label>
          <textarea
            id="log-notes"
            rows={2}
            maxLength={240}
            placeholder="Substrate, light, water clarity, weather…"
            value={draft.notes}
            onChange={(e) => onDraft({ notes: e.target.value })}
          />
        </div>

        <div className="form-actions">
          <button className="btn btn--amber" type="submit">
            <span aria-hidden="true">▸</span> Commit Record
          </button>
          <span className="mini-note">
            {draft.notes.length}/240 · auto-saved to device
          </span>
        </div>
      </form>

      <div className="log-toolbar">
        <span className="section-label">Log readout</span>
        {entries.length > 0 && (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => (confirming ? onClear() : onConfirm(true))}
            onBlur={() => onConfirm(false)}
          >
            {confirming ? 'Confirm purge ⚠' : 'Purge log'}
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="empty">
          <b>No records captured</b>
          Commit a sighting above, or seed the vault with a sample survey.
          <div style={{ marginTop: 14 }}>
            <button type="button" className="btn btn--ghost" onClick={onSeed}>
              Seed demo record
            </button>
          </div>
        </div>
      ) : (
        <div className="records">
          {entries.map((e) => {
            const s = speciesById(e.speciesId)
            const p = pondById(e.pondId)
            return (
              <div className="record" key={e.id}>
                <div className="date">{e.date}</div>
                <div className="sp">
                  {s?.name ?? 'Unknown newt'}
                  <small>{s?.latin ?? 'species unverified'}</small>
                </div>
                <div className="pd">
                  {p?.name ?? 'Unmapped pond'}
                  <small>
                    {p?.sector ?? '—'} · {p?.km ?? '?'} km
                  </small>
                </div>
                <div className="n">
                  {e.count}
                  <small>newts</small>
                </div>
                <button
                  type="button"
                  className="del"
                  aria-label={`Delete ${s?.name ?? 'record'} logged ${e.date}`}
                  onClick={() => onDelete(e.id)}
                >
                  ✕
                </button>
                {(e.behaviors.length > 0 || e.notes) && (
                  <div className="notes">
                    {e.behaviors.map((b) => (
                      <span className="beh" key={b}>
                        {b}
                      </span>
                    ))}
                    {e.notes && <span>{e.notes}</span>}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

/* ── finder module ──────────────────────────────────────────────── */
type Ranked = { pond: Pond; score: number }

type FinderProps = {
  target: string
  onTarget: (v: string) => void
  maxKm: number
  onMaxKm: (v: number) => void
  minPh: number
  onMinPh: (v: number) => void
  activeOnly: boolean
  onActiveOnly: (v: boolean) => void
  ranked: Ranked[]
  total: number
  onLogVisit: (pondId: string) => void
  onReset: () => void
}

const verdict = (score: number) => (score >= 75 ? 'Optimal' : score >= 55 ? 'Viable' : 'Limited')

function FinderPanel({
  target,
  onTarget,
  maxKm,
  onMaxKm,
  minPh,
  onMinPh,
  activeOnly,
  onActiveOnly,
  ranked,
  total,
  onLogVisit,
  onReset,
}: FinderProps) {
  const targetSpecies = speciesById(target) ?? SPECIES[0]

  return (
    <section className="panel" role="tabpanel" id="panel-finder" aria-labelledby="tab-finder">
      <div className="panel-head">
        <div>
          <h2>Pond Finder</h2>
          <p>Rank survey ponds against the selected newt</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="sonar" aria-hidden="true" />
          <span className="hint">Sonar sweep live</span>
        </div>
      </div>

      <div className="finder-grid">
        <div className="filters">
          <div className="field">
            <label htmlFor="find-species">Target species</label>
            <select id="find-species" value={target} onChange={(e) => onTarget(e.target.value)}>
              {SPECIES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <span className="mini-note">
              {targetSpecies.latin} · pH {targetSpecies.ph[0]}–{targetSpecies.ph[1]}
            </span>
          </div>

          <div className="field">
            <span className="field-label" id="km-label">
              Max distance
            </span>
            <input
              id="find-km"
              type="range"
              min={1}
              max={20}
              step={0.5}
              value={maxKm}
              aria-labelledby="km-label"
              onChange={(e) => onMaxKm(Number(e.target.value))}
            />
            <div className="slider-row" aria-hidden="true">
              <span>1 km</span>
              <b>{maxKm.toFixed(1)} km</b>
            </div>
          </div>

          <div className="field">
            <span className="field-label" id="ph-label">
              Min pH
            </span>
            <input
              id="find-ph"
              type="range"
              min={4.5}
              max={8}
              step={0.1}
              value={minPh}
              aria-labelledby="ph-label"
              onChange={(e) => onMinPh(Number(e.target.value))}
            />
            <div className="slider-row" aria-hidden="true">
              <span>4.5</span>
              <b>pH {minPh.toFixed(1)}</b>
            </div>
          </div>

          <button
            type="button"
            className="switch"
            aria-pressed={activeOnly}
            onClick={() => onActiveOnly(!activeOnly)}
          >
            <span aria-hidden="true" />
            Healthy ponds only
          </button>

          <button type="button" className="btn btn--ghost" onClick={onReset}>
            Reset filters
          </button>
        </div>

        <div>
          <div className="counts-line">
            <span>
              <b>{ranked.length}</b> of {total} ponds in range
            </span>
            <span>sorted by compatibility</span>
          </div>

          {ranked.length === 0 ? (
            <div className="empty">
              <b>No ponds in range</b>
              Widen the distance or lower the pH threshold.
              <div style={{ marginTop: 14 }}>
                <button type="button" className="btn btn--ghost" onClick={onReset}>
                  Reset filters
                </button>
              </div>
            </div>
          ) : (
            <div className="pond-list">
              {ranked.map(({ pond, score }, i) => (
                <article className={`pond${i === 0 ? ' top' : ''}`} key={pond.id}>
                  <div>
                    <div className="name">
                      {pond.name}
                      <em>{pond.sector}</em>
                      {i === 0 && <em style={{ color: 'var(--color-amber)' }}>primary signal</em>}
                    </div>
                    <div className="note">
                      {pond.km} km · {pond.status} · {pond.note}
                    </div>
                  </div>

                  <div className="readouts">
                    <div className="meter">
                      pH <b>{pond.ph.toFixed(1)}</b>
                      <div className="track">
                        <div className="fill" style={{ width: `${Math.min(100, (pond.ph / 9) * 100)}%` }} />
                      </div>
                    </div>
                    <div className="meter">
                      TEMP <b>{pond.temp.toFixed(1)}°C</b>
                      <div className="track">
                        <div
                          className="fill"
                          style={{ width: `${Math.min(100, (pond.temp / 24) * 100)}%`, background: 'var(--color-surge)' }}
                        />
                      </div>
                    </div>
                    <div className="meter">
                      DEPTH <b>{pond.depth} cm</b>
                      <div className="track">
                        <div className="fill" style={{ width: `${Math.min(100, pond.depth)}%` }} />
                      </div>
                    </div>
                    <div className="meter">
                      WEED <b>{pond.veg}%</b>
                      <div className="track">
                        <div
                          className="fill"
                          style={{ width: `${pond.veg}%`, background: 'var(--color-amber)' }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="score">
                    <b>
                      {score}
                      <i>%</i>
                    </b>
                    <span className={score >= 75 ? '' : score >= 55 ? 'viable' : 'limited'}>
                      {verdict(score)}
                    </span>
                  </div>

                  <div className="pond-actions">
                    <button type="button" className="btn btn--ghost" onClick={() => onLogVisit(pond.id)}>
                      ▸ Log visit
                    </button>
                    <span className="mini-note">
                      supports: {pond.veg}% weed cover · {pond.status}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* ── export module ──────────────────────────────────────────────── */
type ExportProps = {
  format: Fmt
  onFormat: (f: Fmt) => void
  text: string
  entries: Entry[]
  onCopy: () => void
  onDownload: () => void
  copied: boolean
}

function ExportPanel({ format, onFormat, text, entries, onCopy, onDownload, copied }: ExportProps) {
  const bytes = new Blob([text]).size
  const total = entries.reduce((n, e) => n + e.count, 0)
  const pct = Math.min(100, (bytes / 200_000) * 100)

  return (
    <section className="panel" role="tabpanel" id="panel-export" aria-labelledby="tab-export">
      <div className="panel-head">
        <div>
          <h2>Field Export</h2>
          <p>Package the log for offline archives or a survey lead</p>
        </div>
        <span className="hint">{entries.length} records staged</span>
      </div>

      <div className="export-grid">
        <div>
          <div className="fmt-switch" role="group" aria-label="Export format">
            {(['md', 'json', 'csv'] as const).map((f) => (
              <button
                key={f}
                type="button"
                className="tab"
                aria-pressed={format === f}
                onClick={() => onFormat(f)}
                style={
                  format === f
                    ? { background: 'var(--color-phos)', color: 'var(--color-void)' }
                    : undefined
                }
              >
                {f === 'md' ? 'Markdown' : f.toUpperCase()}
              </button>
            ))}
          </div>

          <pre className="preview" aria-label={`${format} export preview`} tabIndex={0}>
            {text}
          </pre>
        </div>

        <div className="export-meta">
          <div className="meta-row">
            <span>Station</span>
            <b>{STATION}</b>
          </div>
          <div className="meta-row">
            <span>Format</span>
            <b>{format === 'md' ? 'markdown' : format}</b>
          </div>
          <div className="meta-row">
            <span>Records</span>
            <b>{entries.length}</b>
          </div>
          <div className="meta-row">
            <span>Newts observed</span>
            <b>{total}</b>
          </div>
          <div className="meta-row">
            <span>Payload size</span>
            <b>{(bytes / 1024).toFixed(2)} KB</b>
          </div>

          <div className="meter-block">
            <div className="meta-row" style={{ borderBottom: 'none', paddingBottom: 0 }}>
              <span>Vault quota</span>
              <b>{pct < 1 ? '&lt;1' : pct.toFixed(0)}%</b>
            </div>
            <div className="track">
              <i style={{ width: `${pct}%` }} />
            </div>
          </div>

          <div className="export-actions">
            <button type="button" className="btn btn--amber" onClick={onCopy}>
              {copied ? '✓ Copied' : 'Copy payload'}
            </button>
            <button type="button" className="btn" onClick={onDownload}>
              Download .{format}
            </button>
          </div>

          <p className="warnline">
            Records live only in this browser vault. Copy or download before clearing site data.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ── app ────────────────────────────────────────────────────────── */
export default function App() {
  const [tab, setTab] = useState<Tab>('log')
  const [entries, setEntries] = useState<Entry[]>(() => loadEntries())
  const [toast, setToast] = useState<{ msg: string; key: number } | null>(null)
  const [now, setNow] = useState(() => new Date())
  const [boot, setBoot] = useState(true)
  const [confirmClear, setConfirmClear] = useState(false)
  const [copied, setCopied] = useState(false)

  const [draft, setDraft] = useState<Draft>({
    date: today(),
    speciesId: 'smooth',
    pondId: 'tansy',
    count: 1,
    behaviors: [],
    notes: '',
  })

  const [target, setTarget] = useState('crested')
  const [maxKm, setMaxKm] = useState(16)
  const [minPh, setMinPh] = useState(4.5)
  const [activeOnly, setActiveOnly] = useState(false)
  const [format, setFormat] = useState<Fmt>('md')

  useEffect(() => saveEntries(entries), [entries])
  useEffect(() => {
    const t = window.setTimeout(() => setBoot(false), 1150)
    return () => window.clearTimeout(t)
  }, [])
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(t)
  }, [])
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 2800)
    return () => window.clearTimeout(t)
  }, [toast])
  useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 2200)
    return () => window.clearTimeout(t)
  }, [copied])
  useEffect(() => {
    if (!confirmClear) return
    const t = window.setTimeout(() => setConfirmClear(false), 3200)
    return () => window.clearTimeout(t)
  }, [confirmClear])

  const notify = (msg: string) => setToast({ msg, key: Date.now() })

  const speciesCount = new Set(entries.map((e) => e.speciesId)).size
  const newtTotal = entries.reduce((n, e) => n + e.count, 0)

  const ranked = useMemo<Ranked[]>(() => {
    const s = speciesById(target) ?? SPECIES[0]
    return PONDS.filter((p) => p.km <= maxKm && p.ph >= minPh && (!activeOnly || p.status !== 'stressed'))
      .map((pond) => ({ pond, score: compatibility(s, pond) }))
      .sort((a, b) => b.score - a.score || a.pond.km - b.pond.km)
  }, [target, maxKm, minPh, activeOnly])

  const resolve = (e: Entry) => {
    const s = speciesById(e.speciesId)
    const p = pondById(e.pondId)
    return {
      species: s?.name ?? 'Unknown',
      latin: s?.latin ?? 'unverified',
      pond: p?.name ?? 'Unmapped',
      sector: p?.sector ?? '—',
    }
  }

  const exportText = useMemo(
    () => buildExport(entries, format, { station: STATION, operator: 'FIELD UNIT 04' }, resolve),
    [entries, format],
  )

  const commit = () => {
    const count = Math.max(1, Math.min(99, Math.floor(draft.count) || 1))
    const entry: Entry = { ...draft, count, id: uid(), ts: Date.now(), notes: draft.notes.trim() }
    setEntries((prev) => [entry, ...prev])
    setDraft((prev) => ({ ...prev, notes: '', behaviors: [], count: 1 }))
    notify('record committed to field vault')
  }

  const seed = () => {
    const samples: Entry[] = [
      {
        id: uid(),
        date: today(),
        speciesId: 'smooth',
        pondId: 'tansy',
        count: 4,
        behaviors: ['Basking', 'Foraging'],
        notes: 'Four adults on the south tansy fringe, water 14°C, clear.',
        ts: Date.now(),
      },
      {
        id: uid(),
        date: shiftDate(2),
        speciesId: 'crested',
        pondId: 'reed',
        count: 1,
        behaviors: ['Sheltering'],
        notes: 'Single male under reed mat, crest visible at dusk.',
        ts: Date.now() - 2 * 864e5,
      },
      {
        id: uid(),
        date: shiftDate(5),
        speciesId: 'palmate',
        pondId: 'copper',
        count: 2,
        behaviors: ['Courtship'],
        notes: 'Pair in leaf litter at the acid seep edge.',
        ts: Date.now() - 5 * 864e5,
      },
    ]
    setEntries(samples)
    notify('sample survey loaded · 3 records')
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(exportText)
      setCopied(true)
      notify('payload copied to clipboard')
    } catch {
      const ta = document.createElement('textarea')
      ta.value = exportText
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
        setCopied(true)
        notify('payload copied to clipboard')
      } catch {
        notify('copy blocked — use download')
      }
      document.body.removeChild(ta)
    }
  }

  const download = () => {
    const mime = format === 'json' ? 'application/json' : format === 'csv' ? 'text/csv' : 'text/markdown'
    const blob = new Blob([exportText], { type: `${mime};charset=utf-8` })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tansy-field-${today()}.${format}`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    notify(`export written · .${format}`)
  }

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const order: Tab[] = ['log', 'finder', 'export']
    const i = order.indexOf(tab)
    const next = order[(i + (e.key === 'ArrowRight' ? 1 : order.length - 1)) % order.length]
    setTab(next)
    document.getElementById(`tab-${next}`)?.focus()
  }

  const integrity =
    entries.length === 0
      ? 0
      : Math.round((entries.filter((e) => e.notes.length > 0).length / entries.length) * 100)

  const time = now.toLocaleTimeString('en-GB', { hour12: false })

  return (
    <>
      <div className="crt" aria-hidden="true" />
      {boot && <BootOverlay onSkip={() => setBoot(false)} />}

      <div className="app">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true" />
            NEWT<em>//</em>NOOK
          </div>
          <div className="topmeta">
            <span>
              SYS <b>{now.toISOString().slice(0, 10).replace(/-/g, '.')}</b>
            </span>
            <span>{time}</span>
            <span>SECTOR 07</span>
            <span className="rec">
              <i aria-hidden="true" /> REC
            </span>
          </div>
        </header>

        <div className="frame">
          <aside className="spine" aria-hidden="true">
            <span className="vt up">FIELD TERMINAL</span>
            <span className="ticks" />
            <span className="vt">TANSY MARSH · N-07</span>
          </aside>

          <main className="stage">
            <section className="hero">
              <div>
                <div className="kicker">Pocket field guide // pond newts</div>
                <h1>
                  <span className="glitch" data-text="Tansy">
                    Tansy
                  </span>{' '}
                  <span className="dim">Newt Nook</span>
                </h1>
                <p className="lede">
                  A pocket terminal for the pond surveyor. <b>Log sightings</b>, rank nearby ponds against a
                  target species, and <b>export clean field records</b> — no signal, no account, no cloud.
                </p>
                <div className="stats">
                  <div className="stat">
                    <span>Records</span>
                    <b>{String(entries.length).padStart(2, '0')}</b>
                  </div>
                  <div className="stat">
                    <span>Species</span>
                    <b>{String(speciesCount).padStart(2, '0')}</b>
                  </div>
                  <div className="stat">
                    <span>Newts</span>
                    <b>{String(newtTotal).padStart(2, '0')}</b>
                  </div>
                </div>
              </div>

              <div className="specimen">
                <div className="tagline">
                  <span>SPECIMEN // LIVE</span>
                  <span>L. VULGARIS</span>
                </div>
                <NewtArt />
                <div className="tagline">
                  <span>depth 0.6 m · 14.2°C</span>
                  <span className="rec">
                    <i aria-hidden="true" /> TRACKING
                  </span>
                </div>
                <span className="scan" aria-hidden="true" />
              </div>
            </section>

            <div className="tabs" role="tablist" aria-label="Field terminal modules" onKeyDown={onTabKey}>
              {(['log', 'finder', 'export'] as const).map((t, i) => (
                <button
                  key={t}
                  id={`tab-${t}`}
                  type="button"
                  role="tab"
                  className="tab"
                  aria-selected={tab === t}
                  aria-controls={`panel-${t}`}
                  tabIndex={tab === t ? 0 : -1}
                  onClick={() => setTab(t)}
                >
                  <span className="n">0{i + 1}</span>
                  {t === 'log' ? 'Newt Log' : t === 'finder' ? 'Pond Finder' : 'Field Export'}
                </button>
              ))}
            </div>

            {tab === 'log' && (
              <LogPanel
                entries={entries}
                draft={draft}
                onDraft={(patch) => setDraft((d) => ({ ...d, ...patch }))}
                onSubmit={commit}
                onSeed={seed}
                onDelete={(id) => {
                  setEntries((prev) => prev.filter((e) => e.id !== id))
                  notify('record removed from vault')
                }}
                onClear={() => {
                  setEntries([])
                  setConfirmClear(false)
                  notify('vault purged')
                }}
                confirming={confirmClear}
                onConfirm={setConfirmClear}
              />
            )}

            {tab === 'finder' && (
              <FinderPanel
                target={target}
                onTarget={setTarget}
                maxKm={maxKm}
                onMaxKm={setMaxKm}
                minPh={minPh}
                onMinPh={setMinPh}
                activeOnly={activeOnly}
                onActiveOnly={setActiveOnly}
                ranked={ranked}
                total={PONDS.length}
                onLogVisit={(pondId) => {
                  setDraft((d) => ({ ...d, pondId, date: today() }))
                  setTab('log')
                  notify('pond linked to new log entry')
                }}
                onReset={() => {
                  setMaxKm(16)
                  setMinPh(4.5)
                  setActiveOnly(false)
                }}
              />
            )}

            {tab === 'export' && (
              <ExportPanel
                format={format}
                onFormat={setFormat}
                text={exportText}
                entries={entries}
                onCopy={copy}
                onDownload={download}
                copied={copied}
              />
            )}

            <footer className="footer">
              <span>NEWT-OS v2.4.1 · local vault · no uplink</span>
              <span>{integrity}% records annotated</span>
              <span>Tansy Newt Nook</span>
            </footer>
          </main>

          <aside className="rail" aria-label="Telemetry">
            <div className="module">
              <h3>
                Specimen <b>live</b>
              </h3>
              <NewtArt />
              <p className="mini-note" style={{ marginTop: 6 }}>
                Smooth newt · 14.2°C · depth 0.6 m
              </p>
            </div>

            <div className="module">
              <h3>
                Pond-link <b>92%</b>
              </h3>
              <div className="signal" aria-hidden="true">
                {Array.from({ length: 6 }, (_, i) => (
                  <i key={i} className={i < 5 ? 'on' : ''} style={{ height: `${34 + i * 11}%` }} />
                ))}
              </div>
              <p className="mini-note" style={{ marginTop: 8 }}>
                4 nodes · 3.2 km mesh
              </p>
            </div>

            <div className="module">
              <h3>
                Packets <b>{entries.length}</b>
              </h3>
              <ul className="packets">
                {entries.slice(0, 3).map((e) => (
                  <li key={e.id}>
                    <b>{e.date.slice(5)}</b>
                    <span>
                      {speciesById(e.speciesId)?.name ?? 'unknown'} ×{e.count} @{' '}
                      {pondById(e.pondId)?.sector ?? '—'}
                    </span>
                  </li>
                ))}
                {entries.length === 0 && <li className="none">no packets received</li>}
              </ul>
            </div>

            <div className="module">
              <h3>Field integrity</h3>
              <div className="dial">
                <div className="ring">{integrity}%</div>
                <p>
                  records carrying
                  <br />
                  field notes
                </p>
              </div>
            </div>

            <div className="module">
              <h3>Advisory</h3>
              <p className="mini-note" style={{ lineHeight: 1.7 }}>
                Handle newts with wet hands only. Return to the exact capture point within 15 min.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {toast && (
        <div className="toast" role="status" aria-live="polite" key={toast.key}>
          <b aria-hidden="true">▸</b>
          {toast.msg}
        </div>
      )}
    </>
  )
}
