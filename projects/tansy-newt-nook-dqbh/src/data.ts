export type Species = {
  id: string
  name: string
  latin: string
  ph: [number, number]
  temp: [number, number]
  depth: [number, number]
  veg: number
  traits: string[]
  risk: string
}

export type Pond = {
  id: string
  name: string
  sector: string
  ph: number
  temp: number
  depth: number
  veg: number
  km: number
  status: 'thriving' | 'stressed' | 'survey'
  note: string
}

export const SPECIES: Species[] = [
  {
    id: 'smooth',
    name: 'Smooth Newt',
    latin: 'Lissotriton vulgaris',
    ph: [6.2, 7.8],
    temp: [8, 19],
    depth: [20, 60],
    veg: 45,
    traits: ['lowland ponds', 'weed-dense margins'],
    risk: 'LC',
  },
  {
    id: 'crested',
    name: 'Great Crested Newt',
    latin: 'Triturus cristatus',
    ph: [6.5, 8],
    temp: [9, 17],
    depth: [40, 90],
    veg: 60,
    traits: ['deep water', 'fish-free'],
    risk: 'NT',
  },
  {
    id: 'palmate',
    name: 'Palmate Newt',
    latin: 'Lissotriton helveticus',
    ph: [4.8, 6.8],
    temp: [6, 16],
    depth: [15, 45],
    veg: 35,
    traits: ['acidic pools', 'heathland'],
    risk: 'LC',
  },
  {
    id: 'redspotted',
    name: 'Red-spotted Newt',
    latin: 'Notophthalmus viridescens',
    ph: [5.8, 7.4],
    temp: [10, 20],
    depth: [25, 70],
    veg: 50,
    traits: ['eft phase', 'fish-free'],
    risk: 'LC',
  },
  {
    id: 'alpine',
    name: 'Alpine Newt',
    latin: 'Ichthyosaura alpestris',
    ph: [6, 7.9],
    temp: [5, 15],
    depth: [30, 80],
    veg: 40,
    traits: ['cold springs', 'upland'],
    risk: 'LC',
  },
  {
    id: 'marbled',
    name: 'Marbled Newt',
    latin: 'Triturus marmoratus',
    ph: [6.4, 7.9],
    temp: [9, 18],
    depth: [35, 85],
    veg: 55,
    traits: ['dense macrophyte', 'nocturnal'],
    risk: 'VU',
  },
  {
    id: 'firebelly',
    name: 'Fire-bellied Newt',
    latin: 'Cynops pyrrhogaster',
    ph: [6, 7.6],
    temp: [12, 22],
    depth: [20, 55],
    veg: 55,
    traits: ['warm shallows', 'rice ponds'],
    risk: 'NT',
  },
]

export const PONDS: Pond[] = [
  {
    id: 'tansy',
    name: 'Tansy Marsh',
    sector: 'TC-07',
    ph: 6.9,
    temp: 14.2,
    depth: 52,
    veg: 72,
    km: 0.4,
    status: 'thriving',
    note: 'Reference site // dense tansy fringe',
  },
  {
    id: 'alder',
    name: 'Alder Hollow',
    sector: 'AH-02',
    ph: 6.4,
    temp: 12.8,
    depth: 38,
    veg: 58,
    km: 1.9,
    status: 'thriving',
    note: 'Shaded basin // leaf litter shelf',
  },
  {
    id: 'copper',
    name: 'Copper Seep',
    sector: 'CS-11',
    ph: 5.6,
    temp: 9.4,
    depth: 22,
    veg: 31,
    km: 3.2,
    status: 'stressed',
    note: 'Low pH // mineral seep inflow',
  },
  {
    id: 'reed',
    name: 'Reed Gate',
    sector: 'RG-04',
    ph: 7.3,
    temp: 17.6,
    depth: 74,
    veg: 64,
    km: 5.7,
    status: 'thriving',
    note: 'Deep basin // fish present',
  },
  {
    id: 'sedge',
    name: 'Sedge Kiln',
    sector: 'SK-09',
    ph: 6.1,
    temp: 15.1,
    depth: 29,
    veg: 44,
    km: 8.4,
    status: 'survey',
    note: 'Reed cut 2024 // pending resurvey',
  },
  {
    id: 'fernbrake',
    name: 'Fernbrake',
    sector: 'FB-01',
    ph: 6.8,
    temp: 11.2,
    depth: 61,
    veg: 77,
    km: 11.6,
    status: 'thriving',
    note: 'Spring-fed // charophyte beds',
  },
  {
    id: 'chapel',
    name: 'Tin Chapel',
    sector: 'TC-13',
    ph: 7.6,
    temp: 19.8,
    depth: 33,
    veg: 18,
    km: 14.2,
    status: 'stressed',
    note: 'Runoff // algae bloom',
  },
]

export const BEHAVIORS = ['Basking', 'Foraging', 'Courtship', 'Sheltering', 'Spawning'] as const

const band = (v: number, [lo, hi]: [number, number], tol: number) => {
  if (v >= lo && v <= hi) return 1
  const miss = v < lo ? lo - v : v - hi
  return Math.max(0, 1 - miss / tol)
}

export function compatibility(s: Species, p: Pond): number {
  const parts = [
    band(p.ph, s.ph, 1.4) * 0.3,
    band(p.temp, s.temp, 4) * 0.3,
    band(p.depth, s.depth, (s.depth[1] - s.depth[0]) / 2) * 0.2,
    (p.veg >= s.veg ? 1 : p.veg / s.veg) * 0.2,
  ]
  const total = parts.reduce((a, b) => a + b, 0)
  const penalty = p.status === 'stressed' ? 0.86 : 1
  return Math.round(Math.min(99, Math.max(4, total * 100 * penalty)))
}

export const speciesById = (id: string) => SPECIES.find((s) => s.id === id)
export const pondById = (id: string) => PONDS.find((p) => p.id === id)
