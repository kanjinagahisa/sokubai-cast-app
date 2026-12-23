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
  CastTab,
  ChatMessage,
  CommunityPost,
  JobApplication,
  JobPosting,
  PerformanceReport,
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
  GACHA_COST_1,
  GACHA_COST_3,
  GACHA_REFUND,
  getLoginRewardForDay,
  rollGachaCharacter,
  todayKey,
} from '../lib/bonuses'
import { isFirebaseConfigured } from '../lib/firebase'
import {
  signInWithEmail,
  signInWithGoogle,
  signOut as firebaseSignOut,
  signUpWithEmail,
  subscribeAuth,
} from '../lib/firebaseAuth'
import {
  createApplication,
  ensureCastProfile,
  listenApplications,
  listenCasts,
  listenChatMessages,
  listenJobs,
  listenNotifications,
  listenPosts,
  listenReports,
  listenSettings,
  patchReport,
  removeReport,
  saveJob,
  savePost,
  saveReport,
  saveSettingsDoc,
  seedJobsIfEmpty,
  sendChatMessage,
  updateApplicationStatus,
  upsertCastProfile,
} from '../lib/firebaseData'
import {
  calculateDailyProductivityPoints,
  dailyPointsToWageRank,
  isAdminEmailAllowed,
  sumMetricCounts,
} from '../lib/ranks'
import { loadState, resetState, saveState } from '../lib/storage'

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
  claimAttendanceBonus: (castId: string) => { ok: boolean; message: string }
  cheerCast: (targetId: string) => { ok: boolean; message: string }
  updateSpeechBubble: (castId: string, text: string) => void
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
  approveReport: (reportId: string) => void
  rejectReport: (reportId: string, reason: string) => void
  createPost: (title: string, body: string) => void
  addComment: (postId: string, body: string) => void
  toggleReaction: (
    postId: string,
    kind: keyof CommunityPost['reactions'],
  ) => void
  updateSettings: (patch: Partial<AppSettings>) => void
  setAdminUsers: (users: AdminUser[]) => void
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
        chatMessages: [],
        activeChatCastId: null,
      }
    }
    return seed
  })
  const live = isFirebaseConfigured
  const syncingCastRef = useRef(false)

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
        try {
          if (profile.role === 'cast') {
            const cast = await ensureCastProfile(
              profile.uid,
              profile.email,
              profile.displayName,
            )
            setState((s) => ({
              ...s,
              authUser: profile,
              authReady: true,
              role: 'cast',
              currentCastId: cast.id,
              casts: s.casts.some((c) => c.id === cast.id)
                ? s.casts
                : [cast, ...s.casts],
              activeChatCastId: cast.id,
              authError: null,
            }))
          } else {
            setState((s) => ({
              ...s,
              authUser: profile,
              authReady: true,
              role: 'admin',
              authError: null,
            }))
            void seedJobsIfEmpty().catch(() => undefined)
          }
        } catch (err) {
          setState((s) => ({
            ...s,
            authReady: true,
            authError:
              err instanceof Error ? err.message : 'プロフィール初期化に失敗',
          }))
        }
      },
      (message) =>
        setState((s) => ({ ...s, authReady: true, authError: message })),
    )
    return unsub
  }, [live])

  // Real-time Firestore listeners
  useEffect(() => {
    if (!live || !state.authUser) return
    const uid = state.authUser.uid
    const isAdmin = state.authUser.role === 'admin'
    const unsubs = [
      listenCasts((casts) => {
        syncingCastRef.current = true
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
        queueMicrotask(() => {
          syncingCastRef.current = false
        })
      }),
      listenJobs((jobs) => setState((s) => ({ ...s, jobs }))),
      listenApplications(
        (applications) => setState((s) => ({ ...s, applications })),
        isAdmin ? undefined : uid,
      ),
      listenReports(
        (reports) => setState((s) => ({ ...s, reports })),
        isAdmin ? undefined : uid,
      ),
      listenPosts((posts) => setState((s) => ({ ...s, posts }))),
      listenSettings((settings) => setState((s) => ({ ...s, settings }))),
      listenNotifications(uid, (notifications) =>
        setState((s) => ({ ...s, notifications })),
      ),
    ]
    return () => unsubs.forEach((u) => u())
  }, [live, state.authUser?.uid, state.authUser?.role])

  // Chat thread listener
  useEffect(() => {
    if (!live || !state.authUser) return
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
  }, [live, state.authUser?.uid, state.authUser?.role, state.activeChatCastId])

  // Push cast profile mutations to Firestore (live)
  useEffect(() => {
    if (!live || !state.authUser || syncingCastRef.current) return
    const cast = state.casts.find((c) => c.id === state.currentCastId)
    if (!cast) return
    if (state.authUser.role === 'cast' && cast.id !== state.authUser.uid) return
    const t = window.setTimeout(() => {
      void upsertCastProfile(cast).catch(() => undefined)
    }, 400)
    return () => window.clearTimeout(t)
  }, [live, state.casts, state.currentCastId, state.authUser])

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

  const cheerCast = useCallback((targetId: string) => {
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
    return result
  }, [applyNow])

  const updateSpeechBubble = useCallback((castId: string, text: string) => {
    setState((s) => ({
      ...s,
      casts: s.casts.map((cast) =>
        cast.id === castId
          ? { ...cast, speechBubble: text.slice(0, 40) }
          : cast,
      ),
    }))
  }, [])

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
      setState((s) => {
        const estimated = calculateDailyProductivityPoints(
          input.metrics,
          s.settings.productivityWeights,
        )
        const totalCount = sumMetricCounts(input.metrics)
        const report: PerformanceReport = {
          id,
          castId,
          date: input.date,
          venue: input.venue,
          category: input.category,
          achievedCount: totalCount,
          metrics: input.metrics,
          estimatedDailyPoints: estimated,
          notes: input.notes,
          photoPaths,
          status: 'pending',
          rejectReason: null,
          pointsAwarded: 0,
          dailyWageRank: null,
          fraudAlerts:
            input.metrics.dedicatedQrTransitions >= 80 || estimated >= 100
              ? [
                  {
                    type: '会場平均比で異常値',
                    message:
                      '入力件数が会場平均を大きく上回っています（要確認）',
                    severity: 'medium',
                  },
                ]
              : [],
          submittedAt: new Date().toISOString(),
        }
        if (live) void saveReport(report).catch(() => undefined)
        return { ...s, reports: [report, ...s.reports] }
      })
      return { ok: true, message: 'レポートを提出しました' }
    },
    [live, state.currentCastId],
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
    (reportId: string) => {
      setState((s) => {
        const report = s.reports.find((r) => r.id === reportId)
        if (!report || report.status !== 'pending') return s
        const points = calculateDailyProductivityPoints(
          report.metrics,
          s.settings.productivityWeights,
        )
        const wageRank = dailyPointsToWageRank(
          points,
          s.settings.dailyWagePointThresholds,
        )
        const patch = {
          status: 'approved' as const,
          pointsAwarded: points,
          estimatedDailyPoints: points,
          dailyWageRank: wageRank,
        }
        if (live) void patchReport(reportId, patch).catch(() => undefined)
        return {
          ...s,
          reports: s.reports.map((r) =>
            r.id === reportId ? { ...r, ...patch } : r,
          ),
          casts: s.casts.map((cast) => {
            if (cast.id !== report.castId) return cast
            const scores = { ...cast.categoryScores }
            scores[report.category] = Math.min(
              100,
              scores[report.category] +
                Math.round(sumMetricCounts(report.metrics) / 20),
            )
            return {
              ...cast,
              points: Math.round((cast.points + points) * 10) / 10,
              categoryScores: scores,
              dailyWageHintRank: wageRank,
            }
          }),
        }
      })
    },
    [live],
  )

  const rejectReport = useCallback(
    (reportId: string, reason: string) => {
      const patch = {
        status: 'rejected' as const,
        rejectReason: reason || '内容を確認のうえ再提出してください。',
      }
      if (live) void patchReport(reportId, patch).catch(() => undefined)
      setState((s) => ({
        ...s,
        reports: s.reports.map((r) =>
          r.id === reportId ? { ...r, ...patch } : r,
        ),
      }))
    },
    [live],
  )

  const createPost = useCallback(
    (title: string, body: string) => {
      setState((s) => {
        const post: CommunityPost = {
          id: uid('post'),
          authorId: s.currentCastId,
          title,
          body,
          createdAt: new Date().toISOString(),
          reactions: { like: [], useful: [], wow: [] },
          comments: [],
        }
        if (live) void savePost(post).catch(() => undefined)
        return { ...s, posts: [post, ...s.posts] }
      })
    },
    [live],
  )

  const addComment = useCallback((postId: string, body: string) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((post) => {
        if (post.id !== postId) return post
        return {
          ...post,
          comments: [
            ...post.comments,
            {
              id: uid('c'),
              authorId: s.currentCastId,
              body,
              createdAt: new Date().toISOString(),
            },
          ],
        }
      }),
    }))
  }, [])

  const toggleReaction = useCallback(
    (postId: string, kind: keyof CommunityPost['reactions']) => {
      setState((s) => ({
        ...s,
        posts: s.posts.map((post) => {
          if (post.id !== postId) return post
          const list = post.reactions[kind]
          const has = list.includes(s.currentCastId)
          return {
            ...post,
            reactions: {
              ...post.reactions,
              [kind]: has
                ? list.filter((id) => id !== s.currentCastId)
                : [...list, s.currentCastId],
            },
          }
        }),
      }))
    },
    [],
  )

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      setState((s) => {
        const settings = { ...s.settings, ...patch }
        if (live) void saveSettingsDoc(settings).catch(() => undefined)
        return { ...s, settings }
      })
    },
    [live],
  )

  const setAdminUsers = useCallback(
    (users: AdminUser[]) => {
      setState((s) => {
        const settings = { ...s.settings, adminUsers: users }
        if (live) void saveSettingsDoc(settings).catch(() => undefined)
        return { ...s, settings }
      })
    },
    [live],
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
        message: err instanceof Error ? err.message : 'ログインに失敗しました',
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
          message:
            err instanceof Error ? err.message : '新規登録に失敗しました',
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
        message:
          err instanceof Error ? err.message : 'Googleログインに失敗しました',
      }
    }
  }, [])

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
    claimAttendanceBonus,
    cheerCast,
    updateSpeechBubble,
    runGacha,
    clearGacha,
    submitReport,
    withdrawReport,
    approveReport,
    rejectReport,
    createPost,
    addComment,
    toggleReaction,
    updateSettings,
    setAdminUsers,
    resetDemo,
    signInEmail,
    signUpEmail,
    signInGoogle,
    signOut,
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
