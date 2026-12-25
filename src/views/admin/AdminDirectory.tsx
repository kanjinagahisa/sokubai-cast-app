import { useMemo, useState } from 'react'
import { Eye, EyeOff, Star, MapPin, Sparkles } from 'lucide-react'
import { AreaSelect } from '../../components/AreaSelect'
import { MobageAvatar } from '../../components/MobageAvatar'
import { RankBadge, RankPill } from '../../components/RankBadge'
import {
  CategoryBars,
  CategoryChart,
} from '../../components/CategoryChart'
import { ALL_AREAS, matchesArea } from '../../lib/areas'
import {
  CATEGORIES,
  approvedPoints,
  areasLabel,
  EXHIBITOR_FEE,
  hasScores,
  hourlyStepIndex,
  isRestrictedForNormalAssignment,
  NOT_ENTERED,
  pointsToRank,
  RANK_ORDER,
  STAFF_TYPE_LABELS,
  stageLabel,
  stageTierFromRank,
} from '../../lib/ranks'
import { useAppStore } from '../../store/AppStore'
import { AdminMembers } from './AdminMembers'
import type {
  CastProfile,
  OverallRank,
  PerformanceReport,
  ProductCategory,
  RankThresholds,
  StaffType,
} from '../../types'

const STAFF_TYPES: StaffType[] = ['direct', 'alliance']

