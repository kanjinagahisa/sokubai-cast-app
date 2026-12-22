import { useMemo, useState } from 'react'
import {
  CalendarCheck,
  ClipboardList,
  Gift,
  MessagesSquare,
  Shirt,
  ShoppingBag,
  Sparkles,
  Trophy,
  UserRound,
} from 'lucide-react'
import { MobageAvatar } from '../../components/MobageAvatar'
import { RankPill } from '../../components/RankBadge'
import { CategoryRadarChart } from '../../components/CategoryRadarChart'
import { CATEGORIES } from '../../lib/ranks'
import {
  ATTENDANCE_MILESTONES,
  getLoginRewards,
  todayKey,
} from '../../lib/bonuses'
import {
  getNextOverallRankProgress,
  pointsToRank,
  wageRankThresholdLabel,
} from '../../lib/ranks'
import { useAppStore } from '../../store/AppStore'
import type { CastTab, DailyWageRank } from '../../types'

const MENU_ROWS: {
  id: CastTab
  label: string
  icon: typeof Shirt
}[] = [
  { id: 'dressup', label: 'アバター', icon: UserRound },
  { id: 'shop', label: 'ショップ・ガチャ', icon: ShoppingBag },
  { id: 'ranking', label: 'ランキング', icon: Trophy },
  { id: 'reports', label: '実績レポート', icon: ClipboardList },
  { id: 'community', label: 'コミュニティ', icon: MessagesSquare },
]

