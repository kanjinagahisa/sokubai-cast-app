import type { AppState, CastProfile, PerformanceReport, ProductivityMetrics } from '../types'
import type { EquippedLoadout } from '../types/avatar'
import { createSeedState } from '../data/seed'
import { defaultLoadout, initialMobageIds } from '../data/mobageCatalog'
import { jstDate } from './timecards'
import { currentArea, sortAreas } from './areas'
import { DEFAULT_SETTINGS, EMPTY_METRICS, sumMetricCounts } from './ranks'

const STORAGE_KEY = 'sokubai-cast-demo-v5'

function normalizeMetrics(
  raw: Partial<ProductivityMetrics> | undefined,
  achievedCount?: number,
): ProductivityMetrics {
  if (!raw) {
    return {
      ...EMPTY_METRICS,
      salesUpTo3000: achievedCount ?? 0,
    }
  }
  return {
    salesUpTo3000: Number(raw.salesUpTo3000) || 0,
    sales3001to10000: Number(raw.sales3001to10000) || 0,
    sales10001to30000: Number(raw.sales10001to30000) || 0,
    salesOver30001: Number(raw.salesOver30001) || 0,
    dedicatedQrTransitions: Number(raw.dedicatedQrTransitions) || 0,
    officialLineValidRegs: Number(raw.officialLineValidRegs) || 0,
  }
}

function normalizeReport(raw: PerformanceReport): PerformanceReport {
  const metrics = normalizeMetrics(raw.metrics, raw.achievedCount)
  return {
    ...raw,
    metrics,
    achievedCount: raw.achievedCount ?? sumMetricCounts(metrics),
    estimatedDailyPoints: Number(raw.estimatedDailyPoints) || 0,
    pointsAwarded: Number(raw.pointsAwarded) || 0,
    dailyWageRank: raw.dailyWageRank ?? null,
  }
}

function isV4Loadout(raw: unknown): raw is Partial<EquippedLoadout> {
  if (!raw || typeof raw !== 'object') return false
  return 'character' in raw || 'background' in raw || 'mood' in raw
}

function normalizeEquipped(raw: unknown): EquippedLoadout {
  const base = defaultLoadout()
  if (!isV4Loadout(raw)) return base
  return {
    character: raw.character ?? base.character,
    head: raw.head ?? base.head,
    face: raw.face ?? base.face,
    background: raw.background ?? base.background,
    frame: raw.frame ?? base.frame,
    wings: raw.wings ?? base.wings,
    pet: raw.pet ?? base.pet,
    effect: raw.effect ?? base.effect,
    mood: raw.mood ?? base.mood,
  }
}

function normalizeCast(raw: Partial<CastProfile>, fallback: CastProfile): CastProfile {
  const unlocked =
    Array.isArray(raw.unlockedPartIds) &&
    raw.unlockedPartIds.length > 0 &&
    isV4Loadout(raw.equipped)
      ? raw.unlockedPartIds
      : initialMobageIds()
  return {
    ...fallback,
    ...raw,
    points: Number(raw.points) || 0,
    coins: Number(raw.coins) || 100,
    unlockedPartIds: unlocked,
    equipped: normalizeEquipped(raw.equipped),
    speechBubble: raw.speechBubble ?? fallback.speechBubble,
    loginDayIndex: Number(raw.loginDayIndex) || 0,
    loginStreak: Number(raw.loginStreak) || 0,
    lastLoginClaimDate: raw.lastLoginClaimDate ?? null,
    attendanceCount: Number(raw.attendanceCount) || 0,
    attendanceStreak: Number(raw.attendanceStreak) || 0,
    lastAttendanceDate: raw.lastAttendanceDate ?? null,
    areas: sortAreas(raw.areas ?? fallback.areas),
    cheeredBy: Array.isArray(raw.cheeredBy) ? raw.cheeredBy : [],
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      // v4以前のデモデータは使わない（キャラ20人とアイテムの追加で中身が変わったため）
      return createSeedState()
    }
    const parsed = JSON.parse(raw) as Partial<AppState>
    const seed = createSeedState()
    const casts =
      parsed.casts?.map((c, i) =>
        normalizeCast(c as Partial<CastProfile>, seed.casts[i] ?? seed.casts[0]),
      ) ?? seed.casts

    const castTab =
      parsed.castTab === 'dressup' ||
      parsed.castTab === 'shop' ||
      parsed.castTab === 'home' ||
      parsed.castTab === 'attendance' ||
      parsed.castTab === 'mypage' ||
      parsed.castTab === 'ranking' ||
      parsed.castTab === 'reports' ||
      parsed.castTab === 'community'
        ? parsed.castTab
        : seed.castTab

    return {
      ...seed,
      ...parsed,
      casts,
      castTab,
      settings: {
        ...DEFAULT_SETTINGS,
        ...parsed.settings,
        rankThresholds: {
          ...DEFAULT_SETTINGS.rankThresholds,
          ...parsed.settings?.rankThresholds,
        },
        dailyWageLadder: {
          ...DEFAULT_SETTINGS.dailyWageLadder,
          ...parsed.settings?.dailyWageLadder,
        },
        dailyWagePointThresholds: {
          ...DEFAULT_SETTINGS.dailyWagePointThresholds,
          ...parsed.settings?.dailyWagePointThresholds,
        },
        productivityWeights: {
          ...DEFAULT_SETTINGS.productivityWeights,
          ...parsed.settings?.productivityWeights,
        },
        adminUsers: parsed.settings?.adminUsers?.length
          ? parsed.settings.adminUsers
          : DEFAULT_SETTINGS.adminUsers,
      },
      // rep-1 は以前の見本に入っていた仮のレポート。保存済みのデータからも外す
      reports: (parsed.reports ?? seed.reports)
        .filter((r) => r.id !== 'rep-1')
        .map(normalizeReport),
      jobs: (parsed.jobs?.length ? parsed.jobs : seed.jobs).map((job) => ({
        ...job,
        area: currentArea(job.area),
      })),
      applications: parsed.applications?.length
        ? parsed.applications
        : seed.applications,
      notifications: parsed.notifications?.length
        ? parsed.notifications
        : seed.notifications,
      chatMessages: parsed.chatMessages?.length
        ? parsed.chatMessages
        : seed.chatMessages,
      activeChatCastId: parsed.activeChatCastId ?? seed.activeChatCastId,
      demoAdminEmail: parsed.demoAdminEmail ?? seed.demoAdminEmail,
      timecardMonth: jstDate(Date.now()).slice(0, 7),
      lastGacha: null,
      settingsModalOpen: Boolean(parsed.settingsModalOpen),
      authUser: null,
      authReady: true,
      authError: null,
    }
  } catch {
    return createSeedState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function resetState(): AppState {
  const fresh = createSeedState()
  saveState(fresh)
  return fresh
}
