import type {
  AppState,
  CastProfile,
  CommunityPost,
  PerformanceReport,
  ProductivityMetrics,
} from '../types'
import {
  SAMPLE_APPLICATIONS,
  SAMPLE_CHAT,
  SAMPLE_JOBS,
  SAMPLE_NOTIFICATIONS,
} from './sampleJobs'
import type { EquippedLoadout } from '../types/avatar'
import {
  allItemIds,
  defaultLoadout,
  initialMobageIds,
  MOBAGE_ITEMS,
} from './mobageCatalog'
import {
  DEFAULT_SETTINGS,
  calculateDailyProductivityPoints,
  dailyPointsToWageRank,
  sumMetricCounts,
} from '../lib/ranks'

function withMetrics(
  partial: Omit<
    PerformanceReport,
    | 'metrics'
    | 'achievedCount'
    | 'estimatedDailyPoints'
    | 'dailyWageRank'
    | 'pointsAwarded'
  > & {
    metrics: ProductivityMetrics
    pointsAwarded?: number
    dailyWageRank?: PerformanceReport['dailyWageRank']
  },
): PerformanceReport {
  const estimated = calculateDailyProductivityPoints(partial.metrics)
  const awarded = partial.pointsAwarded ?? 0
  return {
    ...partial,
    achievedCount: sumMetricCounts(partial.metrics),
    estimatedDailyPoints: estimated,
    pointsAwarded: awarded,
    dailyWageRank:
      partial.dailyWageRank ??
      (partial.status === 'approved'
        ? dailyPointsToWageRank(awarded || estimated)
        : null),
  }
}

function unlockBundle(...extraIds: string[]): string[] {
  const ids = new Set(initialMobageIds())
  for (const id of extraIds) {
    if (MOBAGE_ITEMS.some((i) => i.id === id)) ids.add(id)
  }
  return [...ids]
}

function loadout(partial: Partial<EquippedLoadout>): EquippedLoadout {
  return { ...defaultLoadout(), ...partial }
}

