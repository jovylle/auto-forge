import type { CSSProperties, RefObject } from 'react'
import { dayOffset, fmtClock, fmtDuration, fmtKm, fmtNm } from '../logic.ts'
import type { Leg, Plan } from '../logic.ts'

const ACCENTS = ['#24e6ff', '#ff2e88', '#ffd23f', '#58ffc9']

interface PanelProps {
  plan: Plan
  permalink: string
  copied: boolean
  copyMsg: string
  inputRef: RefObject<HTMLInputElement | null>
  onCopy: () => void
}

function LegCard({ leg }: { leg: Leg }) {
  const accent = ACCENTS[leg.index % ACCENTS.length]
  const style = { '--i': leg.index, '--accent': accent } as CSSProperties
  return (
    <li className="leg-card" style={style}>
      <div className="flex items-start gap-3">
        <span className="leg-index" aria-hidden="true">
          {String(leg.index + 1).padStart(2, '0')}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="jp-tag" lang="ja">
              {leg.from.kanji}
            </span>
            <span className="leg-route">{leg.from.name}</span>
            <span className="leg-arrow" aria-hidden="true">
              ⟶
            </span>
            <span className="leg-route">{leg.to.name}</span>
            <span className="jp-tag" lang="ja">
              {leg.to.kanji}
            </span>
          </div>
          <p className="mt-1 font-mono text-[10px] tracking-wider text-bone/50 uppercase">
            {leg.from.pier} → {leg.to.pier}
          </p>
          <dl className="mt-3 grid grid-cols-3 gap-2">
            <div className="leg-metric">
              <dt>DIST</dt>
              <dd>{fmtKm(leg.km)}</dd>
            </div>
            <div className="leg-metric">
              <dt>SAIL</dt>
              <dd>{fmtDuration(leg.travelMin)}</dd>
            </div>
            <div className="leg-metric">
              <dt>CLOCK</dt>
              <dd>
                {fmtClock(leg.departMin)}
                <span className="text-bone/45">–</span>
                {fmtClock(leg.arriveMin)}
              </dd>
            </div>
          </dl>
          {leg.dwellMin > 0 ? (
            <p className="mt-2 font-mono text-[10px] tracking-wider text-neon-amber/85 uppercase">
              ⏸ {leg.dwellMin} min berthed at {leg.to.name} pier
            </p>
          ) : null}
        </div>
      </div>
    </li>
  )
}

