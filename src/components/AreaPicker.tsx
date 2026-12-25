import { useState } from 'react'
import { X } from 'lucide-react'
import { addArea, citiesOf, MAX_AREAS, parseArea, REGIONS } from '../lib/areas'

/** 活動エリアをいくつでも登録する欄。市区町村は選んだ時点で追加される */
export function AreaPicker({
  label,
  hideLabel = false,
  value,
  onChange,
}: {
  label: string
  /** 横に見出しがあるとき、読み上げだけに使う */
  hideLabel?: boolean
  value: string[]
  onChange: (next: string[]) => void
}) {
  const [picked, setPicked] = useState('')
  const { region, pref } = parseArea(picked)
  const prefs = REGIONS.find((r) => r.name === region)?.prefs ?? []
  const full = value.length >= MAX_AREAS

  return (
    <fieldset className="min-w-0">
      <legend
        className={
          hideLabel
            ? 'sr-only'
            : 'text-xs font-bold text-[var(--color-cast-muted)]'
        }
      >
        {label}
      </legend>
      <div className={`space-y-2 ${hideLabel ? '' : 'mt-1.5'}`}>
        {value.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="選んだエリア">
            {value.map((area) => (
              <li key={area}>
                <button
                  type="button"
                  className="area-chosen inline-flex items-center gap-1 rounded-full bg-[#1e4fd6] py-2 pl-3.5 pr-2.5 text-left text-sm font-bold text-white"
                  aria-label={`${area}をはずす`}
                  onClick={() => onChange(value.filter((v) => v !== area))}
                >
                  {area}
                  <X className="h-4 w-4 shrink-0" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {full ? (
          <p className="text-xs font-bold text-slate-600">
            {MAX_AREAS}
            か所まで選べます。変えるときは、どれかをはずしてください。
          </p>
        ) : (
          <>
            <select
              aria-label="地方"
              className="field"
              value={region}
              onChange={(e) => setPicked(e.target.value)}
            >
              <option value="">地方を選んで追加</option>
              {REGIONS.map((r) => (
                <option key={r.name}>{r.name}</option>
              ))}
            </select>
            {prefs.length > 1 && (
              <select
                aria-label="都道府県"
                className="field"
                value={pref}
                onChange={(e) => setPicked(e.target.value || region)}
              >
                <option value="">都道府県を選ぶ</option>
                {prefs.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            )}
            {pref && (
              <select
                aria-label="市区町村"
                className="field"
                value=""
                onChange={(e) =>
                  onChange(addArea(value, pref + e.target.value))
                }
              >
                <option value="">市区町村を選ぶ</option>
                {citiesOf(pref)
                  .filter((c) => !value.includes(pref + c))
                  .map((c) => (
                    <option key={c}>{c}</option>
                  ))}
              </select>
            )}
            {picked && !value.includes(picked) && (
              <button
                type="button"
                className="w-full rounded-[14px] border border-[#1e4fd6] bg-white py-2.5 text-sm font-bold text-[#1e4fd6]"
                onClick={() => {
                  onChange(addArea(value, picked))
                  setPicked('')
                }}
              >
                {picked}全体を追加
              </button>
            )}
          </>
        )}
      </div>
    </fieldset>
  )
}
