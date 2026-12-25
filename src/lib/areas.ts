import { CITIES } from '../data/cities'

/** 8つの地方と、その中の都道府県 */
export const REGIONS = [
  { name: '北海道', prefs: ['北海道'] },
  {
    name: '東北',
    prefs: ['青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県'],
  },
  {
    name: '関東',
    prefs: [
      '茨城県',
      '栃木県',
      '群馬県',
      '埼玉県',
      '千葉県',
      '東京都',
      '神奈川県',
    ],
  },
  {
    name: '中部',
    prefs: [
      '新潟県',
      '富山県',
      '石川県',
      '福井県',
      '山梨県',
      '長野県',
      '岐阜県',
      '静岡県',
      '愛知県',
    ],
  },
  {
    name: '近畿',
    prefs: [
      '三重県',
      '滋賀県',
      '京都府',
      '大阪府',
      '兵庫県',
      '奈良県',
      '和歌山県',
    ],
  },
  { name: '中国', prefs: ['鳥取県', '島根県', '岡山県', '広島県', '山口県'] },
  { name: '四国', prefs: ['徳島県', '香川県', '愛媛県', '高知県'] },
  {
    name: '九州・沖縄',
    prefs: [
      '福岡県',
      '佐賀県',
      '長崎県',
      '熊本県',
      '大分県',
      '宮崎県',
      '鹿児島県',
      '沖縄県',
    ],
  },
] as const

export const ALL_AREAS = 'すべて'
/** 1人が登録できるエリアの数。firestore.rules にも同じ数字がある */
export const MAX_AREAS = 10

const PREFS: string[] = REGIONS.flatMap((r) => [...r.prefs])

export function citiesOf(pref: string): string[] {
  return CITIES[pref]?.split(' ') ?? []
}

/**
 * エリアは「関東」「福岡県」「福岡県福岡市」のように、1つの文字で保存する。
 * 北海道は地方と都道府県が同じなので、いつも都道府県として扱う。
 */
export function parseArea(area: string): {
  region: string
  pref: string
  city: string
} {
  const pref = PREFS.find((p) => area.startsWith(p)) ?? ''
  const region = pref
    ? REGIONS.find((r) => (r.prefs as readonly string[]).includes(pref))!.name
    : area
  return { region, pref, city: pref && area.slice(pref.length) }
}

/** 片方がもう片方を含んでいるか。「福岡県」は「福岡県福岡市」とも「九州・沖縄」とも重なる */
export function areasOverlap(a: string, b: string): boolean {
  const x = parseArea(a)
  const y = parseArea(b)
  return (
    x.region === y.region &&
    (!x.pref || !y.pref || x.pref === y.pref) &&
    (!x.city || !y.city || x.city === y.city)
  )
}

/** 絞り込みに合う人か。「県内どこでも」の人は、その県のどの市で絞っても出る */
export function matchesArea(areas: string[], filter: string): boolean {
  return filter === ALL_AREAS || areas.some((a) => areasOverlap(a, filter))
}

/** 重なる登録は、あとから選んだほうに置きかえる */
export function addArea(areas: string[], area: string): string[] {
  return sortAreas([...areas.filter((a) => !areasOverlap(a, area)), area])
}

/** 2026/12/26 に地方・都道府県・市区町村へ変える前の名前。登録ずみのデータに残っている */
const OLD_AREAS: Record<string, string> = {
  福岡: '福岡県',
  北九州: '福岡県北九州市',
  九州その他: '九州・沖縄',
  関西: '近畿',
}

export function currentArea(area: string): string {
  return OLD_AREAS[area] ?? area
}

function areaOrder(area: string): number {
  const { region, pref, city } = parseArea(area)
  return (
    REGIONS.findIndex((r) => r.name === region) * 1e6 +
    (PREFS.indexOf(pref) + 1) * 1e4 +
    citiesOf(pref).indexOf(city) +
    1
  )
}

/** 昔の名前は今の名前に置きかえ、いつも北から同じ順に並べる */
export function sortAreas(areas: string[]): string[] {
  return [...new Set(areas.map(currentArea))].sort(
    (a, b) => areaOrder(a) - areaOrder(b),
  )
}