export default function TravelPanel({ plan, permalink, copied, copyMsg, inputRef, onCopy }: PanelProps) {
  const hasLane = plan.legs.length > 0
  const overnight = hasLane ? dayOffset(plan.departMin, plan.arriveMin) : 0
  const statusText = hasLane
    ? `Lane with ${plan.stops.length} stops, ${fmtKm(plan.totalKm)}, total ${fmtDuration(plan.totalMin)}, departing ${fmtClock(plan.departMin)}, arriving ${fmtClock(plan.arriveMin)}.`
    : plan.stops.length === 1
      ? `${plan.stops[0].name} selected. Add a second island to finish the lane.`
      : 'No stops selected. Activate two or more islands to plot a lane.'

  return (
    <div className="flex flex-col gap-5">
      {/* ── Voyage estimate hero card ─────────────────────────── */}
      <section className="hud-panel total-card px-5 pt-5 pb-5 sm:px-6" aria-labelledby="total-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 id="total-heading" className="kicker text-neon-cyan">
            VOYAGE ESTIMATE <span className="text-bone/40">//</span>{' '}
            <span lang="ja" className="font-jp">
              所要時間
            </span>
          </h2>
          <span className="chip" aria-hidden="true">
            {plan.stops.length} STOPS
          </span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-4">
          <div>
            <p className="kicker text-bone/50">ETA · ARRIVAL</p>
            <p
              className={`font-mono text-[clamp(3.1rem,10vw,4.7rem)] leading-[0.9] tracking-tight ${
                hasLane ? 'text-neon-amber eta-glow' : 'text-bone/25'
              }`}
            >
              {hasLane ? fmtClock(plan.arriveMin) : '--:--'}
              {overnight > 0 ? (
                <sup className="ml-1 align-super font-mono text-base text-neon-pink">+{overnight}d</sup>
              ) : null}
            </p>
          </div>
          <div className="hidden shrink-0 text-right font-jp text-[10px] leading-relaxed tracking-[0.3em] text-neon-cyan/60 sm:block" aria-hidden="true">
            <p>出港</p>
            <p className="text-neon-pink/70">到着</p>
            <p>記録</p>
          </div>
        </div>

        <p className="mt-3 font-mono text-[11px] tracking-wider text-bone/65">
          {hasLane
            ? `DEPART ${fmtClock(plan.departMin)} → ARRIVE ${fmtClock(plan.arriveMin)} · TOTAL ${fmtDuration(plan.totalMin)}`
            : plan.stops.length === 1
              ? 'ADD ONE MORE ISLAND TO COMPUTE THE CROSSING'
              : 'ACTIVATE TWO ISLANDS TO PLOT A LANE'}
        </p>

        <dl className="metrics mt-5 grid grid-cols-3">
          <div>
            <dt>DISTANCE</dt>
            <dd>{hasLane ? fmtKm(plan.totalKm) : '0.0 km'}</dd>
            <small>{hasLane ? fmtNm(plan.totalKm) : '0.0 nm'}</small>
          </div>
          <div>
            <dt>TRAVEL TIME</dt>
            <dd>{hasLane ? fmtDuration(plan.totalMin) : '—'}</dd>
            <small>
              {plan.vessel.knots} kn · {hasLane ? fmtDuration(plan.travelMin) : '0 min'} sailing
            </small>
          </div>
          <div>
            <dt>ONBOARD</dt>
            <dd>{plan.stops.length} stops</dd>
            <small>{plan.dwellMin > 0 ? `${plan.dwellMin} min berthed` : 'no berth stops'}</small>
          </div>
        </dl>

        <p className="sr-only" role="status" aria-live="polite">
          {statusText}
        </p>
      </section>

      {/* ── Leg cards ─────────────────────────────────────────── */}
      <section aria-labelledby="legs-heading">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="legs-heading" className="section-title">
            LEG READOUT <span className="text-bone/35">//</span>{' '}
            <span lang="ja" className="font-jp text-neon-pink">
              区間
            </span>
          </h2>
          <span className="kicker text-bone/45">{plan.legs.length} LEGS</span>
        </div>

        {hasLane ? (
          <ol className="flex flex-col gap-3">
            {plan.legs.map((leg) => (
              <LegCard key={`${leg.from.code}-${leg.to.code}-${leg.index}`} leg={leg} />
            ))}
          </ol>
        ) : (
          <div className="empty-lane">
            <p className="font-jp text-2xl text-neon-cyan/70" aria-hidden="true">
              航路未設定
            </p>
            <p className="mt-2 font-mono text-[11px] leading-relaxed tracking-wider text-bone/60 uppercase">
              No legs yet. Tab to the chart, press Enter on an island to moor, then Enter on the next
              island to draw a lane.
            </p>
          </div>
        )}
      </section>

      {/* ── Permalink share panel ─────────────────────────────── */}
      <section className="hud-panel p-5" aria-labelledby="share-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 id="share-heading" className="section-title">
            SHARE LANE <span className="text-bone/35">//</span>{' '}
            <span lang="ja" className="font-jp text-neon-cyan">
              共有
            </span>
          </h2>
          <span className="chip" aria-hidden="true">
            URL
          </span>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="permalink" className="sr-only">
            Shareable route permalink
          </label>
          <input
            id="permalink"
            ref={inputRef}
            className="permalink"
            type="text"
            readOnly
            value={permalink}
            spellCheck={false}
            onFocus={(e) => e.currentTarget.select()}
          />
          <button type="button" className={`btn-primary${copied ? ' is-copied' : ''}`} onClick={onCopy}>
            {copied ? 'COPIED ✓' : 'COPY LINK'}
          </button>
        </div>
        <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-wider text-bone/50 uppercase">
          {copyMsg === 'manual'
            ? 'Clipboard blocked — link is selected above. Press Ctrl/⌘ + C.'
            : 'Stops, vessel and departure are encoded in the URL. Paste it anywhere to restore this lane.'}
        </p>
        <p role="status" aria-live="polite" className="sr-only">
          {copied ? 'Permalink copied to clipboard.' : ''}
        </p>
      </section>
    </div>
  )
}
