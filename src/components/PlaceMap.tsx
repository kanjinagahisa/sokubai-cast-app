import { MapPin } from 'lucide-react'
import { mapUrl, tileAt } from '../lib/places'
import type { GeoPoint } from '../types'

const TILE = 256
/** 1枚で約500m四方。まわりの道や建物がわかる大きさ */
const ZOOM = 16

/** 場所を示す小さな地図（国土地理院の地図）。押すとGoogleマップで開く */
export function PlaceMap({ loc, label }: { loc: GeoPoint; label: string }) {
  const { x, y, metersPerPixel } = tileAt(loc, ZOOM)
  const left = Math.floor(x)
  const top = Math.floor(y)
  const size = (loc.acc / metersPerPixel) * 2

  return (
    <a
      href={mapUrl(loc)}
      target="_blank"
      rel="noreferrer"
      aria-label={`${label}をGoogleマップで開く`}
      className="relative block h-36 w-full overflow-hidden rounded-xl border border-slate-300 bg-slate-100"
    >
      {[-1, 0, 1].flatMap((dx) =>
        [-1, 0, 1].map((dy) => (
          <img
            key={`${dx},${dy}`}
            src={`https://cyberjapandata.gsi.go.jp/xyz/std/${ZOOM}/${left + dx}/${top + dy}.png`}
            alt=""
            referrerPolicy="no-referrer"
            loading="lazy"
            width={TILE}
            height={TILE}
            className="absolute max-w-none"
            style={{
              left: `calc(50% + ${(left + dx - x) * TILE}px)`,
              top: `calc(50% + ${(top + dy - y) * TILE}px)`,
            }}
          />
        )),
      )}
      {/* GPSのずれの範囲 */}
      <span
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-600/50 bg-blue-500/15"
        style={{ width: size, height: size }}
      />
      <MapPin
        className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-full text-white"
        fill="#d32f2f"
      />
      <span className="absolute bottom-0 left-0 rounded-tr-lg bg-white/90 px-2 py-1 text-[11px] font-bold text-slate-700 underline">
        Googleマップで開く
      </span>
      <span className="absolute bottom-0 right-0 bg-white/80 px-1 text-[9px] text-slate-600">
        地理院タイル
      </span>
    </a>
  )
}
