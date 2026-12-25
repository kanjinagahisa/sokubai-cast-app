import type {
  ActivityArea,
  AppSettings,
  CastProfile,
  CategoryScores,
  DailyWageRank,
  FraudAlert,
  HourlyStep,
  OverallRank,
  PerformanceReport,
  ProductivityMetrics,
  ProductivityPointWeights,
  RankThresholds,
  StaffType,
} from '../types'

export const RANK_ORDER: OverallRank[] = ['S', 'A', 'B', 'C', 'D', 'E']

export const DAILY_WAGE_RANK_ORDER: DailyWageRank[] = ['S', 'A', 'B', 'C']

export const CATEGORIES = [
  '食品・飲料',
  '健康グッズ',
  '美容・コスメ',
  '家電・ガジェット',
  'サービス案内',
] as const

export const AREAS = ['福岡', '北九州', '関西', '関東', '九州その他'] as const

/** 働ける日。casts.availability には「土曜・日曜」のようにつないで保存する */
export const WORK_DAYS = ['平日', '土曜', '日曜', '祝日'] as const

export function splitWorkDays(availability: string): string[] {
  const picked = availability.split('・')
  return WORK_DAYS.filter((day) => picked.includes(day))
}

/** 選んだ順ではなく、いつも同じ順で保存する */
export function joinWorkDays(days: string[]): string {
  return WORK_DAYS.filter((day) => days.includes(day)).join('・')
}

export function sortAreas(areas: string[]): ActivityArea[] {
  return AREAS.filter((area) => areas.includes(area))
}

/** 登録したての人や、入れる欄がなかったころに登録した人は空 */
export const NOT_ENTERED = '未入力'

export function areasLabel(areas: string[]): string {
  return areas.join('・') || NOT_ENTERED
}

/** 得意度は0から始まり、レポートが承認されると増える */
export function hasScores(scores: CategoryScores): boolean {
  return CATEGORIES.some((cat) => scores[cat] > 0)
}

/** 承認したレポート1件で増える得意度。10ptで1、少なくても1 */
export function scoreGainFromPoints(points: number): number {
  return points > 0 ? Math.max(1, Math.round(points / 10)) : 0
}

export const EMPTY_METRICS: ProductivityMetrics = {
  salesUpTo3000: 0,
  sales3001to10000: 0,
  sales10001to30000: 0,
  salesOver30001: 0,
  dedicatedQrTransitions: 0,
  officialLineValidRegs: 0,
}

export const DEFAULT_PRODUCTIVITY_WEIGHTS: ProductivityPointWeights = {
  salesUpTo3000: 1,
  sales3001to10000: 2,
  sales10001to30000: 4,
  salesOver30001: 8,
  dedicatedQrTransitions: 0.2,
  officialLineValidRegs: 0.5,
}

export const PRODUCTIVITY_METRIC_LABELS: Record<
  keyof ProductivityMetrics,
  string
> = {
  salesUpTo3000: '商品販売（〜3,000円）',
  sales3001to10000: '商品販売（3,001〜10,000円）',
  sales10001to30000: '商品販売（10,001〜30,000円）',
  salesOver30001: '商品販売（30,001円〜）',
  dedicatedQrTransitions: '専用QR遷移',
  officialLineValidRegs: '公式LINE有効登録',
}

/** 総合ランク等の未確定項目向けラベル */
export const PROVISIONAL_LABEL = '仮値（要すり合わせ）'