const casts: CastProfile[] = [
  {
    id: 'cast-haru',
    avatarName: 'はるぴよ',
    realName: '田中 陽菜',
    email: 'haruna.tanaka@example.com',
    phone: '090-1234-5678',
    points: 5280,
    coins: 3000,
    unlockedPartIds: unlockBundle(
      'cast_f02',
      'cast_f05',
      'cast_m03',
      'head_ribbon',
      'bg_event_stage',
      'extra_pet_cat',
      'fx_petals',
    ),
    equipped: loadout({
      character: 'cast_f01',
      effect: 'fx_petals',
    }),
    speechBubble: '今日も笑顔で声かけがんばる！',
    areas: ['福岡', '北九州'],
    categoryScores: {
      '食品・飲料': 92,
      '健康グッズ': 78,
      '美容・コスメ': 65,
      '家電・ガジェット': 48,
      'サービス案内': 70,
    },
    availability: '土日・平日午後OK',
    nominationEligible: true,
    utageStatus: 'active',
    dailyWageHintRank: 'S',
    loginDayIndex: 3,
    loginStreak: 3,
    lastLoginClaimDate: null,
    attendanceCount: 12,
    attendanceStreak: 2,
    lastAttendanceDate: null,
    cheeredBy: ['cast-momo', 'cast-sora'],
  },
  {
    id: 'cast-momo',
    avatarName: 'ももみかん',
    realName: '佐藤 桃花',
    email: 'momoka.sato@example.com',
    phone: '080-2345-6789',
    points: 920,
    coins: 450,
    unlockedPartIds: unlockBundle(
      'cast_f10',
      'cast_f04',
      'head_flower',
      'bg_gold_vip',
      'extra_wings_angel',
      'fx_sparkles',
    ),
    equipped: loadout({
      character: 'cast_f10',
      head: 'head_flower',
      wings: 'extra_wings_angel',
      effect: 'fx_sparkles',
    }),
    speechBubble: '美容ブース得意だよ♪',
    areas: ['福岡', '関西'],
    categoryScores: {
      '食品・飲料': 70,
      '健康グッズ': 88,
      '美容・コスメ': 84,
      '家電・ガジェット': 40,
      'サービス案内': 62,
    },
    availability: '週末中心',
    nominationEligible: true,
    utageStatus: 'active',
    dailyWageHintRank: 'A',
    loginDayIndex: 1,
    loginStreak: 1,
    lastLoginClaimDate: null,
    attendanceCount: 8,
    attendanceStreak: 1,
    lastAttendanceDate: null,
    cheeredBy: ['cast-haru'],
  },
  {
    id: 'cast-kaito',
    avatarName: 'カイトブルー',
    realName: '鈴木 海斗',
    email: 'kaito.suzuki@example.com',
    phone: '070-3456-7890',
    points: 510,
    coins: 260,
    unlockedPartIds: unlockBundle(
      'cast_m06',
      'cast_m02',
      'face_sunglasses',
      'bg_neon_lounge',
    ),
    equipped: loadout({
      character: 'cast_m06',
      face: 'face_sunglasses',
      background: 'bg_neon_lounge',
    }),
    speechBubble: 'ガジェット説明なら任せて！',
    areas: ['関西', '関東'],
    categoryScores: {
      '食品・飲料': 55,
      '健康グッズ': 48,
      '美容・コスメ': 35,
      '家電・ガジェット': 86,
      'サービス案内': 72,
    },
    availability: '平日夜・土日',
    nominationEligible: false,
    utageStatus: 'active',
    dailyWageHintRank: 'B',
    loginDayIndex: 0,
    loginStreak: 0,
    lastLoginClaimDate: null,
    attendanceCount: 4,
    attendanceStreak: 0,
    lastAttendanceDate: null,
    cheeredBy: [],
  },
  {
    id: 'cast-rin',
    avatarName: 'りんりん星',
    realName: '高橋 凛',
    email: 'rin.takahashi@example.com',
    phone: '090-4567-8901',
    points: 260,
    coins: 180,
    unlockedPartIds: unlockBundle(
      'cast_f03',
      'head_usagi',
    ),
    equipped: loadout({
      character: 'cast_f03',
      head: 'head_usagi',
    }),
    speechBubble: '初単独、緊張する…！',
    areas: ['福岡'],
    categoryScores: {
      '食品・飲料': 74,
      '健康グッズ': 42,
      '美容・コスメ': 58,
      '家電・ガジェット': 30,
      'サービス案内': 45,
    },
    availability: '土曜のみ',
    nominationEligible: false,
    utageStatus: 'onboarding',
    dailyWageHintRank: 'C',
    loginDayIndex: 0,
    loginStreak: 0,
    lastLoginClaimDate: null,
    attendanceCount: 2,
    attendanceStreak: 0,
    lastAttendanceDate: null,
    cheeredBy: [],
  },
  {
    id: 'cast-yuzu',
    avatarName: 'ゆずしお',
    realName: '伊藤 柚希',
    email: 'yuzuki.ito@example.com',
    phone: '080-5678-9012',
    points: 95,
    coins: 100,
    unlockedPartIds: unlockBundle(
      'cast_f04',
    ),
    equipped: loadout({
      character: 'cast_f04',
    }),
    speechBubble: 'はじめてのガチャが楽しみ！',
    areas: ['北九州', '九州その他'],
    categoryScores: {
      '食品・飲料': 40,
      '健康グッズ': 52,
      '美容・コスメ': 38,
      '家電・ガジェット': 28,
      'サービス案内': 44,
    },
    availability: '要相談',
    nominationEligible: false,
    utageStatus: 'registered',
    dailyWageHintRank: 'C',
    loginDayIndex: 0,
    loginStreak: 0,
    lastLoginClaimDate: null,
    attendanceCount: 0,
    attendanceStreak: 0,
    lastAttendanceDate: null,
    cheeredBy: [],
  },
  {
    id: 'cast-nao',
    avatarName: 'なおまる',
    realName: '渡辺 直人',
    email: 'naoto.watanabe@example.com',
    phone: '070-6789-0123',
    points: 35,
    coins: 100,
    unlockedPartIds: unlockBundle(
      'cast_m02',
      'head_hachimaki',
    ),
    equipped: loadout({
      character: 'cast_m02',
      head: 'head_hachimaki',
    }),
    speechBubble: 'オンボーディング中です',
    areas: ['関東'],
    categoryScores: {
      '食品・飲料': 22,
      '健康グッズ': 18,
      '美容・コスメ': 15,
      '家電・ガジェット': 30,
      'サービス案内': 25,
    },
    availability: 'オンボーディング中',
    nominationEligible: false,
    utageStatus: 'onboarding',
    dailyWageHintRank: 'C',
    loginDayIndex: 0,
    loginStreak: 0,
    lastLoginClaimDate: null,
    attendanceCount: 0,
    attendanceStreak: 0,
    lastAttendanceDate: null,
    cheeredBy: [],
  },
  {
    id: 'cast-sora',
    avatarName: 'そらまめ',
    realName: '中村 空',
    email: 'sora.nakamura@example.com',
    phone: '090-7890-1234',
    points: 760,
    coins: 390,
    unlockedPartIds: unlockBundle(
      'cast_m09',
      'cast_m04',
      'bg_starry_palace',
      'extra_pet_cat',
      'fx_stars',
    ),
    equipped: loadout({
      character: 'cast_m09',
      background: 'bg_starry_palace',
      pet: 'extra_pet_cat',
      effect: 'fx_stars',
    }),
    speechBubble: 'サービス案内の導線づくり好き',
    areas: ['福岡', '関東'],
    categoryScores: {
      '食品・飲料': 66,
      '健康グッズ': 60,
      '美容・コスメ': 72,
      '家電・ガジェット': 58,
      'サービス案内': 80,
    },
    availability: '週3〜4日',
    nominationEligible: true,
    utageStatus: 'active',
    dailyWageHintRank: 'A',
    loginDayIndex: 5,
    loginStreak: 5,
    lastLoginClaimDate: null,
    attendanceCount: 9,
    attendanceStreak: 3,
    lastAttendanceDate: null,
    cheeredBy: ['cast-haru', 'cast-aoi'],
  },
  {
    id: 'cast-aoi',
    avatarName: 'あおいネオン',
    realName: '小林 葵',
    email: 'aoi.kobayashi@example.com',
    phone: '080-8901-2345',
    points: 430,
    coins: 210,
    unlockedPartIds: unlockBundle(
      'cast_f08',
      'cast_f07',
      'head_neko',
      'face_round',
      'bg_gothic_ballroom',
    ),
    equipped: loadout({
      character: 'cast_f08',
      head: 'head_neko',
      face: 'face_round',
      background: 'bg_gothic_ballroom',
    }),
    speechBubble: 'コスメ体験トーク研究中',
    areas: ['関西'],
    categoryScores: {
      '食品・飲料': 50,
      '健康グッズ': 68,
      '美容・コスメ': 90,
      '家電・ガジェット': 42,
      'サービス案内': 55,
    },
    availability: '金土日',
    nominationEligible: false,
    utageStatus: 'active',
    dailyWageHintRank: 'B',
    loginDayIndex: 2,
    loginStreak: 2,
    lastLoginClaimDate: null,
    attendanceCount: 5,
    attendanceStreak: 1,
    lastAttendanceDate: null,
    cheeredBy: [],
  },
]

