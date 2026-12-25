import { useMemo, useState } from 'react'
import { CalendarCheck, Gamepad2, Gift, Shirt } from 'lucide-react'
import { CategoryRadarChart } from '../../components/CategoryRadarChart'
import { MobageAvatar } from '../../components/MobageAvatar'
import { CheckChips } from '../../components/CheckChips'
import { RankBadge } from '../../components/RankBadge'
import { useToast } from '../../components/WaParts'
import {
  ATTENDANCE_COINS,
  ATTENDANCE_MILESTONES,
  ATTENDANCE_PTS,
  GAME_COINS,
  getLoginRewards,
  todayKey,
} from '../../lib/bonuses'
import {
  AREAS,
  areasLabel,
  CATEGORIES,
  getNextOverallRankProgress,
  hasScores,
  joinWorkDays,
  NOT_ENTERED,
  pointsToRank,
  sortAreas,
  splitWorkDays,
  WORK_DAYS,
} from '../../lib/ranks'
import { useAppStore } from '../../store/AppStore'
import { PaySection } from './PaySection'

/** マイページ */
export function CastHome() {
  const {
    state,
    currentCast,
    claimLoginBonus,
    updatePublicProfile,
    setCastTab,
  } = useAppStore()
  const [loginOpen, setLoginOpen] = useState(false)
  const [stampFlash, setStampFlash] = useState(false)
  const [editing, setEditing] = useState(false)
  const [bubbleDraft, setBubbleDraft] = useState('')
  const [areas, setAreas] = useState<string[]>([])
  const [days, setDays] = useState<string[]>([])
  const [toastView, toast] = useToast()

  const rank = pointsToRank(currentCast.points, state.settings.rankThresholds)
  const progress = getNextOverallRankProgress(
    currentCast.points,
    state.settings.rankThresholds,
  )
  const today = todayKey()
  const loginClaimable = currentCast.lastLoginClaimDate !== today
  const attended = currentCast.lastAttendanceDate === today
  const played = currentCast.lastGameDate === today
  const loginRewards = useMemo(() => getLoginRewards(), [])
  const topCategory = [...CATEGORIES].sort(
    (a, b) => currentCast.categoryScores[b] - currentCast.categoryScores[a],
  )[0]
  const scored = hasScores(currentCast.categoryScores)
  const castIndex = Math.max(
    1,
    state.casts.findIndex((c) => c.id === currentCast.id) + 1,
  )

  function onClaimLogin() {
    claimLoginBonus(currentCast.id)
    setStampFlash(true)
    window.setTimeout(() => setStampFlash(false), 900)
  }

  function startEdit() {
    setBubbleDraft(currentCast.speechBubble)
    setAreas(currentCast.areas)
    setDays(splitWorkDays(currentCast.availability))
    setEditing(true)
  }

  function saveEdit() {
    updatePublicProfile(currentCast.id, {
      speechBubble: bubbleDraft,
      areas: sortAreas(areas),
      availability: joinWorkDays(days),
    })
    setEditing(false)
    toast('保存しました')
  }

  return (
    <div className="wa-mypage space-y-4 pb-4">
      <section className="wa-paper">
        <div className="wa-bar">
          <h1 className="font-display min-w-0 truncate text-xl font-extrabold">
            {currentCast.avatarName}
            <span className="ml-1 text-sm">さん</span>
          </h1>
          <span className="flex items-center gap-2 text-xs font-bold">
            総合ランク
            <RankBadge rank={rank} size="sm" />
          </span>
        </div>
        <div className="wa-hero">
          <button
            type="button"
            onClick={() => setCastTab('dressup')}
            aria-label="きせかえを開く"
          >
            <MobageAvatar
              equipped={currentCast.equipped}
              size={180}
              className="!w-full !rounded-[8px] !shadow-none"
            />
          </button>
          <div className="flex min-w-0 flex-col justify-between gap-3">
            <dl>
              <div>
                <dt>実績Pt</dt>
                <dd className="font-numeric">
                  {currentCast.points.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt>コイン</dt>
                <dd className="font-numeric">
                  {currentCast.coins.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt>出勤</dt>
                <dd>{currentCast.attendanceCount}回</dd>
              </div>
              <div>
                <dt>応援</dt>
                <dd>{currentCast.cheeredBy.length}人</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => setCastTab('dressup')}
              className="btn-cast-primary w-full !px-2"
            >
              <Shirt className="h-4 w-4" />
              きせかえる
            </button>
          </div>
        </div>
        <div className="px-3 pb-3">
          <p className="mb-1 flex justify-between text-xs font-bold">
            <span>次のランクまで</span>
            <span>
              {progress.next
                ? `あと ${progress.remaining?.toLocaleString()} Pt`
                : '最高ランクです！'}
            </span>
          </p>
          <div className="wa-progress">
            <i style={{ width: `${Math.round((progress.ratio ?? 1) * 100)}%` }} />
          </div>
        </div>
      </section>

      <section className="wa-paper">
        <div className="wa-bar">
          <h2>今日のごほうび</h2>
        </div>
        <button type="button" className="wa-row" onClick={() => setLoginOpen(true)}>
          <span className="wa-crest">
            <Gift className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <b className="block text-sm">ログインボーナス</b>
            <small className="text-xs text-[var(--wa-sub)]">
              連続 {currentCast.loginStreak} 日・7日スタンプ帳
            </small>
          </span>
          <span className={`wa-badge ${loginClaimable ? '' : 'wa-badge-done'}`}>
            {loginClaimable ? '受け取る' : '受取済み'}
          </span>
        </button>
        <button
          type="button"
          className="wa-row"
          onClick={() => setCastTab('attendance')}
        >
          <span className="wa-crest">
            <CalendarCheck className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <b className="block text-sm">今日の出勤</b>
            <small className="text-xs text-[var(--wa-sub)]">
              +{ATTENDANCE_COINS}コイン +{ATTENDANCE_PTS}実績Pt
            </small>
          </span>
          <span
            className={`wa-badge ${attended ? 'wa-badge-done' : ''}`}
          >
            {attended ? '勤怠を見る' : '出勤する'}
          </span>
        </button>
        <button type="button" className="wa-row" onClick={() => setCastTab('game')}>
          <span className="wa-crest">
            <Gamepad2 className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <b className="block text-sm">ミニゲーム「呼びこみタッチ」</b>
            <small className="text-xs text-[var(--wa-sub)]">
              1日1回 +{GAME_COINS[0]}〜{GAME_COINS[2]}コイン
            </small>
          </span>
          <span className={`wa-badge ${played ? 'wa-badge-done' : ''}`}>
            {played ? '受取済み' : '遊ぶ'}
          </span>
        </button>
        <div className="px-3.5 py-3">
          <p className="text-xs font-bold text-[var(--wa-sub)]">
            出勤回数でもらえるもの
          </p>
          <ul className="mt-1.5 space-y-1 text-[13px] font-bold">
            {ATTENDANCE_MILESTONES.map((m) => {
              const done = currentCast.attendanceCount >= m.count
              return (
                <li key={m.count} className="flex justify-between gap-2">
                  <span>{m.label}</span>
                  <span className={done ? 'text-[#1f5a45]' : 'text-[var(--wa-sub)]'}>
                    {done
                      ? '獲得済み'
                      : `あと${m.count - currentCast.attendanceCount}回`}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="wa-paper">
        <div className="wa-bar">
          <h2>得意な商材</h2>
          {scored && <span className="text-xs font-bold">{topCategory}</span>}
        </div>
        {scored ? (
          <div className="-mb-3 overflow-hidden px-2 pt-1">
            <CategoryRadarChart scores={currentCast.categoryScores} />
          </div>
        ) : (
          <p className="px-3 py-6 text-center text-sm font-bold text-[var(--wa-sub)]">
            まだ実績なし
            <span className="mt-1 block text-xs">
              実績レポートが承認されると、ここに出ます
            </span>
          </p>
        )}
      </section>

      <PaySection />

      <section className="wa-paper">
        <div className="wa-bar">
          <h2>プロフィール</h2>
          <button
            type="button"
            className="btn-cast-pearl"
            onClick={() => (editing ? setEditing(false) : startEdit())}
          >
            {editing ? 'やめる' : '編集する'}
          </button>
        </div>
        <dl>
          <div className="wa-row">
            <dt>ひとこと</dt>
            <dd>
              {editing ? (
                <input
                  className="field !py-1.5"
                  aria-label="ひとこと"
                  value={bubbleDraft}
                  maxLength={40}
                  onChange={(e) => setBubbleDraft(e.target.value)}
                />
              ) : (
                currentCast.speechBubble
              )}
            </dd>
          </div>
          <div className="wa-row">
            <dt>活動エリア</dt>
            <dd>
              {editing ? (
                <CheckChips
                  label="活動エリア（いくつでも）"
                  hideLabel
                  options={AREAS}
                  value={areas}
                  onChange={setAreas}
                />
              ) : (
                areasLabel(currentCast.areas)
              )}
            </dd>
          </div>
          <div className="wa-row">
            <dt>働ける日</dt>
            <dd>
              {editing ? (
                <CheckChips
                  label="働ける日（いくつでも）"
                  hideLabel
                  options={WORK_DAYS}
                  value={days}
                  onChange={setDays}
                />
              ) : (
                currentCast.availability || NOT_ENTERED
              )}
            </dd>
          </div>
          {editing && (
            <div className="wa-row">
              <button
                type="button"
                className="btn-cast-primary w-full"
                onClick={saveEdit}
              >
                保存する
              </button>
            </div>
          )}
          <div className="wa-row">
            <dt>ID</dt>
            <dd className="font-numeric">
              SC-{String(castIndex).padStart(4, '0')}
            </dd>
          </div>
        </dl>
      </section>

      {toastView}

      {loginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div
            className="wa-paper w-full max-w-md"
            role="dialog"
            aria-modal="true"
            aria-label="7日スタンプ帳"
          >
            <div className="wa-bar">
              <h2>7日スタンプ帳</h2>
              <button
                type="button"
                className="btn-cast-pearl"
                onClick={() => setLoginOpen(false)}
              >
                とじる
              </button>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-4 gap-2">
                {loginRewards.map((reward) => {
                  const claimed = currentCast.loginDayIndex >= reward.day
                  const justNow =
                    stampFlash && currentCast.loginDayIndex === reward.day
                  return (
                    <div
                      key={reward.day}
                      className={`rounded-lg border border-[#d9c391] py-2 text-center ${
                        claimed
                          ? 'bg-[#9a2119] text-white'
                          : 'bg-[var(--wa-paper-deep)]'
                      } ${justNow ? 'animate-[pop_0.45s_ease]' : ''}`}
                    >
                      <p className="text-[11px] font-bold">{reward.day}日目</p>
                      <p className="font-numeric text-sm font-extrabold">
                        +{reward.coins}
                      </p>
                      <p className="text-[10px] font-bold">
                        {reward.partId ? '衣装つき' : 'コイン'}
                      </p>
                    </div>
                  )
                })}
              </div>
              <button
                type="button"
                disabled={!loginClaimable}
                onClick={onClaimLogin}
                className="btn-cast-primary mt-4 w-full disabled:opacity-50"
              >
                {loginClaimable ? '今日のボーナスを受け取る' : '受け取り済み'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
