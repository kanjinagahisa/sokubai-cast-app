import { useState } from 'react'
import { LocateFixed, MapPin, Plus, Search } from 'lucide-react'
import {
  DEFAULT_VENUE_RADIUS,
  getCurrentPlace,
  mapUrl,
  parseLatLng,
  searchAddress,
  VENUE_RADII,
  type AddressHit,
} from '../../lib/places'
import { useAppStore } from '../../store/AppStore'
import type { Venue } from '../../types'

const NEW_VENUE = {
  id: '',
  name: '',
  address: '',
  radius: DEFAULT_VENUE_RADIUS,
}

type VenueDraft = Omit<Venue, 'lat' | 'lng'> & { lat?: number; lng?: number }

/** 現場の登録。出勤したときの場所と比べるのに使う */
export function AdminVenues({ onDone }: { onDone: (message: string) => void }) {
  const { state } = useAppStore()
  const [editing, setEditing] = useState<VenueDraft | null>(null)

  return (
    <section className="rounded-[24px] bg-white p-4 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-bold">現場の場所（{state.venues.length}件）</h2>
          <p className="text-xs text-slate-500">
            登録すると、スタッフが現場を選べて、出勤した場所と自動で比べられます
          </p>
        </div>
        <button
          type="button"
          className="btn-biz-primary shrink-0"
          onClick={() => setEditing(NEW_VENUE)}
        >
          <Plus className="h-4 w-4" />
          現場を足す
        </button>
      </div>
      <ul className="mt-2 divide-y divide-slate-100">
        {state.venues.map((v) => (
          <li key={v.id} className="flex items-center gap-3 py-2.5 text-sm">
            <div className="min-w-0 flex-1">
              <b>{v.name}</b>
              <p className="text-xs text-slate-600">
                {[v.address, `${v.radius}m以内`].filter(Boolean).join('・')}
              </p>
            </div>
            <a
              href={mapUrl(v)}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 text-xs font-bold underline"
            >
              地図
            </a>
            <button
              type="button"
              onClick={() => setEditing(v)}
              className="shrink-0 rounded-full bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
            >
              直す
            </button>
          </li>
        ))}
      </ul>
      {editing && (
        <VenueForm
          initial={editing}
          onClose={() => setEditing(null)}
          onDone={(message) => {
            setEditing(null)
            onDone(message)
          }}
        />
      )}
    </section>
  )
}

