import { ALL_AREAS, citiesOf, parseArea, REGIONS } from '../lib/areas'

/** 地方 → 都道府県 → 市区町村を順に選ぶ。allowAll のときだけ「すべて」に戻せる */
export function AreaSelect({
  value,
  onChange,
  allowAll = false,
  className,
}: {
  value: string
  onChange: (area: string) => void
  allowAll?: boolean
  className: string
}) {
  const { region, pref, city } = parseArea(value)
  const prefs = REGIONS.find((r) => r.name === region)?.prefs ?? []

  return (
    <>
      <select
        aria-label="地方"
        className={className}
        value={region}
        onChange={(e) => onChange(e.target.value)}
      >
        {allowAll && <option value={ALL_AREAS}>{ALL_AREAS}</option>}
        {REGIONS.map((r) => (
          <option key={r.name}>{r.name}</option>
        ))}
      </select>
      {prefs.length > 1 && (
        <select
          aria-label="都道府県"
          className={className}
          value={pref}
          onChange={(e) => onChange(e.target.value || region)}
        >
          <option value="">県すべて</option>
          {prefs.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      )}
      {pref && (
        <select
          aria-label="市区町村"
          className={className}
          value={city}
          onChange={(e) => onChange(pref + e.target.value)}
        >
          <option value="">市区町村すべて</option>
          {citiesOf(pref).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      )}
    </>
  )
}
