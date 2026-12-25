// Pure routing, timing and permalink logic. No DOM / React imports so this
// module can be exercised by scripts/selfcheck.mjs under plain Node.

import {
  DEFAULT_DEPARTURE,
  DEFAULT_VESSEL,
  DWELL_MIN,
  ISLANDS,
  KM_PER_UNIT,
  VESSELS,
  islandByCode,
  vesselByCode,
} from './data.ts'
import type { Island, Vessel } from './data.ts'

export interface Pt {
  x: number
  y: number
}

export interface LegGeometry {
  ctrl: Pt
  d: string
}

export interface Leg {
  index: number
  from: Island
  to: Island
  geometry: LegGeometry
  km: number
  travelMin: number
  dwellMin: number
  departMin: number
  arriveMin: number
}

export interface Plan {
  stops: Island[]
  legs: Leg[]
  totalKm: number
  totalNm: number
  travelMin: number
  dwellMin: number
  totalMin: number
  departMin: number
  arriveMin: number
  vessel: Vessel
}

const VALID_CODES = new Set(ISLANDS.map((i) => i.code))

/** Filter to known islands and collapse consecutive duplicates. */
export function normalizeRoute(codes: readonly string[]): string[] {
  const out: string[] = []
  for (const code of codes) {
    if (!VALID_CODES.has(code)) continue
    if (out[out.length - 1] === code) continue
    out.push(code)
  }
  return out
}

/** Append a stop; clicking the current last stop is a no-op. */
export function addStop(route: readonly string[], code: string): string[] {
  if (!VALID_CODES.has(code) || route[route.length - 1] === code) return [...route]
  return [...route, code]
}

export function undoStop(route: readonly string[]): string[] {
  return route.slice(0, -1)
}

export function reverseRoute(route: readonly string[]): string[] {
  return [...route].reverse()
}

/** Quadratic arc between two islands, bowing alternately to avoid overlap. */
export function legGeometry(from: Pt, to: Pt, index: number): LegGeometry {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const dist = Math.hypot(dx, dy) || 1
  const bow = Math.min(110, dist * 0.16) * (index % 2 === 0 ? 1 : -1)
  const nx = -dy / dist
  const ny = dx / dist
  const ctrl = {
    x: (from.x + to.x) / 2 + nx * bow,
    y: (from.y + to.y) / 2 + ny * bow,
  }
  return {
    ctrl,
    d: `M ${from.x} ${from.y} Q ${ctrl.x} ${ctrl.y} ${to.x} ${to.y}`,
  }
}

export function quadPoint(a: Pt, ctrl: Pt, b: Pt, t: number): Pt {
  const u = 1 - t
  return {
    x: u * u * a.x + 2 * u * t * ctrl.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * ctrl.y + t * t * b.y,
  }
}

/** Arc length of the quadratic leg in map units (32-segment polyline). */
export function legArcUnits(from: Pt, to: Pt, index: number): number {
  const { ctrl } = legGeometry(from, to, index)
  let len = 0
  let prev = quadPoint(from, ctrl, to, 0)
  for (let s = 1; s <= 32; s++) {
    const p = quadPoint(from, ctrl, to, s / 32)
    len += Math.hypot(p.x - prev.x, p.y - prev.y)
    prev = p
  }
  return len
}

export function travelMinutes(km: number, knots: number): number {
  if (km <= 0 || knots <= 0) return 0
  return (km / (knots * 1.852)) * 60
}