const reports: PerformanceReport[] = [
  withMetrics({
    id: 'rep-2',
    castId: 'cast-momo',
    date: '2026-03-08',
    venue: 'イオンモール香椎浜',
    category: '健康グッズ',
    metrics: {
      salesUpTo3000: 10,
      sales3001to10000: 6,
      sales10001to30000: 2,
      salesOver30001: 0,
      dedicatedQrTransitions: 96,
      officialLineValidRegs: 28,
    },
    notes: 'QR読取が短時間で急増。',
    status: 'pending',
    rejectReason: null,
    fraudAlerts: [
      {
        type: '連続読込疑い',
        message: '同一端末から3分以内に24回の読取パターンを検出',
        severity: 'high',
      },
      {
        type: '会場平均比で異常値',
        message: '同会場・同カテゴリ平均の2.4倍',
        severity: 'medium',
      },
    ],
    submittedAt: '2026-03-08T19:05:00+09:00',
  }),
  withMetrics({
    id: 'rep-3',
    castId: 'cast-kaito',
    date: '2026-03-07',
    venue: 'イオンモール茨木',
    category: '家電・ガジェット',
    metrics: {
      salesUpTo3000: 4,
      sales3001to10000: 3,
      sales10001to30000: 2,
      salesOver30001: 1,
      dedicatedQrTransitions: 20,
      officialLineValidRegs: 8,
    },
    notes: 'キャリアブース併設。',
    status: 'pending',
    rejectReason: null,
    fraudAlerts: [
      {
        type: 'LINEブロック率上昇',
        message: '登録後30分以内のブロック率が会場平均より+18pt',
        severity: 'medium',
      },
    ],
    submittedAt: '2026-03-07T20:12:00+09:00',
  }),
  withMetrics({
    id: 'rep-4',
    castId: 'cast-rin',
    date: '2026-03-06',
    venue: 'ゆめタウン久留米',
    category: '食品・飲料',
    metrics: {
      salesUpTo3000: 12,
      sales3001to10000: 4,
      sales10001to30000: 1,
      salesOver30001: 0,
      dedicatedQrTransitions: 30,
      officialLineValidRegs: 10,
    },
    notes: '初単独。',
    status: 'approved',
    rejectReason: null,
    pointsAwarded: 31,
    dailyWageRank: 'B',
    fraudAlerts: [],
    submittedAt: '2026-03-06T17:50:00+09:00',
  }),
  withMetrics({
    id: 'rep-5',
    castId: 'cast-aoi',
    date: '2026-03-05',
    venue: 'ららぽーと門真',
    category: '美容・コスメ',
    metrics: {
      salesUpTo3000: 3,
      sales3001to10000: 1,
      sales10001to30000: 0,
      salesOver30001: 0,
      dedicatedQrTransitions: 15,
      officialLineValidRegs: 4,
    },
    notes: 'カウント定義の確認が必要。',
    status: 'rejected',
    rejectReason: '獲得数の定義を再確認のうえ再提出してください。',
    fraudAlerts: [
      {
        type: '短時間高件数',
        message: '開始直後の15分で件数の大半が集中',
        severity: 'low',
      },
    ],
    submittedAt: '2026-03-05T16:20:00+09:00',
  }),
  withMetrics({
    id: 'rep-6',
    castId: 'cast-sora',
    date: '2026-03-04',
    venue: 'ゆめタウン飯塚',
    category: 'サービス案内',
    metrics: {
      salesUpTo3000: 8,
      sales3001to10000: 5,
      sales10001to30000: 4,
      salesOver30001: 2,
      dedicatedQrTransitions: 35,
      officialLineValidRegs: 16,
    },
    notes: '通信プラン相談の導線がスムーズ。',
    status: 'approved',
    rejectReason: null,
    pointsAwarded: 54.2,
    dailyWageRank: 'A',
    fraudAlerts: [],
    submittedAt: '2026-03-04T19:30:00+09:00',
  }),
]

