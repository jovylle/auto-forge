// Static world data for the Kagerō archipelago. Map coordinates are in a
// 1000 × 700 SVG viewBox; 1 map unit = 55 m of open water.

export interface Island {
  /** Stable permalink code (3 letters). */
  code: string
  name: string
  kanji: string
  reading: string
  x: number
  y: number
  pier: string
  note: string
  /** Decorative blob rotation, degrees. */
  tilt: number
}

export interface Vessel {
  /** Stable permalink code. */
  code: string
  name: string
  kanji: string
  knots: number
  note: string
}

export const MAP_W = 1000
export const MAP_H = 700
export const KM_PER_UNIT = 0.055
export const DWELL_MIN = 4

/** Tab order runs roughly NW → N → NE → E → SE → S → W → centre. */
export const ISLANDS: Island[] = [
  { code: 'kom', name: 'Komoda', kanji: '小茂田', reading: 'こもだ', x: 150, y: 150, pier: 'Komoda Ōhashi Pier', note: 'North gate harbour · fish market', tilt: -8 },
  { code: 'aka', name: 'Akashi', kanji: '明石', reading: 'あかし', x: 420, y: 105, pier: 'Akashi Lantern Pier', note: 'Tide clocks & tea houses', tilt: 12 },
  { code: 'tan', name: 'Tanuki', kanji: '狸島', reading: 'たぬきじま', x: 735, y: 165, pier: 'Tanuki Cove Pier', note: 'Night market islets', tilt: -14 },
  { code: 'nag', name: 'Nagi', kanji: '凪', reading: 'なぎ', x: 870, y: 390, pier: 'Nagi Calmwater Pier', note: 'Glassworks on the east swell', tilt: 9 },
  { code: 'mir', name: 'Mirai', kanji: '未来', reading: 'みらい', x: 790, y: 595, pier: 'Mirai Ring Pier', note: 'Solar atoll · sea farms', tilt: 20 },
  { code: 'shi', name: 'Shiranui', kanji: '不知火', reading: 'しらぬい', x: 610, y: 500, pier: 'Shiranui Phantom Pier', note: 'Mirage lights & shipyards', tilt: -6 },
  { code: 'yob', name: 'Yobune', kanji: '呼舟', reading: 'よぶね', x: 300, y: 560, pier: 'Yobune Bell Pier', note: 'Calling-boat shrine cove', tilt: 14 },
  { code: 'hig', name: 'Higan', kanji: '彼岸', reading: 'ひがん', x: 105, y: 420, pier: 'Higan Far Shore Pier', note: 'Western lighthouse cape', tilt: -10 },
  { code: 'kur', name: 'Kurose', kanji: '黒瀬', reading: 'くろせ', x: 480, y: 320, pier: 'Kurose Shrine Islet', note: 'Central torii islet', tilt: 6 },
]

export const VESSELS: Vessel[] = [
  { code: 'hyd', name: 'Hydrofoil', kanji: '飛沫', knots: 36, note: 'Fastest lane · glass hull' },
  { code: 'cat', name: 'Catamaran', kanji: '双胴', knots: 24, note: 'Balanced commuter run' },
  { code: 'loc', name: 'Local Ferry', kanji: '巡航', knots: 12, note: 'Slow scenic crossing' },
]

export const DEFAULT_VESSEL = 'cat'
export const DEFAULT_DEPARTURE = '08:30'
export const STARTER_ROUTE = ['hig', 'kom', 'aka', 'tan']
export const STORAGE_KEY = 'ferry-lane-planner:v1'

const byCode = new Map<string, Island>(ISLANDS.map((i) => [i.code, i]))
export const islandByCode = (code: string): Island | undefined => byCode.get(code)
export const vesselByCode = (code: string): Vessel | undefined => VESSELS.find((v) => v.code === code)
