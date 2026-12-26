import type { GeoPoint, TimeCard, Venue } from '../types'

export const VENUE_RADII = [100, 300, 500, 1000]
export const DEFAULT_VENUE_RADIUS = 300

/** GPSのずれとして大目に見る距離の上限（m） */
const MAX_GPS_ERROR = 200

/** 2点の距離（m） */
export function distanceMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const rad = Math.PI / 180
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) *
      Math.cos(b.lat * rad) *
      Math.sin(((b.lng - a.lng) * rad) / 2) ** 2
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h))
}

export function distanceLabel(meters: number): string {
  return meters < 1000
    ? `約${Math.max(10, Math.round(meters / 10) * 10)}m`
    : `約${(meters / 1000).toFixed(1)}km`
}

/** ok: 現場にいる / far: 離れている / none: 位置情報なし / unset: 現場の場所が未登録 */
export type PlaceResult =
  | { kind: 'ok' | 'far'; meters: number }
  | { kind: 'none' | 'unset' }

export function checkPlace(
  loc: GeoPoint | null,
  venueName: string,
  venues: Venue[],
): PlaceResult {
  if (!loc) return { kind: 'none' }
  const venue = venues.find((v) => v.name === venueName)
  if (!venue) return { kind: 'unset' }
  const meters = distanceMeters(loc, venue)
  const near = meters - Math.min(loc.acc, MAX_GPS_ERROR) <= venue.radius
  return { kind: near ? 'ok' : 'far', meters }
}

export function placeLabel(place: PlaceResult): string {
  switch (place.kind) {
    case 'ok':
      return '現場で出勤'
    case 'far':
      return `現場から${distanceLabel(place.meters)}`
    case 'none':
      return '位置情報なし'
    case 'unset':
      return '場所を記録しました（現場は未登録）'
  }
}

/** 運営が場所を確かめたほうがよい記録か。現場をまだ1つも登録していない間は、未登録では止めない */
export function needsPlaceCheck(card: TimeCard, venues: Venue[]): boolean {
  if (card.locChecked) return false
  const { kind } = checkPlace(card.loc, card.venue, venues)
  return (
    kind === 'far' || kind === 'none' || (kind === 'unset' && venues.length > 0)
  )
}

/** 今いる場所を1回だけ調べる。許可されていない・電波が届かないときは null */
export function getCurrentPlace(): Promise<GeoPoint | null> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) return resolve(null)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          lat: coords.latitude,
          lng: coords.longitude,
          acc: Math.round(coords.accuracy),
        }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 },
    )
  })
}

/** 「33.589, 130.398」のような緯度・経度を読む（Googleマップで右クリックするとコピーできる形） */
export function parseLatLng(text: string): { lat: number; lng: number } | null {
  const m = text
    .trim()
    .match(/^\(?(-?\d+(?:\.\d+)?)\s*[,、]\s*(-?\d+(?:\.\d+)?)\)?$/)
  if (!m) return null
  const lat = Number(m[1])
  const lng = Number(m[2])
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null
}

export interface AddressHit {
  title: string
  lat: number
  lng: number
}

/** 住所から場所を探す（国土地理院の住所検索。無料で鍵もいらない）。建物の名前では探せない */
export async function searchAddress(address: string): Promise<AddressHit[]> {
  const res = await fetch(
    `https://msearch.gsi.go.jp/address-search/AddressSearch?q=${encodeURIComponent(address)}`,
  )
  if (!res.ok) throw new Error(`住所検索 ${res.status}`)
  const hits = (await res.json()) as {
    geometry: { coordinates: [number, number] }
    properties: { title: string }
  }[]
  return hits.slice(0, 5).map((h) => ({
    title: h.properties.title,
    lat: h.geometry.coordinates[1],
    lng: h.geometry.coordinates[0],
  }))
}

/** 地図の画像（タイル）の番号と、その中の位置。小数点より下が画像の中の位置になる */
export function tileAt(
  p: { lat: number; lng: number },
  zoom: number,
): { x: number; y: number; metersPerPixel: number } {
  const n = 2 ** zoom
  const lat = (p.lat * Math.PI) / 180
  return {
    x: ((p.lng + 180) / 360) * n,
    y: ((1 - Math.asinh(Math.tan(lat)) / Math.PI) / 2) * n,
    metersPerPixel: (156_543.03 * Math.cos(lat)) / n,
  }
}

export function mapUrl(p: { lat: number; lng: number }): string {
  return `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`
}
