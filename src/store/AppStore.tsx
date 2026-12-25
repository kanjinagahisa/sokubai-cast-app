import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { flushSync } from 'react-dom'
import {
  clearDemoPhotos,
  removeReportPhotos,
  saveReportPhotos,
  type ReportPhoto,
} from '../lib/reportPhotos'
import type {
  AdminTab,
  AdminUser,
  AppRole,
  AppSettings,
  AppState,
  CastProfile,
  CastTab,
  ChatMessage,
  CommunityPost,
  JobApplication,
  JobPosting,
  PerformanceReport,
  StaffType,
  GeoPoint,
  TimeCard,
  Venue,
  ProductCategory,
  ProductivityMetrics,
} from '../types'
import type { EquippedLoadout } from '../types/avatar'
import { getMobageItem } from '../data/mobageCatalog'
import { allItemIds, DEMO_LOADOUTS, defaultLoadout } from '../data/mobageCatalog'
import {
  ATTENDANCE_COINS,
  ATTENDANCE_MILESTONES,
  ATTENDANCE_PTS,
  GAME_COINS,
  GACHA_COST_1,
  GACHA_COST_3,
  GACHA_REFUND,
  getLoginRewardForDay,
  rollGachaCharacter,
  todayKey,
} from '../lib/bonuses'
import { isFirebaseConfigured } from '../lib/firebase'
import {
  authErrorMessage,
  signInWithEmail,
  signInWithGoogle,
  signOut as firebaseSignOut,
  signUpWithEmail,
  subscribeAuth,
} from '../lib/firebaseAuth'
import {
  approveReportDoc,
  createApplication,
  ensureCastProfile,
  ensureOperatorCastProfile,
  listenAdmins,
  listenApplications,
  listenCasts,
  listenChatMessages,
  listenJobs,
  listenNotifications,
  listenOwnCast,
  listenPosts,
  listenReports,
  listenSettings,
  listenTimeCards,
  listenVenues,
  rejectReportDoc,
  removeReport,
  removeTimeCard,
  removeVenue,
  saveAdmins,
  saveCastAdminPatch,
  saveCheer,
  saveComment,
  saveJob,
  saveOwnCastChanges,
  savePost,
  savePrivateProfile,
  savePunch,
  saveReaction,
  saveReport,
  saveSettingsDoc,
  saveTimeCardDoc,
  saveTimeCardPatch,
  saveVenueDoc,
  seedJobsIfEmpty,
  sendChatMessage,
  updateApplicationStatus,
  type CastAdminPatch,
  type TimeCardPatch,
} from '../lib/firebaseData'
import {
  calculateDailyProductivityPoints,
  DEFAULT_SETTINGS,
  dailyPointsToWageRank,
  findFraudAlerts,
  isAdminEmailAllowed,
  scoreGainFromPoints,
  STAFF_TYPE_LABELS,
  sumMetricCounts,
} from '../lib/ranks'
import {
  currentTimeCard,
  jstDate,
  MAX_BREAKS,
  timeCardId,
  timeCardStatus,
  type PunchKind,
} from '../lib/timecards'
import { loadState, resetState, saveState } from '../lib/storage'

type ProfileInput = Pick<
  CastProfile,
  'avatarName' | 'realName' | 'phone' | 'areas' | 'availability'
>

/** 出勤を押したときに一緒に残すもの */
interface Arrival {
  venue: string
  photo: ReportPhoto
  loc: GeoPoint | null
}

interface AppStoreValue {
  state: AppState
  currentCast: AppState['casts'][number]
  isLive: boolean
  setRole: (role: AppRole) => void
  tryEnterAdmin: (email?: string) => { ok: boolean; message: string }
  setCastTab: (tab: CastTab) => void
  setAdminTab: (tab: AdminTab) => void
  setCurrentCastId: (id: string) => void
  setDemoAdminEmail: (email: string) => void
  setClientPresentationMode: (on: boolean) => void
  setSettingsModalOpen: (open: boolean) => void
  equipSaved: (castId: string, equipped: EquippedLoadout) => void
  applyDemoLoadout: (castId: string, demoId: string) => void
  enableFullTryOnMode: (castId: string) => void
  purchasePart: (
    castId: string,
    partId: string,
    currency: 'coin' | 'achievement_pt',
  ) => { ok: boolean; message: string }
  claimLoginBonus: (castId: string) => { ok: boolean; message: string }
  /** もらえたコインの数を返す。今日もう受け取っていれば0 */
  claimGameBonus: (castId: string, stars: number) => number
  /** 出勤・休憩・退勤を記録する。出勤したときは出勤ボーナスも入る */
  punch: (
    kind: PunchKind,
    arrival?: Arrival,
  ) => Promise<{ ok: boolean; message: string }>
  /** 修正のお願い・交通費（本人）、場所と交通費の確認（運営） */
  patchTimeCard: (
    id: string,
    patch: TimeCardPatch,
    message: string,
  ) => Promise<{ ok: boolean; message: string }>
  /** 運営が記録を足す・直す */
  saveTimeCard: (
    card: Omit<TimeCard, 'editedAt'>,
  ) => Promise<{ ok: boolean; message: string }>
  deleteTimeCard: (id: string) => Promise<{ ok: boolean; message: string }>
  setTimecardMonth: (month: string) => void
  saveVenue: (venue: Venue) => Promise<{ ok: boolean; message: string }>
  deleteVenue: (id: string) => Promise<{ ok: boolean; message: string }>
  cheerCast: (targetId: string) => { ok: boolean; message: string }
  /** マイページで直せる、ほかのキャストにも見える項目 */
  updatePublicProfile: (
    castId: string,
    input: Pick<CastProfile, 'speechBubble' | 'areas' | 'availability'>,
  ) => void
  runGacha: (castId: string, pulls: 1 | 3) => { ok: boolean; message: string }
  clearGacha: () => void
  submitReport: (input: {
    date: string
    venue: string
    category: ProductCategory
    metrics: ProductivityMetrics
    notes: string
    photos: ReportPhoto[]
  }) => Promise<{ ok: boolean; message: string }>
  /** 承認待ちのレポートを、出した本人が取り消す */
  withdrawReport: (
    reportId: string,
  ) => Promise<{ ok: boolean; message: string }>
  approveReport: (
    reportId: string,
  ) => Promise<{ ok: boolean; message: string }>
  rejectReport: (
    reportId: string,
    reason: string,
  ) => Promise<{ ok: boolean; message: string }>
  createPost: (title: string, body: string) => void
  addComment: (postId: string, body: string) => void
  toggleReaction: (
    postId: string,
    kind: keyof CommunityPost['reactions'],
  ) => void
  /** 運営がキャストの利用を承認・停止する */
  setCastStatus: (
    castId: string,
    status: CastProfile['utageStatus'],
    /** 承認と同時に決めるとき */
    staffType?: StaffType,
  ) => Promise<{ ok: boolean; message: string }>
  /** アライアンスか自社雇用か */
  setStaffType: (
    castId: string,
    staffType: StaffType,
  ) => Promise<{ ok: boolean; message: string }>
  updateSettings: (patch: Partial<AppSettings>) => void
  setAdminUsers: (
    users: AdminUser[],
  ) => Promise<{ ok: boolean; message: string }>
  /** 自分のアバター名・エリア・働ける日（公開）と、本名・電話（運営だけに見える） */
  updateProfile: (input: ProfileInput) => Promise<{ ok: boolean; message: string }>
  resetDemo: () => void
  /** Firebase Auth */
  signInEmail: (
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; message: string }>
  signUpEmail: (
    email: string,
    password: string,
    displayName: string,
  ) => Promise<{ ok: boolean; message: string }>
  signInGoogle: () => Promise<{ ok: boolean; message: string }>
  signOut: () => Promise<void>
  /** 運営が、管理画面と利用者画面を行き来する（本番） */
  switchView: () => Promise<{ ok: boolean; message: string }>
  /** Jobs / applications */
  applyToJob: (
    jobId: string,
    note: string,
  ) => Promise<{ ok: boolean; message: string }>
  upsertJob: (
    job: Omit<JobPosting, 'createdAt' | 'updatedAt'> & { id?: string },
  ) => Promise<{ ok: boolean; message: string }>
  seedSampleJobs: () => Promise<{ ok: boolean; message: string }>
  setApplicationStatus: (
    id: string,
    status: JobApplication['status'],
  ) => Promise<{ ok: boolean; message: string }>
  /** Chat */
  setActiveChatCastId: (castId: string | null) => void
  sendChat: (body: string) => Promise<{ ok: boolean; message: string }>
}