export function CastHome() {
  const {
    state,
    currentCast,
    claimLoginBonus,
    claimAttendanceBonus,
    updateSpeechBubble,
    setCastTab,
  } = useAppStore()
  const [loginOpen, setLoginOpen] = useState(false)
  const [stampFlash, setStampFlash] = useState(false)
  const [editingProfile, setEditingProfile] = useState(false)
  const [bubbleDraft, setBubbleDraft] = useState(currentCast.speechBubble)

  const rank = pointsToRank(currentCast.points, state.settings.rankThresholds)
  const progress = getNextOverallRankProgress(
    currentCast.points,
    state.settings.rankThresholds,
  )
  const wage = state.settings.dailyWageLadder
  const today = todayKey()
  const loginClaimable = currentCast.lastLoginClaimDate !== today
  const attendanceClaimable = currentCast.lastAttendanceDate !== today
  const loginRewards = useMemo(() => getLoginRewards(), [])
  const topCategory = [...CATEGORIES].sort(
    (a, b) =>
      currentCast.categoryScores[b] - currentCast.categoryScores[a],
  )[0]
  const castIndex = Math.max(
    1,
    state.casts.findIndex((c) => c.id === currentCast.id) + 1,
  )
  const castCode = `SC-${String(castIndex).padStart(4, '0')}`

  function onClaimLogin() {
    const result = claimLoginBonus(currentCast.id)
    if (result.ok) {
      setStampFlash(true)
      window.setTimeout(() => setStampFlash(false), 900)
    } else {
      window.alert(result.message)
    }
  }

  function onClaimAttendance() {
    const result = claimAttendanceBonus(currentCast.id)
    window.alert(result.message)
  }

  return (
    <div className="space-y-3 pb-4">
      {/* Title row */}
      <div className="flex items-center justify-center gap-2 pt-1">
        <h1 className="font-display text-lg font-black whitespace-nowrap text-[#1B3E78]">
          {currentCast.avatarName}
          <span className="ml-1 text-sm font-bold text-[#5A6A88]">さん</span>
        </h1>
        <RankPill rank={rank} />
      </div>

      {/* Classic 2-column Mobage hero */}
      <section className="flex items-stretch gap-2.5">
        <button
          type="button"
          onClick={() => setCastTab('dressup')}
          className="w-[48%] shrink-0 overflow-hidden rounded-[14px] ring-1 ring-[#c8d3e2] shadow-card"
          aria-label="アバターを編集"
        >
          <MobageAvatar
            equipped={currentCast.equipped}
            size={180}
            className="!w-full !rounded-[14px] !shadow-none"
          />
        </button>

        <div className="mobage-menu-panel flex w-[52%] flex-col overflow-hidden rounded-[14px]">
          {MENU_ROWS.map((row) => {
            const Icon = row.icon
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => setCastTab(row.id)}
                className="mobage-menu-row"
              >
                <span className="mobage-menu-icon">
                  <Icon style={{ width: 16, height: 16 }} />
                </span>
                <span className="min-w-0 flex-1 truncate text-[12px] font-extrabold text-[#1E2A44]">
                  {row.label}
                </span>
                <span className="text-[11px] font-bold text-[#9AA6BC]">›</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Profile section */}
      <section className="overflow-hidden rounded-[14px] ring-1 ring-[#c8d3e2] shadow-card">
        <div className="mobage-section-bar rounded-t-[13px]">
          <span>プロフィール</span>
          <button
            type="button"
            className="mobage-edit-btn"
            onClick={() => {
              setBubbleDraft(currentCast.speechBubble)
              setEditingProfile((v) => !v)
            }}
          >
            ✎ 編集
          </button>
        </div>

        <div className="bg-white">
          <div className="mobage-profile-row">
            <span className="w-20 shrink-0 text-[11px] font-extrabold text-[#5A6A88]">
              ID
            </span>
            <span className="font-numeric text-sm font-bold text-[#1E2A44]">
              {castCode}
            </span>
          </div>

          <div className="mobage-profile-row">
            <span className="w-20 shrink-0 text-[11px] font-extrabold text-[#5A6A88]">
              ランク
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-[#1E2A44]">
                {rank} ELITE
                {progress.next ? (
                  <span className="ml-1 text-[11px] font-bold text-[#7A8493]">
                    · 次まであと {progress.remaining?.toLocaleString()} Pt
                  </span>
                ) : (
                  <span className="ml-1 text-[11px] font-bold text-[#7A8493]">
                    · 最高到達
                  </span>
                )}
              </p>
              <div className="exp-bar mt-1.5 !h-2 !bg-[#e8eef5]">
                <div
                  className="exp-bar-fill"
                  style={{ width: `${Math.round((progress.ratio ?? 1) * 100)}%` }}
                />
              </div>
              <p className="growth-ribbon mt-1.5 !px-2 !py-0.5 !text-[9px]">
                <Sparkles className="h-2.5 w-2.5" />
                ビギナー装備→SSR
              </p>
            </div>
          </div>

          <div className="mobage-profile-row">
            <span className="w-20 shrink-0 text-[11px] font-extrabold text-[#5A6A88]">
              活動エリア
            </span>
            <span className="text-sm font-bold text-[#1E2A44]">
              {currentCast.areas.join('・')}
            </span>
          </div>

          <div className="border-b border-dotted border-[#d0d7e2] bg-white px-3 py-3">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-[11px] font-extrabold text-[#5A6A88]">
                得意商材
              </span>
              <p className="text-sm font-extrabold text-[#1E2A44]">
                {topCategory} スペシャリスト
              </p>
            </div>
            <div className="mt-2 px-0.5">
              <CategoryRadarChart scores={currentCast.categoryScores} />
            </div>
          </div>

          <div className="mobage-profile-row">
            <span className="w-20 shrink-0 text-[11px] font-extrabold text-[#5A6A88]">
              ひとこと
            </span>
            <div className="min-w-0 flex-1">
              {editingProfile ? (
                <div className="flex gap-2">
                  <input
                    className="field flex-1 !py-1.5 text-sm"
                    value={bubbleDraft}
                    maxLength={40}
                    onChange={(e) => setBubbleDraft(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-cast-primary !px-3 !py-1.5 !text-xs"
                    onClick={() => {
                      updateSpeechBubble(currentCast.id, bubbleDraft)
                      setEditingProfile(false)
                    }}
                  >
                    保存
                  </button>
                </div>
              ) : (
                <p className="text-sm font-bold text-[#1E2A44]">
                  {currentCast.speechBubble}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Daily missions */}
      <section className="overflow-hidden rounded-[14px] ring-1 ring-[#c8d3e2] shadow-card">
        <div className="mobage-section-bar rounded-t-[13px]">
          <span>デイリー・ミッション</span>
        </div>
        <div className="grid gap-0 bg-white sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setLoginOpen(true)}
            className="mobage-profile-row relative w-full text-left hover:bg-[#f7f9fc]"
          >
            <span className="mobage-menu-icon !bg-gradient-to-br !from-[#f28c45] !to-[#d96c2b]">
              <Gift style={{ width: 16, height: 16 }} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-[#7A8493]">ログインボーナス</p>
              <p className="text-sm font-extrabold text-[#1E2A44]">7日スタンプ帳</p>
              <p className="text-[11px] text-[#7A8493]">
                連続 {currentCast.loginStreak} 日
              </p>
            </div>
            {loginClaimable && (
              <span className="absolute right-3 top-3 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-extrabold text-white">
                1
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onClaimAttendance}
            disabled={!attendanceClaimable}
            className="mobage-profile-row relative w-full text-left hover:bg-[#f7f9fc] disabled:opacity-60"
          >
            <span className="mobage-menu-icon !bg-gradient-to-br !from-[#13a899] !to-[#0f6f64]">
              <CalendarCheck style={{ width: 16, height: 16 }} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-[#7A8493]">出勤ボーナス</p>
              <p className="text-sm font-extrabold text-[#1E2A44]">現場チェックイン</p>
              <p className="text-[11px] text-[#7A8493]">
                累計 {currentCast.attendanceCount} 回 · +300コイン +50Pt
              </p>
            </div>
            {attendanceClaimable && (
              <span className="absolute right-3 top-3 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-extrabold text-white">
                1
              </span>
            )}
          </button>
        </div>

        <div className="border-t border-[#d8dfe8] bg-white px-3 py-3">
          <p className="text-[11px] font-extrabold text-[#5A6A88]">出勤マイルストーン</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {ATTENDANCE_MILESTONES.map((m) => (
              <span
                key={m.count}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${
                  currentCast.attendanceCount >= m.count
                    ? 'bg-[#E6F7F4] text-[#0F6F64]'
                    : 'bg-[#f0f3f7] text-[#7A8493]'
                }`}
              >
                {m.label}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-[#d8dfe8] bg-white px-3 py-3">
          <p className="text-[11px] font-extrabold text-[#5A6A88]">日当目安</p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {(['C', 'B', 'A', 'S'] as DailyWageRank[]).map((r) => (
              <div
                key={r}
                className={`rounded-[12px] px-1.5 py-2 text-center ${
                  currentCast.dailyWageHintRank === r
                    ? 'bg-[#eef4ff] ring-2 ring-[#335fa3]'
                    : 'bg-[#f0f3f7]'
                }`}
              >
                <p className="text-[11px] font-extrabold">{r}</p>
                <p className="font-numeric mt-0.5 text-[10px] font-bold">
                  ¥{wage[r].toLocaleString()}
                </p>
                <p className="mt-0.5 text-[8px] text-[#7A8493]">
                  {wageRankThresholdLabel(
                    r,
                    state.settings.dailyWagePointThresholds,
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setCastTab('dressup')}
          className="btn-cast-primary"
        >
          <Shirt className="h-4 w-4" />
          きせかえ
        </button>
        <button
          type="button"
          onClick={() => setCastTab('shop')}
          className="btn-cast-gold"
        >
          <Sparkles className="h-4 w-4" />
          ショップ
        </button>
      </div>

      {loginOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center">
          <div className="w-full max-w-md overflow-hidden rounded-[20px] bg-white shadow-elevated">
            <div className="mobage-section-bar">
              <span>7日ログインスタンプ</span>
              <button
                type="button"
                className="mobage-edit-btn"
                onClick={() => setLoginOpen(false)}
              >
                閉じる
              </button>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-7 gap-1.5">
                {loginRewards.map((reward) => {
                  const claimed = currentCast.loginDayIndex >= reward.day
                  const isToday =
                    loginClaimable &&
                    (currentCast.loginDayIndex % 7) + 1 === reward.day
                  return (
                    <div
                      key={reward.day}
                      className={`relative aspect-square rounded-[12px] p-1 text-center ${
                        claimed
                          ? 'bg-[#335fa3] text-white'
                          : 'bg-[#f0f3f7] text-[#1E2A44]'
                      } ${isToday && stampFlash ? 'animate-[pop_0.45s_ease]' : ''}`}
                    >
                      <p className="text-[9px] font-extrabold">D{reward.day}</p>
                      <p className="mt-1 text-[9px] font-bold leading-tight">
                        +{reward.coins}
                      </p>
                      {reward.partId && (
                        <p className="mt-0.5 text-[8px] font-bold opacity-80">
                          PART
                        </p>
                      )}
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