export const DEFAULT_SETTINGS: AppSettings = {
  // 総合ランクは設計書どおり未確定のたたき台
  rankThresholds: { S: 5000, A: 2500, B: 1000, C: 400, D: 100 },
  // 新人（E）も通常案件に入れる
  minRankForNormalAssignment: 'E',
  nominationFeeYen: 15000,
  // 日当額・しきい値は確定ベース
  dailyWageLadder: { C: 15000, B: 20000, A: 25000, S: 30000 },
  dailyWagePointThresholds: { S: 80, A: 50, B: 25 },
  // 1,500円スタートは確定。2段目からの金額と、上がる条件は仮
  hourlySteps: [
    { yen: 1500, minPoints: 0 },
    { yen: 1700, minPoints: 300 },
    { yen: 2000, minPoints: 1000 },
    { yen: 2500, minPoints: 2500 },
  ],
  productivityWeights: { ...DEFAULT_PRODUCTIVITY_WEIGHTS },
  utageInviteLink: 'https://utage.example.com/sokubai-cast/invite',
  utageInviteCode: 'SOKUBAI-CAST-2026',
  // デモ用。本番の運営は Firestore の admins に登録する（公開リポジトリに本物のアドレスは書かない）
  adminUsers: [
    {
      id: 'admin-nagatomi',
      email: 'owner@example.com',
      displayName: '永冨 寛治',
      role: 'owner',
      active: true,
    },
    {
      id: 'admin-yuta',
      email: 'yuta@example.com',
      displayName: 'ゆうた（共同代表）',
      role: 'admin',
      active: true,
    },
    {
      id: 'admin-furukawa',
      email: 'admin@example.com',
      displayName: '古河',
      role: 'admin',
      active: true,
    },
  ],
}

export function roundPoints(value: number): number {
  return Math.round(value * 10) / 10
}