function VenueForm({
  initial,
  onClose,
  onDone,
}: {
  initial: VenueDraft
  onClose: () => void
  onDone: (message: string) => void
}) {
  const { state, saveVenue, deleteVenue } = useAppStore()
  const [venue, setVenue] = useState(initial)
  const [hits, setHits] = useState<AddressHit[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const { lat, lng } = venue
  const placed = lat !== undefined && lng !== undefined

  async function find() {
    setError('')
    setHits([])
    const point = parseLatLng(venue.address)
    if (point) return setVenue((v) => ({ ...v, ...point, address: '' }))
    if (!venue.address.trim()) return setError('住所を入れてください')
    setBusy(true)
    try {
      const found = await searchAddress(venue.address.trim())
      setHits(found)
      if (found.length === 0)
        setError('見つかりませんでした。都道府県からの住所で試してください')
    } catch {
      setError('住所を検索できませんでした。通信を確認してください')
    }
    setBusy(false)
  }

  async function here() {
    setError('')
    setBusy(true)
    const point = await getCurrentPlace()
    setBusy(false)
    if (!point)
      return setError(
        '今いる場所がわかりませんでした。位置情報を許可してください',
      )
    setVenue((v) => ({ ...v, lat: point.lat, lng: point.lng }))
  }

  async function save() {
    const name = venue.name.trim()
    if (!name) return setError('現場の名前を入れてください')
    if (state.venues.some((v) => v.name === name && v.id !== venue.id))
      return setError('同じ名前の現場がもうあります')
    if (lat === undefined || lng === undefined)
      return setError('住所で探すか、今いる場所を使って、場所を決めてください')
    setBusy(true)
    const result = await saveVenue({
      id: venue.id || crypto.randomUUID(),
      name,
      address: venue.address.trim(),
      lat,
      lng,
      radius: venue.radius,
    })
    setBusy(false)
    if (result.ok) onDone(result.message)
    else setError(result.message)
  }

  async function remove() {
    if (!deleting) return setDeleting(true)
    setBusy(true)
    const result = await deleteVenue(venue.id)
    setBusy(false)
    if (result.ok) onDone(result.message)
    else setError(result.message)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="現場の場所"
        className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl bg-white p-5 text-xs font-bold text-slate-600 shadow-2xl"
      >
        <h3 className="font-display text-lg font-bold text-[var(--color-biz-text)]">
          {venue.id ? '現場を直す' : '現場を足す'}
        </h3>
        <label className="mt-3 block">
          現場の名前
          <input
            className="field mt-1"
            maxLength={100}
            value={venue.name}
            placeholder="例：〇〇モール 1階"
            onChange={(e) => {
              const name = e.target.value
              setVenue((v) => ({ ...v, name }))
            }}
          />
        </label>
        <label className="mt-3 block">
          住所
          <input
            className="field mt-1"
            maxLength={200}
            value={venue.address}
            placeholder="例：福岡県福岡市中央区天神2丁目"
            onChange={(e) => {
              const address = e.target.value
              setVenue((v) => ({ ...v, address }))
            }}
          />
        </label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void find()}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-slate-100 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            住所で探す
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void here()}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-slate-100 disabled:opacity-60"
          >
            <LocateFixed className="h-4 w-4" />
            今いる場所を使う
          </button>
        </div>
        {hits.length > 0 && (
          <ul className="mt-2 divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
            {hits.map((h, i) => (
              <li key={i}>
                <button
                  type="button"
                  className="w-full px-3 py-2.5 text-left text-sm"
                  onClick={() => {
                    setVenue((v) => ({ ...v, lat: h.lat, lng: h.lng }))
                    setHits([])
                    setError('')
                  }}
                >
                  {h.title}
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 flex items-center gap-1.5 text-sm">
          <MapPin className="h-4 w-4" />
          {placed ? (
            <a
              href={mapUrl({ lat, lng })}
              target="_blank"
              rel="noreferrer"
              className="text-emerald-700 underline"
            >
              場所を決めました（地図で確かめる）
            </a>
          ) : (
            '場所はまだ決まっていません'
          )}
        </p>
        <p className="mt-2 font-normal">
          建物の名前では探せません。Googleマップで建物を右クリックして出る数字（緯度・経度）を住所の欄に貼り付けて「住所で探す」を押しても決められます。
        </p>
        <label className="mt-3 block">
          現場とみなす範囲
          <select
            className="field mt-1"
            value={venue.radius}
            onChange={(e) => {
              const radius = Number(e.target.value)
              setVenue((v) => ({ ...v, radius }))
            }}
          >
            {VENUE_RADII.map((r) => (
              <option key={r} value={r}>
                {r}m以内
              </option>
            ))}
          </select>
        </label>
        {error && (
          <p role="alert" className="mt-3 text-sm text-rose-700">
            {error}
          </p>
        )}
        <div className="mt-4 flex items-center justify-end gap-2">
          {venue.id && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void remove()}
              className="mr-auto py-2 text-sm text-rose-700 underline"
            >
              {deleting ? '本当に消す（戻せません）' : 'この現場を消す'}
            </button>
          )}
          <button type="button" onClick={onClose} className="px-3 py-2 text-sm">
            やめる
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void save()}
            className="btn-biz-primary disabled:opacity-60"
          >
            保存する
          </button>
        </div>
      </div>
    </div>
  )
}
