import { useRef } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { ISLANDS, KM_PER_UNIT, MAP_H, MAP_W, islandByCode } from '../data.ts'
import { legArcUnits, legGeometry, travelMinutes } from '../logic.ts'
import type { LegGeometry, Plan } from '../logic.ts'

interface Props {
  route: string[]
  plan: Plan
  hoverCode: string | null
  onPick: (code: string) => void
  onHover: (code: string | null) => void
}

const WAVES = [
  'M -20 96 C 150 64 310 132 486 102 S 812 72 1020 112',
  'M -20 206 C 168 178 322 236 512 210 S 808 182 1020 222',
  'M -20 330 C 190 300 330 368 520 340 S 822 310 1020 350',
  'M -20 452 C 176 428 344 490 526 462 S 828 436 1020 474',
  'M -20 574 C 196 548 338 612 530 582 S 838 552 1020 592',
  'M -20 664 C 178 640 360 688 540 668 S 830 644 1020 672',
]

const STRIPES = Array.from({ length: 11 }, (_, i) => 62 + i * 22)

export default function ArchipelagoMap({ route, plan, hoverCode, onPick, onHover }: Props) {
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([])

  const lastCode = route[route.length - 1]
  const lastIsland = lastCode ? islandByCode(lastCode) : undefined
  const hoverIsland = hoverCode && hoverCode !== lastCode ? islandByCode(hoverCode) : undefined

  let preview: { geometry: LegGeometry; km: number; min: number; name: string } | null = null
  if (lastIsland && hoverIsland) {
    const arc = legArcUnits(lastIsland, hoverIsland, plan.legs.length)
    const km = arc * KM_PER_UNIT
    preview = {
      geometry: legGeometry(lastIsland, hoverIsland, plan.legs.length),
      km,
      min: Math.max(1, Math.round(travelMinutes(km, plan.vessel.knots))),
      name: hoverIsland.name,
    }
  }

  function moveFocus(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    const n = ISLANDS.length
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % n
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + n) % n
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = n - 1
    if (next >= 0) {
      e.preventDefault()
      btnRefs.current[next]?.focus()
    }
  }

  return (
    <div
      className="map-stage relative isolate w-full overflow-hidden border border-neon-cyan/25 bg-ink-950"
      style={{ aspectRatio: '1000 / 700' }}
    >
      <svg
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label="Nautical chart of the Kagerō archipelago: nine islands in neon outline over a striped rising sun and gridded sea"
      >
        <defs>
          <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#07142c" />
            <stop offset="0.55" stopColor="#050a19" />
            <stop offset="1" stopColor="#0b0e28" />
          </linearGradient>
          <radialGradient id="seaGlow" cx="0.66" cy="0.2" r="0.75">
            <stop offset="0" stopColor="#ff2e88" stopOpacity="0.22" />
            <stop offset="0.5" stopColor="#8f6bff" stopOpacity="0.08" />
            <stop offset="1" stopColor="#04070f" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sunGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd23f" />
            <stop offset="0.28" stopColor="#ff4d2e" />
            <stop offset="0.72" stopColor="#ff2e88" />
            <stop offset="1" stopColor="#8f6bff" />
          </linearGradient>
          <pattern id="chartGrid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#24e6ff" strokeOpacity="0.1" strokeWidth="1" />
          </pattern>
          <pattern id="halftone" width="13" height="13" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.4" fill="#ff2e88" />
          </pattern>
          <clipPath id="sunClip">
            <circle cx="812" cy="146" r="132" />
          </clipPath>
        </defs>

        {/* sea field */}
        <rect width={MAP_W} height={MAP_H} fill="url(#seaGrad)" />
        <rect width={MAP_W} height={MAP_H} fill="url(#chartGrid)" />
        <rect width={MAP_W} height={MAP_H} fill="url(#seaGlow)" />

        {/* striped rising sun */}
        <circle cx="812" cy="146" r="164" fill="url(#halftone)" opacity="0.22" />
        <g clipPath="url(#sunClip)" opacity="0.9">
          <circle cx="812" cy="146" r="132" fill="url(#sunGrad)" opacity="0.82" />
          {STRIPES.map((y) => (
            <rect key={y} x="640" y={y} width="344" height="8" fill="#050a19" />
          ))}
        </g>
        <circle cx="812" cy="146" r="132" fill="none" stroke="#ffd23f" strokeOpacity="0.5" strokeWidth="1.4" />

        {/* depth contour rings around the central islet */}
        <g fill="none" stroke="#24e6ff" strokeOpacity="0.2">
          <ellipse cx="480" cy="320" rx="150" ry="86" transform="rotate(-14 480 320)" />
          <ellipse cx="480" cy="320" rx="228" ry="136" transform="rotate(-14 480 320)" strokeDasharray="5 8" />
          <ellipse cx="480" cy="320" rx="312" ry="190" transform="rotate(-14 480 320)" strokeOpacity="0.12" />
        </g>

        {/* swell lines */}
        <g fill="none" stroke="#24e6ff" strokeOpacity="0.15" strokeWidth="1.3">
          {WAVES.map((d, i) => (
            <path key={d} d={d} strokeDasharray={i % 2 ? '2 9' : undefined} />
          ))}
        </g>

        {/* amber shipping corridor */}
        <g fill="none" stroke="#ffd23f" strokeOpacity="0.28" strokeDasharray="14 10" strokeWidth="1.5">
          <path d="M 40 250 C 240 290 380 250 520 180 S 820 60 970 120" />
          <path d="M 60 650 C 250 610 420 650 600 620 S 860 560 980 500" strokeOpacity="0.18" />
        </g>

        {/* frame brackets */}
        <g fill="none" stroke="#ffd23f" strokeOpacity="0.75" strokeWidth="2.5">
          <path d="M 14 42 V 14 H 42" />
          <path d="M 958 14 H 986 V 42" />
          <path d="M 986 658 V 686 H 958" />
          <path d="M 42 686 H 14 V 658" />
        </g>

        {/* compass rose */}
        <g transform="translate(74 616)">
          <circle r="30" fill="#04070f" fillOpacity="0.55" stroke="#24e6ff" strokeOpacity="0.4" />
          <circle r="22" fill="none" stroke="#24e6ff" strokeOpacity="0.22" strokeDasharray="2 5" />
          <path d="M 0 -27 L 7 3 L 0 -4 L -7 3 Z" fill="#ffd23f" />
          <path d="M 0 27 L 6 3 L 0 7 L -6 3 Z" fill="#f4ecdc" fillOpacity="0.45" />
          <path d="M -22 0 H 22 M 0 -22 V 22" stroke="#24e6ff" strokeOpacity="0.28" />
          <text y="-36" textAnchor="middle" fill="#ffd23f" fontSize="20" fontFamily="Share Tech Mono, monospace">
            N
          </text>
          <text y="52" textAnchor="middle" fill="#f4ecdc" fillOpacity="0.7" fontSize="22" fontFamily="DotGothic16, monospace">
            北
          </text>
        </g>

        {/* scale bar: 10 km */}
        <g>
          <line x1="790" y1="662" x2="790" y2="674" stroke="#f4ecdc" strokeOpacity="0.7" strokeWidth="1.5" />
          <line x1="881" y1="662" x2="881" y2="674" stroke="#f4ecdc" strokeOpacity="0.7" strokeWidth="1.5" />
          <line x1="972" y1="662" x2="972" y2="674" stroke="#f4ecdc" strokeOpacity="0.7" strokeWidth="1.5" />
          <rect x="790" y="665" width="91" height="5" fill="#ffd23f" />
          <rect x="881" y="665" width="91" height="5" fill="#f4ecdc" fillOpacity="0.55" />
        </g>

        {/* route legs */}
        <g>
          {plan.legs.map((leg) => (
            <g key={`${leg.from.code}-${leg.to.code}-${leg.index}`}>
              <path d={leg.geometry.d} className="route-glow" />
              <path d={leg.geometry.d} className="route-draw" pathLength={1} />
              <path d={leg.geometry.d} className="route-flow" />
            </g>
          ))}
          {preview && <path d={preview.geometry.d} className="route-preview" />}
        </g>
      </svg>

      {/* readable overlays (HTML so they stay legible on small screens) */}
      <p className="map-coord" aria-hidden="true">
        SECTOR 04 // KAGERŌ INLAND SEA
      </p>
      <p className="map-coord-right" aria-hidden="true">
        <span className="live-dot" /> 34°12′N · 135°08′E
      </p>
      <p className="map-scale-label" aria-hidden="true">
        10 KM
      </p>
      {preview ? (
        <p className="map-preview" aria-hidden="true">
          → {preview.name.toUpperCase()} +{preview.km.toFixed(1)} KM · {preview.min} MIN
        </p>
      ) : null}

      {/* islands as native buttons for full keyboard + screen reader support */}
      {ISLANDS.map((isl, idx) => {
        const order = route.lastIndexOf(isl.code)
        const isLast = route.length > 0 && route[route.length - 1] === isl.code
        const state = isLast ? 'last' : order >= 0 ? 'on' : 'idle'
        const labelTop = isl.y > 480
        const style = {
          left: `${(isl.x / MAP_W) * 100}%`,
          top: `${(isl.y / MAP_H) * 100}%`,
          '--tilt': `${isl.tilt}deg`,
        } as CSSProperties
        return (
          <button
            key={isl.code}
            ref={(el) => {
              btnRefs.current[idx] = el
            }}
            type="button"
            className="island"
            style={style}
            data-state={state}
            aria-pressed={order >= 0}
            aria-label={`${isl.name} (${isl.kanji}), ${isl.note}.${
              isLast
                ? ` Current last stop, stop ${order + 1}.`
                : order >= 0
                  ? ` Stop ${order + 1} on this lane. Activate to revisit.`
                  : ' Activate to add to the lane.'
            }`}
            onClick={() => onPick(isl.code)}
            onMouseEnter={() => onHover(isl.code)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(isl.code)}
            onBlur={() => onHover(null)}
            onKeyDown={(e) => moveFocus(e, idx)}
          >
            <span className="island__halo" aria-hidden="true" />
            <span className="island__core" aria-hidden="true">
              <span className="island__kanji">{isl.kanji}</span>
            </span>
            {order >= 0 ? (
              <span className="island__order" aria-hidden="true">
                {order + 1}
              </span>
            ) : null}
            <span
              className={`island__label${labelTop ? ' island__label--top' : ''}`}
              aria-hidden="true"
            >
              {isl.name}
            </span>
          </button>
        )
      })}
    </div>
  )
}