const AppStoreContext = createContext<AppStoreValue | null>(null)

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

/** 保存できなかったとき。画面は Firestore の内容に自動で戻る */
function reportSaveError(err: unknown) {
  console.error('保存できませんでした', err)
  window.dispatchEvent(new Event('sokubai:save-error'))
}

function saveErrorMessage(err: unknown): string {
  const code = (err as { code?: string }).code
  if (code === 'permission-denied') return 'この操作をする権限がありません'
  return `保存できませんでした。通信を確認して、もう一度お試しください。${
    err instanceof Error && !code ? `（${err.message}）` : ''
  }`
}

function unlockPartIds(ids: string[], partId: string) {
  if (ids.includes(partId)) return ids
  return [...ids, partId]
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const seed = loadState()
    if (isFirebaseConfigured) {
      return {
        ...seed,
        role: 'login',
        authReady: false,
        authUser: null,
        casts: [],
        reports: [],
        posts: [],
        jobs: [],
        applications: [],
        notifications: [],
        timecards: [],
        venues: [],
        chatMessages: [],
        activeChatCastId: null,
      }
    }
    return seed
  })
  const live = isFirebaseConfigured
  /** Firestoreにある自分のプロフィール。画面側との差だけを保存するために持つ */
  const savedCastRef = useRef<CastProfile | null>(null)

  // Demo: persist to localStorage. Live: skip (Firestore is source of truth).
  useEffect(() => {
    if (!live) saveState(state)
  }, [state, live])

  // Firebase Auth session
  useEffect(() => {
    if (!live) return
    const unsub = subscribeAuth(
      async (profile) => {
        if (!profile) {
          savedCastRef.current = null
          setState((s) => ({
            ...s,
            authUser: null,
            authReady: true,
            role: 'login',
            currentCastId: '',
            casts: [],
            chatMessages: [],
            activeChatCastId: null,
            authError: null,
          }))
          return
        }
        // 読み込みの失敗は subscribeAuth がまとめて受ける
        if (profile.role === 'cast')
          await ensureCastProfile(profile.uid, profile.avatarName)
        setState((s) => ({
          ...s,
          authUser: profile,
          authReady: true,
          authError: null,
          ...(profile.role === 'cast'
            ? {
                role: 'cast' as const,
                currentCastId: profile.uid,
                activeChatCastId: profile.uid,
              }
            : { role: 'admin' as const }),
        }))
      },
      () => setState((s) => ({ ...s, authReady: false, authError: null })),
      (message) =>
        setState((s) => ({ ...s, authReady: true, authError: message })),
    )
    return unsub
  }, [live])

  // 承認されたキャストと運営だけが、アプリの中身を読める（firestore.rules と同じ）
  const canUse =
    state.authUser?.role === 'admin' ||
    state.casts.some(
      (c) => c.id === state.authUser?.uid && c.utageStatus === 'active',
    )

  // 自分の承認状態を見張る。承認されたら自動で中に入り、停止されたら外に出る。
  // 中にいる間のプロフィールは、下の listenCasts のほうで更新する
  useEffect(() => {
    if (!live || state.authUser?.role !== 'cast') return
    let inside = false
    return listenOwnCast(state.authUser.uid, (cast) => {
      const active = cast.utageStatus === 'active'
      if (active && inside) return
      inside = active
      savedCastRef.current = cast
      setState((s) => ({ ...s, casts: [cast], currentCastId: cast.id }))
    })
  }, [live, state.authUser?.uid, state.authUser?.role])

  // Real-time Firestore listeners
  useEffect(() => {
    if (!live || !state.authUser || !canUse) return
    const uid = state.authUser.uid
    const isAdmin = state.authUser.role === 'admin'
    const unsubs = [
      listenCasts(uid, isAdmin, (casts) => {
        if (!isAdmin)
          savedCastRef.current = casts.find((c) => c.id === uid) ?? null
        setState((s) => ({
          ...s,
          casts,
          currentCastId:
            s.role === 'cast'
              ? uid
              : casts.some((c) => c.id === s.currentCastId)
                ? s.currentCastId
                : (casts[0]?.id ?? ''),
        }))
      }),
      listenJobs((jobs) => setState((s) => ({ ...s, jobs }))),
      listenApplications(
        (applications) => setState((s) => ({ ...s, applications })),
        isAdmin ? undefined : uid,
      ),
      listenReports(
        // 不正チェックは提出した側の申告を使わず、件数から計算し直す
        (reports) =>
          setState((s) => ({
            ...s,
            reports: reports
              .map((r) => ({
                ...r,
                fraudAlerts: findFraudAlerts(
                  r.metrics,
                  calculateDailyProductivityPoints(
                    r.metrics,
                    s.settings.productivityWeights,
                  ),
                ),
              }))
              .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
          })),
        isAdmin ? undefined : uid,
      ),
      listenVenues((venues) => setState((s) => ({ ...s, venues }))),
      listenPosts((posts) => setState((s) => ({ ...s, posts }))),
      listenSettings((settings) =>
        setState((s) => ({
          ...s,
          settings: {
            ...DEFAULT_SETTINGS,
            ...settings,
            adminUsers: s.settings.adminUsers,
          },
        })),
      ),
      ...(isAdmin
        ? [
            listenAdmins((adminUsers) =>
              setState((s) => ({
                ...s,
                settings: { ...s.settings, adminUsers },
              })),
            ),
          ]
        : []),
      listenNotifications(uid, (notifications) =>
        setState((s) => ({ ...s, notifications })),
      ),
    ]
    return () => unsubs.forEach((u) => u())
  }, [live, canUse, state.authUser?.uid, state.authUser?.role])

  // 勤怠。運営は見ている月だけを読む
  const timecardMonth =
    state.authUser?.role === 'admin' ? state.timecardMonth : null
  useEffect(() => {
    if (!live || !state.authUser || !canUse) return
    return listenTimeCards(
      timecardMonth ? { month: timecardMonth } : { castId: state.authUser.uid },
      (timecards) => setState((s) => ({ ...s, timecards })),
      (message) => console.error('勤怠を読み込めませんでした', message),
    )
  }, [live, canUse, state.authUser?.uid, timecardMonth])

  // Chat thread listener
  useEffect(() => {
    if (!live || !state.authUser || !canUse) return
    const castUid =
      state.authUser.role === 'cast'
        ? state.authUser.uid
        : state.activeChatCastId
    if (!castUid) {
      setState((s) => ({ ...s, chatMessages: [] }))
      return
    }
    return listenChatMessages(castUid, (chatMessages) =>
      setState((s) => ({ ...s, chatMessages })),
    )
  }, [
    live,
    canUse,
    state.authUser?.uid,
    state.authUser?.role,
    state.activeChatCastId,
  ])

  // キャスト本人の変更を、変わった項目だけ Firestore に保存する（本番）
  useEffect(() => {
    if (!live || state.authUser?.role !== 'cast') return
    const uid = state.authUser.uid
    const saved = savedCastRef.current
    const cast = state.casts.find((c) => c.id === uid)
    if (!cast || !saved || cast === saved) return
    savedCastRef.current = cast
    void saveOwnCastChanges(saved, cast).catch(reportSaveError)
  }, [live, state.casts, state.authUser])

  const currentCast = useMemo(() => {
    return (
      state.casts.find((c) => c.id === state.currentCastId) ??
      state.casts[0] ?? {
        id: 'pending',
        avatarName: '読み込み中',
        realName: '',
        email: '',
        phone: '',
        points: 0,
        coins: 0,
        unlockedPartIds: [],
        equipped: defaultLoadout(),
        speechBubble: '',
        areas: [],
        categoryScores: {
          '食品・飲料': 0,
          '健康グッズ': 0,
          '美容・コスメ': 0,
          '家電・ガジェット': 0,
          'サービス案内': 0,
        },
        availability: '',
        nominationEligible: false,
        utageStatus: 'onboarding' as const,
        dailyWageHintRank: 'C' as const,
        loginDayIndex: 0,
        loginStreak: 0,
        lastLoginClaimDate: null,
        attendanceCount: 0,
        attendanceStreak: 0,
        lastAttendanceDate: null,
        cheeredBy: [],
      }
    )
  }, [state.casts, state.currentCastId])

  // 結果のメッセージを返す操作用。ふつうの setState は後でまとめて計算されることが
  // あり、成功しても「できませんでした」と返ってしまうため、その場で計算させる
  const applyNow = useCallback((update: (s: AppState) => AppState) => {
    flushSync(() => setState(update))
  }, [])

  const setRole = useCallback((role: AppRole) => {
    setState((s) => ({ ...s, role }))
  }, [])

  const tryEnterAdmin = useCallback((email?: string) => {
    let result = { ok: false, message: '許可リストにないGoogleアカウントです。' }
    applyNow((s) => {
      const requested = (email ?? s.demoAdminEmail).trim()
      const fallback =
        s.settings.adminUsers.find((u) => u.active)?.email ?? requested
      const target = isAdminEmailAllowed(requested, s.settings)
        ? requested
        : fallback
      if (!isAdminEmailAllowed(target, s.settings)) {
        result = {
          ok: false,
          message:
            '管理者は adminUsers 許可リストに登録された Google アカウントのみです（ドメイン限定なし）。',
        }
        return s
      }
      result = { ok: true, message: '管理者画面へ入りました。' }
      return { ...s, role: 'admin', demoAdminEmail: target }
    })
    return result
  }, [applyNow])

  const setCastTab = useCallback((castTab: CastTab) => {
    setState((s) => ({ ...s, castTab }))
  }, [])

  const setAdminTab = useCallback((adminTab: AdminTab) => {
    setState((s) => ({ ...s, adminTab }))
  }, [])

  const setCurrentCastId = useCallback((id: string) => {
    setState((s) => ({ ...s, currentCastId: id }))
  }, [])

  const setDemoAdminEmail = useCallback((email: string) => {
    setState((s) => ({ ...s, demoAdminEmail: email }))
  }, [])

  const setClientPresentationMode = useCallback((on: boolean) => {
    setState((s) => ({ ...s, clientPresentationMode: on }))
  }, [])

  const setSettingsModalOpen = useCallback((open: boolean) => {
    setState((s) => ({ ...s, settingsModalOpen: open }))
  }, [])

  const equipSaved = useCallback((castId: string, equipped: EquippedLoadout) => {
    setState((s) => ({
      ...s,
      casts: s.casts.map((cast) =>
        cast.id === castId ? { ...cast, equipped: { ...equipped } } : cast,
      ),
    }))
  }, [])

  const applyDemoLoadout = useCallback((castId: string, demoId: string) => {
    const demo = DEMO_LOADOUTS.find((d) => d.id === demoId)
    if (!demo) return
    setState((s) => ({
      ...s,
      casts: s.casts.map((cast) => {
        if (cast.id !== castId) return cast
        const unlocked = new Set([...cast.unlockedPartIds, ...allItemIds()])
        return {
          ...cast,
          unlockedPartIds: [...unlocked],
          equipped: { ...demo.loadout },
        }
      }),
    }))
  }, [])

  const enableFullTryOnMode = useCallback((castId: string) => {
    setState((s) => ({
      ...s,
      casts: s.casts.map((cast) =>
        cast.id === castId
          ? { ...cast, unlockedPartIds: allItemIds() }
          : cast,
      ),
    }))
  }, [])

  const purchasePart = useCallback(
    (castId: string, partId: string, currency: 'coin' | 'achievement_pt') => {
      const part = getMobageItem(partId)
      if (!part) return { ok: false, message: 'アイテムが見つかりません' }
      let result = { ok: false, message: '購入できませんでした' }
      applyNow((s) => {
        const casts = s.casts.map((cast) => {
          if (cast.id !== castId) return cast
          if (cast.unlockedPartIds.includes(partId)) {
            result = { ok: true, message: 'すでに所持しています' }
            return cast
          }
          if (currency === 'coin') {
            const price = part.priceCoins ?? 0
            if (!price || cast.coins < price) {
              result = { ok: false, message: 'コインが足りません' }
              return cast
            }
            result = { ok: true, message: `${part.name} を購入しました` }
            return {
              ...cast,
              coins: cast.coins - price,
              unlockedPartIds: unlockPartIds(cast.unlockedPartIds, partId),
              equipped: { ...cast.equipped, [part.slot]: partId },
            }
          }
          const price = part.priceAchievementPt ?? 0
          if (!price || cast.points < price) {
            result = { ok: false, message: '実績Ptが足りません' }
            return cast
          }
          result = { ok: true, message: `${part.name} を購入しました` }
          return {
            ...cast,
            points: Math.round((cast.points - price) * 10) / 10,
            unlockedPartIds: unlockPartIds(cast.unlockedPartIds, partId),
            equipped: { ...cast.equipped, [part.slot]: partId },
          }
        })
        return { ...s, casts }
      })
      return result
    },
    [applyNow],
  )

  const claimLoginBonus = useCallback((castId: string) => {
    let result = { ok: false, message: '今日はすでに受け取り済みです' }
    applyNow((s) => {
      const today = todayKey()
      const casts = s.casts.map((cast) => {
        if (cast.id !== castId) return cast
        if (cast.lastLoginClaimDate === today) {
          result = { ok: false, message: '今日はすでに受け取り済みです' }
          return cast
        }
        const dayIndex = cast.loginDayIndex % 7
        const reward = getLoginRewardForDay(dayIndex)
        let unlocked = [...cast.unlockedPartIds]
        if (reward.partId) unlocked = unlockPartIds(unlocked, reward.partId)
        result = {
          ok: true,
          message: `ログインボーナス Day${reward.day}: ${reward.label}`,
        }
        return {
          ...cast,
          coins: cast.coins + reward.coins,
          unlockedPartIds: unlocked,
          loginDayIndex: dayIndex + 1,
          loginStreak: cast.loginStreak + 1,
          lastLoginClaimDate: today,
        }
      })
      return { ...s, casts }
    })
    return result
  }, [applyNow])

  const claimGameBonus = useCallback(
    (castId: string, stars: number) => {
      let coins = 0
      applyNow((s) => {
        coins = 0
        const today = todayKey()
        const casts = s.casts.map((cast) => {
          if (cast.id !== castId || cast.lastGameDate === today) return cast
          coins = GAME_COINS[stars - 1] ?? 0
          return { ...cast, coins: cast.coins + coins, lastGameDate: today }
        })
        return { ...s, casts }
      })
      return coins
    },
    [applyNow],
  )

  const claimAttendanceBonus = useCallback((castId: string) => {
    let result = { ok: false, message: '今日はすでに出勤済みです' }
    applyNow((s) => {
      const today = todayKey()
      const casts = s.casts.map((cast) => {
        if (cast.id !== castId) return cast
        if (cast.lastAttendanceDate === today) {
          result = { ok: false, message: '今日はすでに出勤済みです' }
          return cast
        }
        const nextCount = cast.attendanceCount + 1
        let unlocked = [...cast.unlockedPartIds]
        const unlockedLabels: string[] = []
        for (const m of ATTENDANCE_MILESTONES) {
          if (nextCount === m.count && m.partId) {
            unlocked = unlockPartIds(unlocked, m.partId)
            unlockedLabels.push(m.label)
          }
        }
        result = {
          ok: true,
          message: `出勤ボーナス +${ATTENDANCE_COINS}コイン +${ATTENDANCE_PTS}実績Pt${
            unlockedLabels.length ? ` / ${unlockedLabels.join('・')}` : ''
          }`,
        }
        return {
          ...cast,
          coins: cast.coins + ATTENDANCE_COINS,
          points: Math.round((cast.points + ATTENDANCE_PTS) * 10) / 10,
          unlockedPartIds: unlocked,
          attendanceCount: nextCount,
          attendanceStreak: cast.attendanceStreak + 1,
          lastAttendanceDate: today,
        }
      })
      return { ...s, casts }
    })
    return result
  }, [applyNow])

  const punch = useCallback(
    async (kind: PunchKind, arrival?: Arrival) => {
      const castId = state.currentCastId
      const now = Date.now()
      const card = currentTimeCard(state.timecards, castId, now)
      const status = card && timeCardStatus(card, now)
      const allowed = {
        in: !card && Boolean(arrival),
        breakStart: status === 'working' && card!.breaks.length < MAX_BREAKS,
        breakEnd: status === 'break',
        out: status === 'working',
      }[kind]
      if (!allowed)
        return { ok: false, message: '記録できませんでした。画面を確認してください' }
      const venue = arrival?.venue.trim().slice(0, 100) ?? ''
      const loc = arrival?.loc ?? null
      let photoPath = ''
      const failed = {
        ok: false,
        message: '記録できませんでした。通信を確認して、もう一度押してください。',
      }
      if (arrival) {
        try {
          // やり直しても同じ名前にならないよう、送るたびに番号を付け直す（上書きは禁止）
          const photo = { ...arrival.photo, id: crypto.randomUUID() }
          const id = timeCardId(castId, jstDate(now))
          ;[photoPath] = await saveReportPhotos(castId, id, [photo], 'arrival')
        } catch (err) {
          console.error('写真を送れませんでした', err)
          return failed
        }
      }
      if (live) {
        try {
          await savePunch(
            castId,
            kind,
            card,
            arrival && { venue, photoPath, loc },
          )
        } catch (err) {
          console.error('打刻できませんでした', err)
          return failed
        }
      } else {
        const at = new Date(now).toISOString()
        setState((s) => ({
          ...s,
          timecards: card
            ? s.timecards.map((c) =>
                c.id !== card.id
                  ? c
                  : kind === 'out'
                    ? { ...c, outAt: at }
                    : {
                        ...c,
                        breaks:
                          kind === 'breakStart'
                            ? [...c.breaks, { start: at, end: null }]
                            : c.breaks.map((b) => (b.end ? b : { ...b, end: at })),
                      },
              )
            : [
                {
                  id: timeCardId(castId, jstDate(now)),
                  castId,
                  date: jstDate(now),
                  venue,
                  inAt: at,
                  outAt: null,
                  breaks: [],
                  photoPath,
                  loc,
                  locChecked: false,
                  fareYen: null,
                  fareNote: '',
                  fareChecked: false,
                  fixRequest: '',
                  editedAt: null,
                },
                ...s.timecards,
              ],
        }))
      }
      if (kind === 'in') {
        const bonus = claimAttendanceBonus(castId)
        return {
          ok: true,
          message: bonus.ok ? `出勤しました！ ${bonus.message}` : '出勤しました！',
        }
      }
      return {
        ok: true,
        message: {
          breakStart: '休憩に入りました',
          breakEnd: '休憩を終わりました',
          out: '退勤しました。おつかれさまでした！',
        }[kind],
      }
    },
    [live, state.currentCastId, state.timecards, claimAttendanceBonus],
  )

  const patchTimeCard = useCallback(
    async (id: string, patch: TimeCardPatch, message: string) => {
      try {
        if (live) await saveTimeCardPatch(id, patch)
      } catch (err) {
        return { ok: false, message: saveErrorMessage(err) }
      }
      setState((s) => ({
        ...s,
        timecards: s.timecards.map((c) =>
          c.id === id ? { ...c, ...patch } : c,
        ),
      }))
      return { ok: true, message }
    },
    [live],
  )

  const saveTimeCard = useCallback(
    async (card: Omit<TimeCard, 'editedAt'>) => {
      try {
        if (live) await saveTimeCardDoc(card)
      } catch (err) {
        return { ok: false, message: saveErrorMessage(err) }
      }
      if (!live)
        setState((s) => ({
          ...s,
          timecards: [
            { ...card, editedAt: new Date().toISOString() },
            ...s.timecards.filter((c) => c.id !== card.id),
          ].sort((a, b) => b.date.localeCompare(a.date)),
        }))
      return { ok: true, message: '勤怠を保存しました' }
    },
    [live],
  )

  const deleteTimeCard = useCallback(
    async (id: string) => {
      try {
        if (live) await removeTimeCard(id)
      } catch (err) {
        return { ok: false, message: saveErrorMessage(err) }
      }
      const photo = state.timecards.find((c) => c.id === id)?.photoPath
      if (photo) void removeReportPhotos([photo]).catch(() => undefined)
      setState((s) => ({
        ...s,
        timecards: s.timecards.filter((c) => c.id !== id),
      }))
      return { ok: true, message: '記録を消しました' }
    },
    [live, state.timecards],
  )

  const saveVenue = useCallback(
    async (venue: Venue) => {
      try {
        if (live) await saveVenueDoc(venue)
      } catch (err) {
        return { ok: false, message: saveErrorMessage(err) }
      }
      if (!live)
        setState((s) => ({
          ...s,
          venues: [...s.venues.filter((v) => v.id !== venue.id), venue].sort(
            (a, b) => a.name.localeCompare(b.name, 'ja'),
          ),
        }))
      return { ok: true, message: `「${venue.name}」を保存しました` }
    },
    [live],
  )

  const deleteVenue = useCallback(
    async (id: string) => {
      try {
        if (live) await removeVenue(id)
      } catch (err) {
        return { ok: false, message: saveErrorMessage(err) }
      }
      setState((s) => ({ ...s, venues: s.venues.filter((v) => v.id !== id) }))
      return { ok: true, message: '現場を消しました' }
    },
    [live],
  )

  const setTimecardMonth = useCallback((month: string) => {
    setState((s) => ({ ...s, timecardMonth: month }))
  }, [])

  const cheerCast = useCallback((targetId: string) => {
    let cheeredBy = ''
    let result = { ok: false, message: '応援できませんでした' }
    applyNow((s) => {
      if (targetId === s.currentCastId) {
        result = { ok: false, message: '自分は応援できません' }
        return s
      }
      const me = s.casts.find((c) => c.id === s.currentCastId)
      const target = s.casts.find((c) => c.id === targetId)
      if (!me || !target) return s
      if (target.cheeredBy.includes(s.currentCastId)) {
        result = { ok: false, message: 'すでに応援済みです' }
        return s
      }
      result = { ok: true, message: `${target.avatarName} を応援しました！` }
      cheeredBy = s.currentCastId
      return {
        ...s,
        casts: s.casts.map((cast) => {
          if (cast.id === targetId) {
            return {
              ...cast,
              coins: cast.coins + 20,
              cheeredBy: [...cast.cheeredBy, s.currentCastId],
            }
          }
          if (cast.id === s.currentCastId) {
            return { ...cast, coins: cast.coins + 10 }
          }
          return cast
        }),
      }
    })
    if (live && cheeredBy) void saveCheer(targetId, cheeredBy).catch(reportSaveError)
    return result
  }, [applyNow, live])

  const updatePublicProfile = useCallback<AppStoreValue['updatePublicProfile']>(
    (castId, input) => {
      const speechBubble = input.speechBubble.slice(0, 40)
      setState((s) => ({
        ...s,
        casts: s.casts.map((cast) =>
          cast.id === castId ? { ...cast, ...input, speechBubble } : cast,
        ),
      }))
    },
    [],
  )

  const runGacha = useCallback((castId: string, pulls: 1 | 3) => {
    let result = { ok: false, message: 'ガチャに失敗しました' }
    const cost = pulls === 1 ? GACHA_COST_1 : GACHA_COST_3
    const won = Array.from({ length: pulls }, () => rollGachaCharacter())
    applyNow((s) => {
      const cast = s.casts.find((c) => c.id === castId)
      if (!cast) return s
      if (cast.coins < cost) {
        result = { ok: false, message: 'コインが足りません' }
        return s
      }
      let unlocked = [...cast.unlockedPartIds]
      const results = won.map((item) => {
        const isNew = !unlocked.includes(item.id)
        unlocked = unlockPartIds(unlocked, item.id)
        return { id: item.id, refund: isNew ? 0 : GACHA_REFUND[item.rarity] }
      })
      const refund = results.reduce((sum, r) => sum + r.refund, 0)
      result = { ok: true, message: `${pulls}回ガチャを引きました` }
      return {
        ...s,
        lastGacha: { results, at: new Date().toISOString() },
        casts: s.casts.map((c) =>
          c.id === castId
            ? {
                ...c,
                coins: c.coins - cost + refund,
                unlockedPartIds: unlocked,
              }
            : c,
        ),
      }
    })
    return result
  }, [applyNow])

  const clearGacha = useCallback(() => {
    setState((s) => ({ ...s, lastGacha: null }))
  }, [])

  const submitReport = useCallback(
    async (input: {
      date: string
      venue: string
      category: ProductCategory
      metrics: ProductivityMetrics
      notes: string
      photos: ReportPhoto[]
    }) => {
      const id = uid('rep')
      const castId = state.currentCastId
      let photoPaths: string[]
      try {
        // 画像が保存できてからレポートを出す（画像だけ欠けたレポートを作らない）
        photoPaths = await saveReportPhotos(castId, id, input.photos)
      } catch {
        return {
          ok: false,
          message:
            '画像を保存できなかったため、まだ提出していません。通信を確認して、もう一度お試しください。',
        }
      }
      const estimated = calculateDailyProductivityPoints(
        input.metrics,
        state.settings.productivityWeights,
      )
      const report: PerformanceReport = {
        id,
        castId,
        date: input.date,
        venue: input.venue,
        category: input.category,
        achievedCount: sumMetricCounts(input.metrics),
        metrics: input.metrics,
        estimatedDailyPoints: estimated,
        notes: input.notes,
        photoPaths,
        status: 'pending',
        rejectReason: null,
        pointsAwarded: 0,
        dailyWageRank: null,
        fraudAlerts: findFraudAlerts(input.metrics, estimated),
        submittedAt: new Date().toISOString(),
      }
      if (live) {
        try {
          await saveReport(report)
        } catch {
          void removeReportPhotos(photoPaths).catch(() => undefined)
          return {
            ok: false,
            message:
              '提出できませんでした。通信を確認して、もう一度お試しください。',
          }
        }
      } else {
        setState((s) => ({ ...s, reports: [report, ...s.reports] }))
      }
      return { ok: true, message: 'レポートを提出しました' }
    },
    [live, state.currentCastId, state.settings.productivityWeights],
  )

  const withdrawReport = useCallback(
    async (reportId: string) => {
      const report = state.reports.find((r) => r.id === reportId)
      if (!report || report.status !== 'pending')
        return { ok: false, message: '承認待ちのレポートだけ取り消せます' }
      try {
        if (live) await removeReport(reportId)
      } catch {
        return {
          ok: false,
          message: '取り消せませんでした。通信を確認して、もう一度お試しください。',
        }
      }
      void removeReportPhotos(report.photoPaths ?? []).catch(() => undefined)
      setState((s) => ({
        ...s,
        reports: s.reports.filter((r) => r.id !== reportId),
      }))
      return { ok: true, message: 'レポートを取り消しました' }
    },
    [live, state.reports],
  )

  const approveReport = useCallback(
    async (reportId: string) => {
      const report = state.reports.find((r) => r.id === reportId)
      if (!report || report.status !== 'pending')
        return { ok: false, message: '承認待ちのレポートだけ承認できます' }
      const points = calculateDailyProductivityPoints(
        report.metrics,
        state.settings.productivityWeights,
      )
      const wageRank = dailyPointsToWageRank(
        points,
        state.settings.dailyWagePointThresholds,
      )
      const patch = {
        status: 'approved' as const,
        pointsAwarded: points,
        estimatedDailyPoints: points,
        dailyWageRank: wageRank,
      }
      const scoreGain = scoreGainFromPoints(points)
      if (live) {
        try {
          await approveReportDoc(reportId, patch, scoreGain)
        } catch (err) {
          return { ok: false, message: saveErrorMessage(err) }
        }
      } else {
        setState((s) => ({
          ...s,
          reports: s.reports.map((r) =>
            r.id === reportId ? { ...r, ...patch } : r,
          ),
          casts: s.casts.map((cast) =>
            cast.id === report.castId
              ? {
                  ...cast,
                  points: Math.round((cast.points + points) * 10) / 10,
                  categoryScores: {
                    ...cast.categoryScores,
                    [report.category]: Math.min(
                      100,
                      cast.categoryScores[report.category] + scoreGain,
                    ),
                  },
                  dailyWageHintRank: wageRank,
                }
              : cast,
          ),
        }))
      }
      return { ok: true, message: `承認しました（+${points} pt）` }
    },
    [live, state.reports, state.settings],
  )

  const rejectReport = useCallback(
    async (reportId: string, reason: string) => {
      const rejectReason = reason || '内容を確認のうえ再提出してください。'
      if (live) {
        try {
          await rejectReportDoc(reportId, rejectReason)
        } catch (err) {
          return { ok: false, message: saveErrorMessage(err) }
        }
      } else {
        setState((s) => ({
          ...s,
          reports: s.reports.map((r) =>
            r.id === reportId
              ? { ...r, status: 'rejected' as const, rejectReason }
              : r,
          ),
        }))
      }
      return { ok: true, message: '差し戻しました' }
    },
    [live],
  )

  const patchCast = useCallback(
    async (castId: string, patch: CastAdminPatch, message: string) => {
      if (live) {
        try {
          await saveCastAdminPatch(castId, patch)
        } catch (err) {
          return { ok: false, message: saveErrorMessage(err) }
        }
      } else {
        setState((s) => ({
          ...s,
          casts: s.casts.map((c) => (c.id === castId ? { ...c, ...patch } : c)),
        }))
      }
      return { ok: true, message }
    },
    [live],
  )

  const setCastStatus = useCallback(
    (
      castId: string,
      utageStatus: CastProfile['utageStatus'],
      staffType?: StaffType,
    ) =>
      patchCast(
        castId,
        { utageStatus, ...(staffType && { staffType }) },
        utageStatus === 'active' ? '利用を承認しました' : '利用を停止しました',
      ),
    [patchCast],
  )

  const setStaffType = useCallback(
    (castId: string, staffType: StaffType) =>
      patchCast(
        castId,
        { staffType },
        `所属を${STAFF_TYPE_LABELS[staffType]}にしました`,
      ),
    [patchCast],
  )

  const createPost = useCallback(
    (title: string, body: string) => {
      const post: CommunityPost = {
        id: uid('post'),
        authorId: state.currentCastId,
        title,
        body,
        createdAt: new Date().toISOString(),
        reactions: { like: [], useful: [], wow: [] },
        comments: [],
      }
      if (live) void savePost(post).catch(reportSaveError)
      else setState((s) => ({ ...s, posts: [post, ...s.posts] }))
    },
    [live, state.currentCastId],
  )

  const addComment = useCallback(
    (postId: string, body: string) => {
      const comment = {
        id: uid('c'),
        authorId: state.currentCastId,
        body,
        createdAt: new Date().toISOString(),
      }
      if (live) {
        void saveComment(postId, comment).catch(reportSaveError)
        return
      }
      setState((s) => ({
        ...s,
        posts: s.posts.map((post) =>
          post.id === postId
            ? { ...post, comments: [...post.comments, comment] }
            : post,
        ),
      }))
    },
    [live, state.currentCastId],
  )

  const toggleReaction = useCallback(
    (postId: string, kind: keyof CommunityPost['reactions']) => {
      const me = state.currentCastId
      const post = state.posts.find((p) => p.id === postId)
      if (!post) return
      const on = !post.reactions[kind].includes(me)
      if (live) {
        void saveReaction(postId, kind, me, on).catch(reportSaveError)
        return
      }
      setState((s) => ({
        ...s,
        posts: s.posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                reactions: {
                  ...p.reactions,
                  [kind]: on
                    ? [...p.reactions[kind], me]
                    : p.reactions[kind].filter((id) => id !== me),
                },
              }
            : p,
        ),
      }))
    },
    [live, state.currentCastId, state.posts],
  )

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      setState((s) => {
        const settings = { ...s.settings, ...patch }
        if (live) void saveSettingsDoc(settings).catch(reportSaveError)
        return { ...s, settings }
      })
    },
    [live],
  )

  const setAdminUsers = useCallback(
    async (users: AdminUser[]) => {
      if (live) {
        try {
          await saveAdmins(state.settings.adminUsers, users)
        } catch (err) {
          return {
            ok: false,
            message:
              (err as { code?: string }).code === 'permission-denied'
                ? '運営の名簿を変えられるのは owner だけです。自分自身の設定は変えられません。'
                : saveErrorMessage(err),
          }
        }
      } else {
        setState((s) => ({
          ...s,
          settings: { ...s.settings, adminUsers: users },
        }))
      }
      return { ok: true, message: '運営の名簿を保存しました' }
    },
    [live, state.settings.adminUsers],
  )

  const updateProfile = useCallback(
    async (input: ProfileInput) => {
      const id = state.currentCastId
      const avatarName = input.avatarName.trim().slice(0, 20)
      if (!avatarName)
        return { ok: false, message: 'アバター名を入力してください' }
      const { areas, availability } = input
      if (areas.length === 0)
        return { ok: false, message: '活動できるエリアを選んでください' }
      if (!availability)
        return { ok: false, message: '働ける日を選んでください' }
      const priv = {
        realName: input.realName.trim().slice(0, 60),
        phone: input.phone.trim().slice(0, 30),
      }
      try {
        if (live) await savePrivateProfile(id, priv)
      } catch (err) {
        return { ok: false, message: saveErrorMessage(err) }
      }
      setState((s) => ({
        ...s,
        casts: s.casts.map((c) =>
          c.id === id ? { ...c, ...priv, avatarName, areas, availability } : c,
        ),
      }))
      return { ok: true, message: '保存しました' }
    },
    [live, state.currentCastId],
  )

  const resetDemo = useCallback(() => {
    if (live) return
    void clearDemoPhotos().catch(() => undefined)
    setState(resetState())
  }, [live])

  const signInEmail = useCallback(async (email: string, password: string) => {
    try {
      await signInWithEmail(email, password)
      return { ok: true, message: 'ログインしました' }
    } catch (err) {
      return {
        ok: false,
        message: authErrorMessage(err),
      }
    }
  }, [])

  const signUpEmail = useCallback(
    async (email: string, password: string, displayName: string) => {
      try {
        await signUpWithEmail(email, password, displayName)
        return { ok: true, message: 'アカウントを作成しました' }
      } catch (err) {
        return {
          ok: false,
          message: authErrorMessage(err),
        }
      }
    },
    [],
  )

  const signInGoogle = useCallback(async () => {
    try {
      await signInWithGoogle()
      return { ok: true, message: 'Googleログインしました' }
    } catch (err) {
      return {
        ok: false,
        message: authErrorMessage(err),
      }
    }
  }, [])

  const switchView = useCallback(async () => {
    const auth = state.authUser
    const toCast = auth?.role === 'admin'
    if (!live || !auth || (!toCast && !auth.viewingAsCast))
      return { ok: false, message: '画面を切り替えられませんでした' }
    try {
      if (toCast) await ensureOperatorCastProfile(auth.uid)
    } catch {
      return {
        ok: false,
        message: '画面を切り替えられませんでした。もう一度お試しください。',
      }
    }
    // 権限で読む範囲が変わるので、前の画面のデータは残さない
    savedCastRef.current = null
    setState((s) => ({
      ...s,
      authUser: {
        ...auth,
        role: toCast ? 'cast' : 'admin',
        viewingAsCast: toCast,
      },
      role: toCast ? 'cast' : 'admin',
      castTab: 'home',
      clientPresentationMode: false,
      settingsModalOpen: false,
      currentCastId: toCast ? auth.uid : '',
      activeChatCastId: toCast ? auth.uid : null,
      casts: [],
      reports: [],
      applications: [],
      timecards: [],
      chatMessages: [],
    }))
    window.scrollTo(0, 0)
    return { ok: true, message: '' }
  }, [live, state.authUser])

  const signOut = useCallback(async () => {
    await firebaseSignOut()
    if (!live) {
      setState((s) => ({ ...s, role: 'login', authUser: null }))
    }
  }, [live])

  const applyToJob = useCallback(
    async (jobId: string, note: string) => {
      const castId = state.currentCastId
      if (!castId) return { ok: false, message: 'キャスト未選択です' }
      if (state.applications.some((a) => a.jobId === jobId && a.castId === castId)) {
        return { ok: false, message: 'すでに応募済みです' }
      }
      try {
        if (live) {
          await createApplication({ jobId, castId, note })
        } else {
          const app: JobApplication = {
            id: uid('app'),
            jobId,
            castId,
            note,
            status: 'applied',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }
          setState((s) => ({ ...s, applications: [app, ...s.applications] }))
        }
        return { ok: true, message: '応募しました' }
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : '応募に失敗しました',
        }
      }
    },
    [live, state.applications, state.currentCastId],
  )

  const upsertJob = useCallback(
    async (
      job: Omit<JobPosting, 'createdAt' | 'updatedAt'> & { id?: string },
    ) => {
      try {
        if (live) {
          await saveJob(job)
        } else {
          const now = new Date().toISOString()
          setState((s) => {
            if (job.id) {
              return {
                ...s,
                jobs: s.jobs.map((j) =>
                  j.id === job.id ? { ...j, ...job, updatedAt: now } : j,
                ),
              }
            }
            const created: JobPosting = {
              ...(job as Omit<JobPosting, 'id' | 'createdAt' | 'updatedAt'>),
              id: uid('job'),
              createdAt: now,
              updatedAt: now,
            }
            return { ...s, jobs: [...s.jobs, created] }
          })
        }
        return { ok: true, message: '案件を保存しました' }
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : '案件保存に失敗しました',
        }
      }
    },
    [live],
  )

  const seedSampleJobs = useCallback(async () => {
    try {
      if (live) {
        const n = await seedJobsIfEmpty()
        return {
          ok: true,
          message: n ? `${n}件のサンプル案件を投入しました` : '案件は既に存在します',
        }
      }
      setState((s) =>
        s.jobs.length
          ? s
          : {
              ...s,
              jobs: loadState().jobs,
            },
      )
      return { ok: true, message: 'デモ案件を表示しています' }
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'シードに失敗しました',
      }
    }
  }, [live])

  const setApplicationStatus = useCallback(
    async (id: string, status: JobApplication['status']) => {
      try {
        if (live) await updateApplicationStatus(id, status)
        else {
          setState((s) => ({
            ...s,
            applications: s.applications.map((a) =>
              a.id === id
                ? { ...a, status, updatedAt: new Date().toISOString() }
                : a,
            ),
          }))
        }
        return { ok: true, message: '応募ステータスを更新しました' }
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : '更新に失敗しました',
        }
      }
    },
    [live],
  )

  const setActiveChatCastId = useCallback((castId: string | null) => {
    setState((s) => ({ ...s, activeChatCastId: castId }))
  }, [])

  const sendChat = useCallback(
    async (body: string) => {
      const text = body.trim()
      if (!text) return { ok: false, message: 'メッセージを入力してください' }
      const auth = state.authUser
      const castUid =
        live && auth
          ? auth.role === 'cast'
            ? auth.uid
            : state.activeChatCastId
          : state.activeChatCastId ?? state.currentCastId
      if (!castUid) return { ok: false, message: 'チャット相手が未選択です' }
      const senderRole = state.role === 'admin' ? 'admin' : 'cast'
      const senderId = live && auth ? auth.uid : state.currentCastId
      const senderName =
        senderRole === 'admin'
          ? auth?.displayName || state.demoAdminEmail || '運営'
          : currentCast.avatarName
      const message: Omit<ChatMessage, 'id'> = {
        senderId,
        senderRole,
        senderName,
        body: text,
        createdAt: new Date().toISOString(),
      }
      try {
        if (live) {
          await sendChatMessage(castUid, message)
        } else {
          setState((s) => ({
            ...s,
            chatMessages: [...s.chatMessages, { ...message, id: uid('msg') }],
          }))
        }
        return { ok: true, message: '送信しました' }
      } catch (err) {
        return {
          ok: false,
          message: err instanceof Error ? err.message : '送信に失敗しました',
        }
      }
    },
    [
      live,
      state.authUser,
      state.activeChatCastId,
      state.currentCastId,
      state.role,
      state.demoAdminEmail,
      currentCast.avatarName,
    ],
  )

  const value: AppStoreValue = {
    state,
    currentCast,
    isLive: live,
    setRole,
    tryEnterAdmin,
    setCastTab,
    setAdminTab,
    setCurrentCastId,
    setDemoAdminEmail,
    setClientPresentationMode,
    setSettingsModalOpen,
    equipSaved,
    applyDemoLoadout,
    enableFullTryOnMode,
    purchasePart,
    claimLoginBonus,
    claimGameBonus,
    punch,
    patchTimeCard,
    saveTimeCard,
    deleteTimeCard,
    setTimecardMonth,
    saveVenue,
    deleteVenue,
    cheerCast,
    updatePublicProfile,
    runGacha,
    clearGacha,
    submitReport,
    withdrawReport,
    approveReport,
    rejectReport,
    setCastStatus,
    createPost,
    addComment,
    toggleReaction,
    setStaffType,
    updateSettings,
    setAdminUsers,
    updateProfile,
    resetDemo,
    signInEmail,
    signUpEmail,
    signInGoogle,
    signOut,
    switchView,
    applyToJob,
    upsertJob,
    seedSampleJobs,
    setApplicationStatus,
    setActiveChatCastId,
    sendChat,
  }

  return (
    <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
  )
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext)
  if (!ctx) throw new Error('useAppStore must be used within AppStoreProvider')
  return ctx
}