export function buildPlan(
  routeCodes: readonly string[],
  vesselCode: string = DEFAULT_VESSEL,
  departMin: number = parseClock(DEFAULT_DEPARTURE) ?? 510,
): Plan {
  const vessel = vesselByCode(vesselCode) ?? VESSELS[1]
  const stops = normalizeRoute(routeCodes)
    .map((c) => islandByCode(c))
    .filter((i): i is Island => Boolean(i))

  const legs: Leg[] = []
  let cursor = departMin
  let totalKm = 0
  let travelMin = 0
  let dwellMin = 0

  for (let i = 0; i < stops.length - 1; i++) {
    const from = stops[i]
    const to = stops[i + 1]
    const geometry = legGeometry(from, to, i)
    const arc = legArcUnits(from, to, i)
    const km = arc * KM_PER_UNIT
    // Round each crossing to whole minutes so leg clocks always add up to the ETA.
    const mins = Math.max(1, Math.round(travelMinutes(km, vessel.knots)))
    const dwell = i < stops.length - 2 ? DWELL_MIN : 0
    legs.push({
      index: i,
      from,
      to,
      geometry,
      km,
      travelMin: mins,
      dwellMin: dwell,
      departMin: cursor,
      arriveMin: cursor + mins,
    })
    totalKm += km
    travelMin += mins
    dwellMin += dwell
    cursor += mins + dwell
  }

  return {
    stops,
    legs,
    totalKm,
    totalNm: totalKm / 1.852,
    travelMin,
    dwellMin,
    totalMin: travelMin + dwellMin,
    departMin,
    arriveMin: departMin + travelMin + dwellMin,
    vessel,
  }
}

export function fmtKm(km: number): string {
  return `${km.toFixed(1)} km`
}

export function fmtNm(km: number): string {
  return `${(km / 1.852).toFixed(1)} nm`
}

export function fmtDuration(min: number): string {
  const total = Math.max(0, Math.round(min))
  if (total < 60) return `${total} min`
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${h}h ${String(m).padStart(2, '0')}m`
}

/** 24h clock label; wraps around midnight. */
export function fmtClock(min: number): string {
  const wrapped = ((Math.round(min) % 1440) + 1440) % 1440
  const h = Math.floor(wrapped / 60)
  const m = wrapped % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function dayOffset(departMin: number, arriveMin: number): number {
  return Math.floor((departMin + Math.max(0, arriveMin - departMin)) / 1440)
}

export function parseClock(value: string | null | undefined): number | null {
  if (!value) return null
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim())
  if (m) return Number(m[1]) * 60 + Number(m[2])
  const c = /^([01]\d|2[0-3])([0-5]\d)$/.exec(value.trim())
  if (c) return Number(c[1]) * 60 + Number(c[2])
  return null
}

export function clockParam(min: number): string {
  return fmtClock(min).replace(':', '')
}

export interface LaneQuery {
  route: string[] | null
  vessel: string | null
  departure: string | null
}

/** Build the canonical query string (without leading "?"). */
export function encodeLane(route: readonly string[], vesselCode: string, departure: string): string {
  const v = vesselByCode(vesselCode)?.code ?? DEFAULT_VESSEL
  const dep = parseClock(departure) !== null ? departure : DEFAULT_DEPARTURE
  const codes = normalizeRoute(route)
  return `r=${codes.join('-')}&v=${v}&d=${dep.replace(':', '')}`
}

/** Read lane state from a location.search. Missing `r` → route is null. */
export function decodeLane(search: string): LaneQuery {
  const params = new URLSearchParams(search)
  let route: string[] | null = null
  if (params.has('r')) {
    const raw = params.get('r') ?? ''
    route = normalizeRoute(raw.split(/[-,\s]+/).filter(Boolean))
  }
  const vRaw = params.get('v')
  const vessel = vRaw && vesselByCode(vRaw) ? vRaw : null
  const dRaw = params.get('d')
  const dep = parseClock(dRaw)
  return { route, vessel, departure: dep === null ? null : fmtClock(dep) }
}

export function encodeStored(route: readonly string[], vesselCode: string, departure: string): string {
  return JSON.stringify({ route: normalizeRoute(route), vessel: vesselCode, departure })
}

export interface StoredLane {
  route: string[]
  vessel: string
  departure: string
}

export function decodeStored(raw: string | null): StoredLane | null {
  if (!raw) return null
  try {
    const obj: unknown = JSON.parse(raw)
    if (!obj || typeof obj !== 'object') return null
    const rec = obj as Record<string, unknown>
    if (!Array.isArray(rec.route)) return null
    const route = normalizeRoute(rec.route.filter((x): x is string => typeof x === 'string'))
    const vessel =
      typeof rec.vessel === 'string' && vesselByCode(rec.vessel) ? rec.vessel : DEFAULT_VESSEL
    const dep = parseClock(typeof rec.departure === 'string' ? rec.departure : null) ?? parseClock(DEFAULT_DEPARTURE) ?? 510
    return { route, vessel, departure: fmtClock(dep) }
  } catch {
    return null
  }
}