export function AdminDirectory() {
  const { state, setClientPresentationMode, setCastStatus, setStaffType } =
    useAppStore()
  const [message, setMessage] = useState('')
  const [staffFilter, setStaffFilter] = useState<StaffType | 'すべて'>('すべて')
  const [rankFilter, setRankFilter] = useState<OverallRank | 'すべて'>('すべて')
  const [areaFilter, setAreaFilter] = useState(ALL_AREAS)
  const [categoryFilter, setCategoryFilter] = useState<
    ProductCategory | 'すべて'
  >('すべて')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const casts = useMemo(() => {
    return state.casts
      .filter((cast) => {
        if (cast.utageStatus !== 'active' || cast.isOperator) return false
        const rank = pointsToRank(cast.points, state.settings.rankThresholds)
        if (rankFilter !== 'すべて' && rank !== rankFilter) return false
        if (!matchesArea(cast.areas, areaFilter))
          return false
        if (
          categoryFilter !== 'すべて' &&
          cast.categoryScores[categoryFilter] <= 0
        )
          return false
        return true
      })
      .sort((a, b) => {
        if (categoryFilter !== 'すべて') {
          return (
            b.categoryScores[categoryFilter] - a.categoryScores[categoryFilter]
          )
        }
        return b.points - a.points
      })
  }, [
    state.casts,
    state.settings.rankThresholds,
    rankFilter,
    areaFilter,
    categoryFilter,
  ])

  const activeCasts = state.casts.filter(
    (c) => c.utageStatus === 'active' && !c.isOperator,
  )
  // 所属は社内の情報なので、商談プレゼンモードには使わない
  const shownCasts = casts.filter(
    (c) => staffFilter === 'すべて' || c.staffType === staffFilter,
  )
  const clientMode = state.clientPresentationMode
  const selected =
    casts.find((c) => c.id === selectedId) ?? casts[0] ?? null

  if (clientMode) {
    return (
      <TalentDeck
        casts={casts}
        selected={selected}
        onSelect={setSelectedId}
        nominationFeeYen={state.settings.nominationFeeYen}
        rankThresholds={state.settings.rankThresholds}
        onExit={() => setClientPresentationMode(false)}
        rankFilter={rankFilter}
        setRankFilter={setRankFilter}
        areaFilter={areaFilter}
        setAreaFilter={setAreaFilter}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
      />
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-[var(--color-biz-muted)]">
            CAST DIRECTORY
          </p>
          <h1 className="font-display text-2xl font-black text-[var(--color-biz-text)]">
            キャスト検索＆商談プレゼン
          </h1>
          <p className="text-sm text-[var(--color-biz-muted)]">
            ランク・エリア・カテゴリ強みで絞り込み
          </p>
        </div>
        <button
          type="button"
          onClick={() => setClientPresentationMode(true)}
          className="btn-biz-accent"
        >
          <Eye className="h-4 w-4" />
          商談プレゼンモード
        </button>
      </div>

      <AdminMembers />

      {message && (
        <p
          role="status"
          className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700"
        >
          {message}
        </p>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label="所属で絞り込み">
        {(['すべて', ...STAFF_TYPES] as const).map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={staffFilter === type}
            onClick={() => setStaffFilter(type)}
            className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${
              staffFilter === type
                ? 'bg-[var(--color-biz-primary)] text-white'
                : 'bg-white text-[var(--color-biz-muted)] shadow-card'
            }`}
          >
            {type === 'すべて' ? '全員' : STAFF_TYPE_LABELS[type]}（
            {
              activeCasts.filter(
                (c) => type === 'すべて' || c.staffType === type,
              ).length
            }
            人）
          </button>
        ))}
      </div>

      <FilterRow
        rankFilter={rankFilter}
        setRankFilter={setRankFilter}
        areaFilter={areaFilter}
        setAreaFilter={setAreaFilter}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shownCasts.map((cast) => (
          <InternalCard
            key={cast.id}
            cast={cast}
            settings={state.settings}
            reports={state.reports}
            onStaffType={(type) =>
              void setStaffType(cast.id, type).then((r) =>
                setMessage(r.ok ? `${cast.avatarName}さんの${r.message}` : r.message),
              )
            }
            onPause={() => void setCastStatus(cast.id, 'paused')}
          />
        ))}
      </div>
    </div>
  )
}

function TalentDeck({
  casts,
  selected,
  onSelect,
  nominationFeeYen,
  rankThresholds,
  onExit,
  rankFilter,
  setRankFilter,
  areaFilter,
  setAreaFilter,
  categoryFilter,
  setCategoryFilter,
}: {
  casts: CastProfile[]
  selected: CastProfile | null
  onSelect: (id: string) => void
  nominationFeeYen: number
  rankThresholds: RankThresholds
  onExit: () => void
  rankFilter: OverallRank | 'すべて'
  setRankFilter: (v: OverallRank | 'すべて') => void
  areaFilter: string
  setAreaFilter: (v: string) => void
  categoryFilter: ProductCategory | 'すべて'
  setCategoryFilter: (v: ProductCategory | 'すべて') => void
}) {
  type Genre = '食品・飲料' | '美容・コスメ' | '家電・ガジェット' | 'ファミリー'
  const [genre, setGenre] = useState<Genre>('食品・飲料')

  function genreScore(cast: CastProfile, g: Genre) {
    if (g === 'ファミリー') {
      return Math.round(
        (cast.categoryScores['健康グッズ'] +
          cast.categoryScores['サービス案内']) /
          2,
      )
    }
    return cast.categoryScores[g]
  }

  const sortedForGenre = [...casts].sort(
    (a, b) => genreScore(b, genre) - genreScore(a, genre),
  )
  const bestMatchIds = new Set(
    sortedForGenre
      .slice(0, 3)
      .filter((c) => genreScore(c, genre) > 0)
      .map((c) => c.id),
  )
  const displayCasts = [...casts].sort((a, b) => {
    const aBest = bestMatchIds.has(a.id) ? 1 : 0
    const bBest = bestMatchIds.has(b.id) ? 1 : 0
    if (aBest !== bBest) return bBest - aBest
    return genreScore(b, genre) - genreScore(a, genre)
  })

  return (
    <div className="-mx-4 -mt-1 min-h-[calc(100vh-120px)] bg-[var(--color-biz-bg)] px-4 py-2 md:-mx-0">
      <header className="mb-5 flex flex-col gap-3 rounded-[24px] bg-[var(--color-biz-primary)] px-5 py-5 text-white shadow-premium lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.22em] text-[var(--color-biz-accent)]">
            CAST TALENT DECK
          </p>
          <h1 className="font-display mt-1 text-2xl font-black tracking-tight md:text-3xl">
            SOKUBAI! BUSINESS PRESENTATION
          </h1>
          <p className="mt-1 text-sm text-white/70">
            優秀キャスト一覧 · 候補者 {casts.length}名 · PRESENTATION MODE
          </p>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-2 rounded-[14px] bg-white/10 px-4 py-2.5 text-sm font-bold text-white ring-1 ring-white/20 backdrop-blur"
        >
          <EyeOff className="h-4 w-4" />
          プレゼン終了
        </button>
      </header>

      <div className="mb-4 rounded-[20px] border border-[var(--color-biz-border)] bg-white p-4 shadow-card">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-biz-accent)]">
              CAST SERVICE PRICE
            </p>
            <p className="font-numeric mt-1 text-3xl font-black text-[var(--color-biz-text)]">
              ¥{EXHIBITOR_FEE.perDayYen.toLocaleString()}
              <span className="ml-1 text-base font-bold text-[var(--color-biz-muted)]">
                / 日（税別）
              </span>
            </p>
            <p className="mt-1 text-sm text-[var(--color-biz-muted)]">
              2日間パッケージ ¥{EXHIBITOR_FEE.twoDaysYen.toLocaleString()}（税別）
            </p>
          </div>
          <ul className="grid gap-1.5 text-xs font-semibold text-[var(--color-biz-text)] sm:grid-cols-2">
            <li className="rounded-[12px] bg-[var(--color-biz-bg)] px-3 py-2">
              実績に基づいたキャスト選定
            </li>
            <li className="rounded-[12px] bg-[var(--color-biz-bg)] px-3 py-2">
              商材適性を考慮したマッチング
            </li>
            <li className="rounded-[12px] bg-[var(--color-biz-bg)] px-3 py-2">
              対応エリア・稼働条件の確認
            </li>
            <li className="rounded-[12px] bg-[var(--color-biz-accent-light)] px-3 py-2 text-[#6B5428]">
              指名オプションでキャスト指定可
            </li>
          </ul>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {(
          [
            '食品・飲料',
            '美容・コスメ',
            '家電・ガジェット',
            'ファミリー',
          ] as Genre[]
        ).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGenre(g)}
            className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${
              genre === g
                ? 'bg-[var(--color-biz-primary)] text-white'
                : 'bg-white text-[var(--color-biz-muted)] shadow-card'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <FilterRow
        rankFilter={rankFilter}
        setRankFilter={setRankFilter}
        areaFilter={areaFilter}
        setAreaFilter={setAreaFilter}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        biz
      />

      <div className="mt-4 grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="grid gap-4 md:grid-cols-2">
          {displayCasts.map((cast) => {
            const rank = pointsToRank(cast.points, rankThresholds)
            const tier = stageTierFromRank(rank)
            const topCats = [...CATEGORIES]
              .sort((a, b) => cast.categoryScores[b] - cast.categoryScores[a])
              .slice(0, 3)
              .filter((cat) => cast.categoryScores[cat] > 0)
            const active = selected?.id === cast.id
            const isBest = bestMatchIds.has(cast.id)
            return (
              <button
                key={cast.id}
                type="button"
                onClick={() => onSelect(cast.id)}
                className={`overflow-hidden rounded-[24px] bg-white text-left shadow-card transition ${
                  active
                    ? 'ring-2 ring-[var(--color-biz-accent)] shadow-premium'
                    : 'hover:shadow-elevated'
                }`}
              >
                <div className="flex items-start gap-3 bg-gradient-to-r from-[#17263D] to-[#263D5C] p-4 text-white">
                  <MobageAvatar equipped={cast.equipped} size={72} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate font-display text-lg font-black">
                        {cast.avatarName}
                      </h2>
                      <RankBadge rank={rank} size="sm" />
                      {isBest && (
                        <span className="rounded-full bg-[var(--color-biz-accent)] px-2 py-0.5 text-[9px] font-extrabold text-[#17263D]">
                          BEST MATCH
                        </span>
                      )}
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-white/70">
                      <MapPin className="h-3 w-3" />
                      {areasLabel(cast.areas)}
                    </p>
                    <p className="mt-2 text-[10px] font-bold tracking-[0.14em] text-[var(--color-biz-accent)]">
                      {stageLabel(tier)} CAST
                    </p>
                  </div>
                </div>
                <div className="space-y-3 p-4">
                  {topCats.length === 0 && (
                    <p className="rounded-[14px] bg-[var(--color-biz-bg)] px-2 py-4 text-center text-xs font-semibold text-[var(--color-biz-muted)]">
                      得意な商材: まだ実績なし
                    </p>
                  )}
                  <div className="grid grid-cols-3 gap-2">
                    {topCats.map((cat) => (
                      <div
                        key={cat}
                        className="rounded-[14px] bg-[var(--color-biz-bg)] px-2 py-2 text-center"
                      >
                        <p className="font-numeric text-xl font-black text-[var(--color-biz-text)]">
                          {cast.categoryScores[cat]}
                        </p>
                        <p className="mt-0.5 text-[10px] font-semibold leading-tight text-[var(--color-biz-muted)]">
                          {cat}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-numeric font-bold text-[var(--color-biz-text)]">
                      累計 {cast.points.toLocaleString()} pt
                    </span>
                    <span className="text-[var(--color-biz-muted)]">
                      {cast.availability || NOT_ENTERED}
                    </span>
                  </div>
                  {cast.nominationEligible ? (
                    <div className="chip-biz w-full justify-between">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3" />
                        指名オプション対象
                      </span>
                      <span className="font-numeric">
                        +¥{nominationFeeYen.toLocaleString()}
                      </span>
                    </div>
                  ) : (
                    <div className="rounded-full bg-[var(--color-biz-bg)] px-3 py-1.5 text-center text-[11px] font-semibold text-[var(--color-biz-muted)]">
                      {topCats.length > 0 ? '優秀キャスト' : '新人キャスト'}
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {selected && (
          <aside className="h-fit rounded-[24px] bg-white p-5 shadow-premium xl:sticky xl:top-24">
            <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--color-biz-accent)]">
              SELECTED CAST
            </p>
            <div className="mt-3 flex items-start gap-3">
              <MobageAvatar equipped={selected.equipped} size={88} />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-xl font-black">
                    {selected.avatarName}
                  </h3>
                  <RankPill
                    rank={pointsToRank(selected.points, rankThresholds)}
                  />
                </div>
                <p className="mt-1 text-xs text-[var(--color-biz-muted)]">
                  {areasLabel(selected.areas)} ·{' '}
                  {selected.availability || NOT_ENTERED}
                </p>
              </div>
            </div>
            <div className="mt-4">
              {hasScores(selected.categoryScores) && (
                <CategoryChart
                  scores={selected.categoryScores}
                  compact
                  tone="biz"
                />
              )}
            </div>
            <CategoryBars
              scores={selected.categoryScores}
              tone="biz"
              emphasizeTop
            />
            <div className="mt-4 rounded-[16px] bg-[var(--color-biz-bg)] p-3">
              <p className="font-numeric text-2xl font-black">
                {selected.points.toLocaleString()}
                <span className="ml-1 text-sm font-bold text-[var(--color-biz-muted)]">
                  pt
                </span>
              </p>
              <p className="text-xs text-[var(--color-biz-muted)]">累計ポイント</p>
            </div>
            {selected.nominationEligible && (
              <div className="mt-3 rounded-[16px] bg-[var(--color-biz-accent-light)] p-3">
                <p className="text-[11px] font-bold text-[#6B5428]">
                  PREMIUM CAST OPTION
                </p>
                <p className="font-numeric mt-1 text-xl font-black text-[var(--color-biz-text)]">
                  +¥{nominationFeeYen.toLocaleString()}
                </p>
              </div>
            )}
            <p className="mt-4 text-[11px] leading-relaxed text-[var(--color-biz-muted)]">
              本名・連絡先・内部の報酬は提示しません。出展料は確定料金（¥55,000/日・¥110,000/2日・税別）です。
            </p>
          </aside>
        )}
      </div>
    </div>
  )
}

function InternalCard({
  cast,
  settings,
  reports,
  onStaffType,
  onPause,
}: {
  cast: CastProfile
  reports: PerformanceReport[]
  onStaffType: (staffType: StaffType) => void
  onPause: () => void
  settings: ReturnType<typeof useAppStore>['state']['settings']
}) {
  const rank = pointsToRank(cast.points, settings.rankThresholds)
  const restricted = isRestrictedForNormalAssignment(cast, settings)
  const pay =
    cast.staffType === 'direct'
      ? `時給 ¥${settings.hourlySteps[
          hourlyStepIndex(approvedPoints(reports, cast.id), settings.hourlySteps)
        ].yen.toLocaleString()}＋交通費`
      : cast.staffType === 'alliance'
        ? `会社に払う額 ${cast.dailyWageHintRank}: ¥${settings.dailyWageLadder[cast.dailyWageHintRank].toLocaleString()}/日`
        : null

  return (
    <article className="overflow-hidden rounded-[24px] bg-white shadow-card">
      <div className="bg-gradient-to-r from-[#F4F6F9] to-[#F4EBD8] p-4">
        <div className="flex items-start gap-3">
          <MobageAvatar equipped={cast.equipped} size={72} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate font-display text-lg font-extrabold">
                {cast.avatarName}
              </h2>
              <RankBadge rank={rank} size="sm" />
            </div>
            <p className="mt-0.5 text-xs text-[var(--color-biz-muted)]">
              {cast.realName} ・ {cast.phone}
            </p>
            <p className="mt-1 text-xs text-[var(--color-biz-text)]">
              {areasLabel(cast.areas)} ・ 累計 {cast.points.toLocaleString()} pt
            </p>
          </div>
        </div>
      </div>
      <div className="space-y-3 p-4">
        <label className="flex items-center gap-2 text-xs font-semibold">
          所属
          <select
            value={cast.staffType ?? ''}
            onChange={(e) => onStaffType(e.target.value as StaffType)}
            className={`field flex-1 ${cast.staffType ? '' : 'ring-2 ring-amber-400'}`}
          >
            {!cast.staffType && (
              <option value="" disabled>
                未設定（選んでください）
              </option>
            )}
            {STAFF_TYPES.map((type) => (
              <option key={type} value={type}>
                {STAFF_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>
        <CategoryBars scores={cast.categoryScores} tone="biz" emphasizeTop />
        <div className="flex flex-wrap gap-2 text-[11px]">
          <span className="rounded-full bg-[var(--color-biz-bg)] px-2.5 py-1 font-semibold">
            働ける日: {cast.availability || NOT_ENTERED}
          </span>
          {cast.nominationEligible && (
            <span className="chip-biz">
              <Star className="h-3 w-3" />
              指名オプション対象
            </span>
          )}
          {restricted && (
            <span className="rounded-full bg-rose-100 px-2.5 py-1 font-semibold text-rose-800">
              下限ランク制限: 通常案件アサイン不可
            </span>
          )}
          {pay && (
            <span className="rounded-full bg-[var(--color-biz-bg)] px-2.5 py-1 font-semibold text-[var(--color-biz-muted)]">
              {pay}
            </span>
          )}
          <span className="rounded-full bg-[var(--color-biz-bg)] px-2.5 py-1 font-medium text-[var(--color-biz-muted)]">
            {cast.email}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`${cast.avatarName}さんの利用を停止しますか？あとで再開できます。`))
              onPause()
          }}
          className="text-xs font-semibold text-rose-700 underline underline-offset-2"
        >
          利用を停止する
        </button>
      </div>
    </article>
  )
}

function FilterRow({
  rankFilter,
  setRankFilter,
  areaFilter,
  setAreaFilter,
  categoryFilter,
  setCategoryFilter,
  biz = false,
}: {
  rankFilter: OverallRank | 'すべて'
  setRankFilter: (v: OverallRank | 'すべて') => void
  areaFilter: string
  setAreaFilter: (v: string) => void
  categoryFilter: ProductCategory | 'すべて'
  setCategoryFilter: (v: ProductCategory | 'すべて') => void
  biz?: boolean
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <SelectChip
        label="ランク"
        value={rankFilter}
        options={['すべて', ...RANK_ORDER]}
        onChange={(v) => setRankFilter(v as OverallRank | 'すべて')}
        biz={biz}
      />
      <div
        className={`inline-flex flex-wrap items-center gap-x-2 rounded-full bg-white px-3 py-1.5 text-xs shadow-card ${
          biz ? 'text-[var(--color-biz-text)]' : ''
        }`}
      >
        <span className="font-semibold text-[var(--color-biz-muted)]">
          エリア
        </span>
        <AreaSelect
          value={areaFilter}
          onChange={setAreaFilter}
          allowAll
          className="bg-transparent font-bold outline-none"
        />
      </div>
      <SelectChip
        label="カテゴリ強み"
        value={categoryFilter}
        options={['すべて', ...CATEGORIES]}
        onChange={(v) => setCategoryFilter(v as ProductCategory | 'すべて')}
        biz={biz}
      />
      {biz && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-biz-accent-light)] px-3 py-1.5 text-[11px] font-bold text-[#6B5428]">
          <Sparkles className="h-3.5 w-3.5" />
          クライアント安全表示
        </span>
      )}
    </div>
  )
}

function SelectChip({
  label,
  value,
  options,
  onChange,
  biz = false,
}: {
  label: string
  value: string
  options: readonly string[]
  onChange: (v: string) => void
  biz?: boolean
}) {
  return (
    <label
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs shadow-card ${
        biz ? 'bg-white text-[var(--color-biz-text)]' : 'bg-white'
      }`}
    >
      <span className="font-semibold text-[var(--color-biz-muted)]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent font-bold outline-none"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  )
}