const posts: CommunityPost[] = [
  {
    id: 'post-1',
    authorId: 'cast-haru',
    title: '食品の試食で足を止めてもらう声かけ',
    body: '「どれが好みか一緒に選んでいいですか？」が止まりやすいです！',
    createdAt: '2026-03-07T21:10:00+09:00',
    reactions: {
      like: ['cast-momo', 'cast-rin', 'cast-sora', 'cast-aoi'],
      useful: ['cast-momo', 'cast-kaito', 'cast-rin'],
      wow: ['cast-sora'],
    },
    comments: [
      {
        id: 'c-1',
        authorId: 'cast-momo',
        body: '今日試しました！本当に強いです。',
        createdAt: '2026-03-07T21:40:00+09:00',
      },
    ],
  },
  {
    id: 'post-2',
    authorId: 'cast-aoi',
    title: '健康グッズの体験トーク',
    body: 'いきなり機能説明せず、「最近肩こりってあります？」から入ると体験率が上がります。',
    createdAt: '2026-03-06T14:05:00+09:00',
    reactions: {
      like: ['cast-haru', 'cast-momo', 'cast-kaito'],
      useful: ['cast-haru', 'cast-momo'],
      wow: [],
    },
    comments: [],
  },
  {
    id: 'post-3',
    authorId: 'cast-sora',
    title: 'きせかえSSRコーデの集め方メモ',
    body: '実績Ptショップのガチャより、出勤ボーナスのマイルストーンがコスパ良いです！',
    createdAt: '2026-03-05T11:00:00+09:00',
    reactions: {
      like: ['cast-yuzu', 'cast-nao', 'cast-rin'],
      useful: ['cast-yuzu', 'cast-nao'],
      wow: ['cast-nao'],
    },
    comments: [],
  },
]

export function createSeedState(): AppState {
  return {
    casts: structuredClone(casts),
    reports: structuredClone(reports),
    posts: structuredClone(posts),
    jobs: structuredClone(SAMPLE_JOBS),
    applications: structuredClone(SAMPLE_APPLICATIONS),
    notifications: structuredClone(SAMPLE_NOTIFICATIONS),
    chatMessages: structuredClone(SAMPLE_CHAT),
    activeChatCastId: 'cast-haru',
    settings: structuredClone(DEFAULT_SETTINGS),
    currentCastId: 'cast-haru',
    role: 'cast',
    castTab: 'home',
    adminTab: 'directory',
    clientPresentationMode: false,
    demoAdminEmail: 'kanjinagahisa@gmail.com',
    lastGacha: null,
    settingsModalOpen: false,
    authUser: null,
    authReady: true,
    authError: null,
  }
}

/** Demo helper: unlock everything for try-on mode */
export function unlockAllForDemo(cast: CastProfile): CastProfile {
  return { ...cast, unlockedPartIds: allItemIds() }
}
