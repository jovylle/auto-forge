// Plain-Node self-check for src/logic.ts (run: npm run check).
// Node >= 22.18 strips erasable TypeScript types natively.
import assert from 'node:assert/strict'
import {
  addStop,
  buildPlan,
  clockParam,
  dayOffset,
  decodeLane,
  decodeStored,
  encodeLane,
  encodeStored,
  fmtClock,
  fmtDuration,
  legArcUnits,
  legGeometry,
  normalizeRoute,
  parseClock,
  reverseRoute,
  undoStop,
} from '../src/logic.ts'
import { ISLANDS, KM_PER_UNIT, vesselByCode } from '../src/data.ts'

const hig = ISLANDS.find((i) => i.code === 'hig')
const kom = ISLANDS.find((i) => i.code === 'kom')
const aka = ISLANDS.find((i) => i.code === 'aka')
assert.ok(hig && kom && aka)

// Geometry: bowed arc is longer than the straight chord, and never absurd.
const arc = legArcUnits(hig, kom, 0)
const chord = Math.hypot(kom.x - hig.x, kom.y - hig.y)
assert.ok(arc > chord && arc < chord * 1.2, `arc ${arc} vs chord ${chord}`)
const g = legGeometry(hig, kom, 0)
assert.match(g.d, /^M 105 420 Q /)

// Plan: 3 stops → 2 legs, one dwell at the middle stop, arrival adds up.
const plan = buildPlan(['hig', 'kom', 'aka'], 'cat', parseClock('08:30'))
assert.equal(plan.legs.length, 2)
assert.equal(plan.stops.length, 3)
assert.equal(plan.dwellMin, 4)
assert.ok(plan.totalKm > 25 && plan.totalKm < 45, `totalKm ${plan.totalKm}`)
const catKmh = vesselByCode('cat').knots * 1.852
// Leg minutes are rounded to whole minutes, so allow 1 min of rounding per leg.
assert.ok(Math.abs(plan.totalMin - ((plan.totalKm / catKmh) * 60 + 4)) <= 2)
assert.equal(plan.legs.reduce((sum, l) => sum + l.travelMin + l.dwellMin, 0), plan.totalMin)
assert.equal(plan.legs[1].departMin, plan.legs[0].arriveMin + 4)
assert.equal(parseClock(fmtClock(plan.arriveMin)), Math.round(plan.arriveMin) % 1440)
assert.equal(fmtClock(plan.departMin), '08:30')
assert.ok(plan.arriveMin > plan.departMin)
const fast = buildPlan(['hig', 'kom', 'aka'], 'hyd', 510)
const slow = buildPlan(['hig', 'kom', 'aka'], 'loc', 510)
assert.ok(fast.totalMin < plan.totalMin && plan.totalMin < slow.totalMin)
assert.equal(fast.totalKm, plan.totalKm) // speed does not change distance

// Single stop / empty route produce no legs and no NaN.
assert.equal(buildPlan(['kom']).legs.length, 0)
assert.equal(buildPlan([]).totalKm, 0)
assert.equal(buildPlan(['kom', 'kom', 'aka']).legs.length, 1)

// Clock wrap + formatting.
assert.equal(fmtClock(0), '00:00')
assert.equal(fmtClock(1439), '23:59')
assert.equal(fmtClock(1440 + 65), '01:05')
assert.equal(dayOffset(1410, 1470), 1)
assert.equal(fmtDuration(45), '45 min')
assert.equal(fmtDuration(64.4), '1h 04m')
assert.equal(parseClock('23:59'), 1439)
assert.equal(parseClock('24:00'), null)
assert.equal(parseClock('8:30'), null)
assert.equal(clockParam(510), '0830')

// Route editing.
assert.deepEqual(addStop(['hig'], 'kom'), ['hig', 'kom'])
assert.deepEqual(addStop(['hig', 'kom'], 'kom'), ['hig', 'kom'])
assert.deepEqual(addStop(['hig'], 'nope'), ['hig'])
assert.deepEqual(undoStop(['hig', 'kom']), ['hig'])
assert.deepEqual(reverseRoute(['hig', 'kom', 'aka']), ['aka', 'kom', 'hig'])
assert.deepEqual(normalizeRoute(['kom', 'kom', 'x', 'aka', 'kom']), ['kom', 'aka', 'kom'])

// Permalinks round-trip; hostile input is ignored.
const q = encodeLane(['kom', 'hig', 'aka'], 'hyd', '06:05')
assert.equal(q, 'r=kom-hig-aka&v=hyd&d=0605')
assert.deepEqual(decodeLane('?' + q), { route: ['kom', 'hig', 'aka'], vessel: 'hyd', departure: '06:05' })
assert.deepEqual(decodeLane('?r=&v=zzz&d=9999'), { route: [], vessel: null, departure: null })
assert.deepEqual(decodeLane(''), { route: null, vessel: null, departure: null })
assert.deepEqual(decodeLane('?r=kom-__proto__-aka&v=cat&d=0830').route, ['kom', 'aka'])
// Round-trip preserves an empty cleared route explicitly.
assert.deepEqual(decodeLane('?' + encodeLane([], 'loc', '23:15')), {
  route: [],
  vessel: 'loc',
  departure: '23:15',
})

// localStorage payload validation.
assert.deepEqual(decodeStored(encodeStored(['hig', 'kom'], 'loc', '10:00')), {
  route: ['hig', 'kom'],
  vessel: 'loc',
  departure: '10:00',
})
assert.deepEqual(decodeStored(null), null)
assert.deepEqual(decodeStored('{oops'), null)
assert.deepEqual(decodeStored('{"route":["kom","bad"],"vessel":"bad","departure":"nope"}'), {
  route: ['kom'],
  vessel: 'cat',
  departure: '08:30',
})

// Scale sanity: map is ~55 km wide at 55 m per unit.
assert.ok(1000 * KM_PER_UNIT === 55)

console.log('selfcheck ok — geometry, timing, permalink and storage rules verified')