export function formatPoints(value: number): string {
  const rounded = roundPoints(value)
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

export function sumMetricCounts(metrics: ProductivityMetrics): number {
  return (
    metrics.salesUpTo3000 +
    metrics.sales3001to10000 +
    metrics.sales10001to30000 +
    metrics.salesOver30001 +
    metrics.dedicatedQrTransitions +
    metrics.officialLineValidRegs
  )
}

export function calculateDailyProductivityPoints(
  metrics: ProductivityMetrics,
  weights: ProductivityPointWeights = DEFAULT_PRODUCTIVITY_WEIGHTS,
  venueCoefficient = 1,
): number {
  const raw =
    metrics.salesUpTo3000 * weights.salesUpTo3000 +
    metrics.sales3001to10000 * weights.sales3001to10000 +
    metrics.sales10001to30000 * weights.sales10001to30000 +
    metrics.salesOver30001 * weights.salesOver30001 +
    metrics.dedicatedQrTransitions * weights.dedicatedQrTransitions +
    metrics.officialLineValidRegs * weights.officialLineValidRegs
  return roundPoints(raw * venueCoefficient)
}

/** 件数が多すぎるレポートに付ける確認の印 */
export function findFraudAlerts(
  metrics: ProductivityMetrics,
  dailyPoints: number,
): FraudAlert[] {
  if (metrics.dedicatedQrTransitions < 80 && dailyPoints < 100) return []
  return [
    {
      type: '会場平均比で異常値',
      message: '入力件数が会場平均を大きく上回っています（要確認）',
      severity: 'medium',
    },
  ]
}

export function dailyPointsToWageRank(
  dailyPoints: number,
  thresholds: AppSettings['dailyWagePointThresholds'] = DEFAULT_SETTINGS.dailyWagePointThresholds,
): DailyWageRank {
  if (dailyPoints >= thresholds.S) return 'S'
  if (dailyPoints >= thresholds.A) return 'A'
  if (dailyPoints >= thresholds.B) return 'B'
  return 'C'
}

export function wageRankThresholdLabel(
  rank: DailyWageRank,
  thresholds: AppSettings['dailyWagePointThresholds'],
): string {
  switch (rank) {
    case 'S':
      return `${thresholds.S}pt以上`
    case 'A':
      return `${thresholds.A}〜${thresholds.S - 1}pt`
    case 'B':
      return `${thresholds.B}〜${thresholds.A - 1}pt`
    case 'C':
      return `${thresholds.B}pt未満`
  }
}

export const STAFF_TYPE_LABELS: Record<StaffType, string> = {
  alliance: 'アライアンス',
  direct: '自社雇用',
}

/** 時給に使う実績。運営が承認したレポートの分だけを足す
 *  （cast.points は、毎日もらえる出勤ボーナスで増え、ショップで使うと減るので使わない） */
export function approvedPoints(
  reports: PerformanceReport[],
  castId: string,
): number {
  return roundPoints(
    reports
      .filter((r) => r.castId === castId && r.status === 'approved')
      .reduce((sum, r) => sum + r.pointsAwarded, 0),
  )
}

/** 今の時給が何段目か（0から） */
export function hourlyStepIndex(points: number, steps: HourlyStep[]): number {
  return Math.max(
    0,
    steps.findLastIndex((step) => points >= step.minPoints),
  )
}

export function pointsToRank(
  points: number,
  thresholds: RankThresholds = DEFAULT_SETTINGS.rankThresholds,
): OverallRank {
  if (points >= thresholds.S) return 'S'
  if (points >= thresholds.A) return 'A'
  if (points >= thresholds.B) return 'B'
  if (points >= thresholds.C) return 'C'
  if (points >= thresholds.D) return 'D'
  return 'E'
}

export function rankIndex(rank: OverallRank): number {
  return RANK_ORDER.indexOf(rank)
}

export function isRestrictedForNormalAssignment(
  cast: CastProfile,
  settings: AppSettings,
): boolean {
  const castRank = pointsToRank(cast.points, settings.rankThresholds)
  return rankIndex(castRank) > rankIndex(settings.minRankForNormalAssignment)
}

export function isAdminEmailAllowed(
  email: string,
  settings: AppSettings,
): boolean {
  const normalized = email.trim().toLowerCase()
  return settings.adminUsers.some(
    (u) => u.active && u.email.toLowerCase() === normalized,
  )
}

export function rankBadgeClass(rank: OverallRank | DailyWageRank): string {
  switch (rank) {
    case 'S':
      return 'rank-s'
    case 'A':
      return 'rank-a'
    case 'B':
      return 'rank-b'
    case 'C':
      return 'rank-c'
    case 'D':
      return 'rank-d'
    case 'E':
      return 'rank-e'
  }
}

export type StageTier = 'starter' | 'rising' | 'premium' | 'elite'

export function stageTierFromRank(rank: OverallRank): StageTier {
  if (rank === 'S') return 'elite'
  if (rank === 'A') return 'premium'
  if (rank === 'B') return 'rising'
  return 'starter'
}

export function stageLabel(tier: StageTier): string {
  switch (tier) {
    case 'elite':
      return 'S ELITE'
    case 'premium':
      return 'A PREMIUM'
    case 'rising':
      return 'B RISING'
    case 'starter':
      return 'STARTER'
  }
}

export function stageClass(tier: StageTier): string {
  switch (tier) {
    case 'elite':
      return 'stage-elite'
    case 'premium':
      return 'stage-premium'
    case 'rising':
      return 'stage-rising'
    case 'starter':
      return 'stage-starter'
  }
}

/** 総合ランクの次目標（仮値の閾値マスタを使用） */
export function getNextOverallRankProgress(
  points: number,
  thresholds: RankThresholds = DEFAULT_SETTINGS.rankThresholds,
): {
  current: OverallRank
  next: OverallRank | null
  currentThreshold: number
  nextThreshold: number | null
  remaining: number | null
  ratio: number
} {
  const current = pointsToRank(points, thresholds)
  const ladder: { rank: OverallRank; min: number }[] = [
    { rank: 'E', min: 0 },
    { rank: 'D', min: thresholds.D },
    { rank: 'C', min: thresholds.C },
    { rank: 'B', min: thresholds.B },
    { rank: 'A', min: thresholds.A },
    { rank: 'S', min: thresholds.S },
  ]
  const idx = ladder.findIndex((x) => x.rank === current)
  const nextItem = idx >= 0 && idx < ladder.length - 1 ? ladder[idx + 1] : null
  if (!nextItem) {
    return {
      current,
      next: null,
      currentThreshold: ladder[idx]?.min ?? 0,
      nextThreshold: null,
      remaining: null,
      ratio: 1,
    }
  }
  const currentThreshold = ladder[idx].min
  const span = Math.max(1, nextItem.min - currentThreshold)
  const progressed = Math.max(0, points - currentThreshold)
  return {
    current,
    next: nextItem.rank,
    currentThreshold,
    nextThreshold: nextItem.min,
    remaining: Math.max(0, roundPoints(nextItem.min - points)),
    ratio: Math.min(1, progressed / span),
  }
}

/** 出展料（確定）— 指名料とは別 */
export const EXHIBITOR_FEE = {
  perDayYen: 55000,
  twoDaysYen: 110000,
} as const

