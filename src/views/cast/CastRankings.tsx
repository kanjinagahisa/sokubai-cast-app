import { useMemo, useState } from 'react'
import { Crown, HeartHandshake } from 'lucide-react'
import { MobageAvatar } from '../../components/MobageAvatar'
import { RankBadge } from '../../components/RankBadge'
import { CategoryBars } from '../../components/CategoryChart'
import {
  ALL_AREAS,
  citiesOf,
  matchesArea,
  parseArea,
  REGIONS,
} from '../../lib/areas'
import { areasLabel, CATEGORIES, pointsToRank } from '../../lib/ranks'
import { PageTitle, useToast } from '../../components/WaParts'
import { useAppStore } from '../../store/AppStore'
import type { CastProfile, ProductCategory } from '../../types'

type RankFilter = 'overall' | ProductCategory

export function CastRankings() {
  const { state, cheerCast } = useAppStore()
  const [filter, setFilter] = useState<RankFilter>('overall')
  const [area, setArea] = useState(ALL_AREAS)
  const [selected, setSelected] = useState<CastProfile | null>(null)

  const ranked = useMemo(() => {
    let list = state.casts.filter(
      (c) =>
        (c.utageStatus === 'active' && !c.isOperator) ||
        c.id === state.currentCastId,
    )
    list = list.filter((c) => matchesArea(c.areas, area))
    list.sort((a, b) => {
      if (filter === 'overall') return b.points - a.points
      return b.categoryScores[filter] - a.categoryScores[filter]
    })
    return list
  }, [state.casts, state.currentCastId, filter, area])

  const { region, pref, city } = parseArea(area)
  const prefs = REGIONS.find((r) => r.name === region)?.prefs ?? []

  const top3 = ranked.slice(0, 3)
  const rest = ranked.slice(3)
  const myIndex = ranked.findIndex((c) => c.id === state.currentCastId)
  const me = myIndex >= 0 ? ranked[myIndex] : null

  function metricOf(cast: CastProfile) {
    return filter === 'overall'
      ? `${cast.points.toLocaleString()} Pt`
      : `強み ${cast.categoryScores[filter] || '—'}`
  }

  const [toastView, toast] = useToast()

  function onCheer(id: string) {
    const result = cheerCast(id)
    toast(result.message)
  }

  return (
    <div className="wa-split space-y-4 pb-28">
      <PageTitle
        title="ランキング"
        lead="応援（拍手・あいさつ）でチームを盛り上げよう"
      />

      <div className="wa-side">
        {top3.length >= 3 && (
          <section className="wa-paper p-4 pb-0 pt-7">
            <div className="grid grid-cols-3 items-end gap-2">
              <PodiumCard
                place={2}
                cast={top3[1]}
                metric={metricOf(top3[1])}
                rank={pointsToRank(
                  top3[1].points,
                  state.settings.rankThresholds,
                )}
                onClick={() => setSelected(top3[1])}
                heightClass="h-16"
              />
              <PodiumCard
                place={1}
                cast={top3[0]}
                metric={metricOf(top3[0])}
                rank={pointsToRank(
                  top3[0].points,
                  state.settings.rankThresholds,
                )}
                onClick={() => setSelected(top3[0])}
                heightClass="h-[90px]"
                featured
              />
              <PodiumCard
                place={3}
                cast={top3[2]}
                metric={metricOf(top3[2])}
                rank={pointsToRank(
                  top3[2].points,
                  state.settings.rankThresholds,
                )}
                onClick={() => setSelected(top3[2])}
                heightClass="h-12"
              />
            </div>
          </section>
        )}

        {me && (
          <div className="wa-myrank-wrap fixed left-0 right-0 z-20 px-4">
            <div className="wa-myrank mx-auto flex max-w-lg items-center gap-3 px-4 py-2">
              <div>
                <p className="text-[11px] font-bold text-white/80">
                  あなたの順位
                </p>
                <p className="font-numeric text-xl font-black">
                  {myIndex + 1}位
                </p>
              </div>
              <div className="h-12 w-10 shrink-0 overflow-hidden rounded-md">
                <MobageAvatar
                  equipped={me.equipped}
                  size={44}
                  className="!w-full !rounded-md !shadow-none"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold">
                  {me.avatarName}
                </p>
                <p className="font-numeric text-xs text-white/70">
                  {metricOf(me)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="wa-main space-y-4">
        <div className="wa-tabs flex gap-2 overflow-x-auto pb-1">
          <FilterChip
            active={filter === 'overall'}
            onClick={() => setFilter('overall')}
            label="総合"
          />
          {CATEGORIES.map((cat) => (
            <FilterChip
              key={cat}
              active={filter === cat}
              onClick={() => setFilter(cat)}
              label={cat}
            />
          ))}
        </div>

        <div className="space-y-2" role="group" aria-label="エリアで絞り込む">
          <div className="wa-tabs wa-tabs-all flex flex-wrap gap-2 pb-1">
            <FilterChip
              active={area === ALL_AREAS}
              onClick={() => setArea(ALL_AREAS)}
              label="全エリア"
            />
            {REGIONS.map((r) => (
              <FilterChip
                key={r.name}
                active={region === r.name}
                onClick={() => setArea(r.name)}
                label={r.name}
              />
            ))}
          </div>
          {prefs.length > 0 && (
            <div className="wa-paper space-y-2.5 p-3">
              {prefs.length > 1 && (
                <div className="wa-tabs wa-tabs-all flex flex-wrap gap-2">
                  <FilterChip
                    active={!pref}
                    onClick={() => setArea(region)}
                    label="県すべて"
                  />
                  {prefs.map((p) => (
                    <FilterChip
                      key={p}
                      active={pref === p}
                      onClick={() => setArea(p)}
                      label={p}
                    />
                  ))}
                </div>
              )}
              {pref && (
                <select
                  aria-label={`${pref}の市区町村`}
                  className="field font-bold"
                  value={city}
                  onChange={(e) => setArea(pref + e.target.value)}
                >
                  <option value="">{pref}の市区町村すべて</option>
                  {citiesOf(pref).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>

        {ranked.length === 0 && (
          <p className="wa-paper p-4 text-center text-sm font-bold text-[var(--color-cast-muted)]">
            このエリアで登録している人は、まだいません
          </p>
        )}

        <ol className="space-y-2">
          {(top3.length < 3 ? ranked : rest).map((cast, index) => {
            const place = top3.length < 3 ? index + 1 : index + 4
            const rank = pointsToRank(
              cast.points,
              state.settings.rankThresholds,
            )
            const isMe = cast.id === state.currentCastId
            return (
              <li key={cast.id}>
                <div
                  className={`wa-paper flex w-full items-center gap-3 p-3 ${
                    isMe ? 'wa-paper-me' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelected(cast)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="font-numeric flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-cast-bg)] text-sm font-extrabold text-[var(--color-cast-muted)]">
                      {place}
                    </span>
                    <MobageAvatar equipped={cast.equipped} size={52} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-extrabold">
                          {cast.avatarName}
                        </p>
                        <RankBadge rank={rank} size="sm" />
                      </div>
                      <p className="truncate text-xs text-[var(--color-cast-muted)]">
                        {metricOf(cast)} · 応援 {cast.cheeredBy.length} ・{' '}
                        {areasLabel(cast.areas)}
                      </p>
                    </div>
                  </button>
                  {!isMe && (
                    <button
                      type="button"
                      onClick={() => onCheer(cast.id)}
                      className="btn-cast-rose shrink-0"
                    >
                      <HeartHandshake className="h-3.5 w-3.5" />
                      応援
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>

      {toastView}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#202C43]/45 sm:items-center sm:p-4">
          <button
            type="button"
            className="absolute inset-0"
            aria-label="閉じる"
            onClick={() => setSelected(null)}
          />
          <div className="relative w-full max-w-md animate-[slideUp_0.28s_ease-out] rounded-t-[28px] bg-white p-5 shadow-elevated sm:rounded-[28px]">
            <div className="flex items-start gap-4">
              <MobageAvatar
                equipped={selected.equipped}
                size={110}
                speech={selected.speechBubble}
              />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-xl font-black">
                    {selected.avatarName}
                  </h3>
                  <RankBadge
                    rank={pointsToRank(
                      selected.points,
                      state.settings.rankThresholds,
                    )}
                  />
                </div>
                <p className="mt-1 font-numeric text-sm text-[var(--color-cast-muted)]">
                  累計 {selected.points.toLocaleString()} Pt · 応援{' '}
                  {selected.cheeredBy.length}
                </p>
                <p className="text-xs text-[var(--color-cast-muted)]">
                  活動エリア: {areasLabel(selected.areas)}
                </p>
                {selected.id !== state.currentCastId && (
                  <button
                    type="button"
                    onClick={() => onCheer(selected.id)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-cast-primary)] px-3 py-1.5 text-xs font-extrabold text-white"
                  >
                    <HeartHandshake className="h-3.5 w-3.5" />
                    拍手・あいさつ
                  </button>
                )}
              </div>
            </div>
            <div className="mt-4">
              <p className="mb-2 text-sm font-extrabold">カテゴリパラメータ</p>
              <CategoryBars scores={selected.categoryScores} emphasizeTop />
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="btn-cast-primary mt-4 w-full"
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function PodiumCard({
  place,
  cast,
  metric,
  rank,
  onClick,
  heightClass,
  featured = false,
}: {
  place: 1 | 2 | 3
  cast: CastProfile
  metric: string
  rank: ReturnType<typeof pointsToRank>
  onClick: () => void
  heightClass: string
  featured?: boolean
}) {
  const tones = {
    1: 'from-[#f7d67a] to-[#c98f2a]',
    2: 'from-[#33509c] to-[#17244d]',
    3: 'from-[#b9432f] to-[#7c1f16]',
  } as const

  return (
    <button type="button" onClick={onClick} className="text-center">
      <div className={`relative mx-auto ${featured ? 'scale-110' : ''}`}>
        {place === 1 && (
          <Crown className="absolute -top-5 left-1/2 h-5 w-5 -translate-x-1/2 text-[#E7AD32] drop-shadow" />
        )}
        <div className="mx-auto w-fit overflow-hidden rounded-[14px] ring-1 ring-black/10">
          <MobageAvatar
            equipped={cast.equipped}
            size={featured ? 86 : 68}
            animate={false}
            className="!rounded-[14px] !shadow-md"
          />
        </div>
        <div className="absolute -bottom-1 left-1/2 z-10 -translate-x-1/2">
          <RankBadge rank={rank} size="sm" />
        </div>
      </div>
      <p className="mt-3 truncate text-xs font-extrabold">{cast.avatarName}</p>
      <p className="font-numeric text-[11px] font-bold text-[var(--color-cast-muted)]">
        {metric}
      </p>
      <div
        className={`mt-2 flex ${heightClass} items-start justify-center rounded-t-[16px] bg-gradient-to-b ${tones[place]} pt-2 shadow-inner`}
      >
        <span
          className={`wa-place ${place === 1 ? 'text-[#4a2c08]' : 'text-[#fff3d6]'}`}
        >
          {place}
        </span>
      </div>
    </button>
  )
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={active ? 'jewel-tab-active' : 'jewel-tab'}
    >
      {label}
    </button>
  )
}
