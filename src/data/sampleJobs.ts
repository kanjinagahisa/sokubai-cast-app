import type { JobApplication, JobPosting, ChatMessage, AppNotification } from '../types'

/** Seed jobs used in demo mode and when admin first seeds an empty Firestore jobs collection */
export const SAMPLE_JOBS: JobPosting[] = [
  {
    id: 'job-tenjin-food',
    title: '天神地下街 食品サンプリング',
    venue: '天神地下街 中央広場',
    area: '福岡県福岡市',
    category: '食品・飲料',
    date: '2026-04-12',
    startTime: '11:00',
    endTime: '17:00',
    headcount: 4,
    wageHint: '日当 B〜A 目安',
    description:
      '新商品の試食配布とアンケート回収。笑顔の声かけが得意なキャスト歓迎。',
    status: 'open',
    createdAt: '2026-03-01T10:00:00+09:00',
    updatedAt: '2026-03-01T10:00:00+09:00',
  },
  {
    id: 'job-kokura-health',
    title: '小倉駅前 健康グッズ体験会',
    venue: '小倉駅前アミュプラザ',
    area: '福岡県北九州市',
    category: '健康グッズ',
    date: '2026-04-18',
    startTime: '10:00',
    endTime: '16:00',
    headcount: 3,
    wageHint: '日当 A 目安',
    description: 'マッサージガン体験ブースの接客・QR誘導。',
    status: 'open',
    createdAt: '2026-03-02T10:00:00+09:00',
    updatedAt: '2026-03-02T10:00:00+09:00',
  },
  {
    id: 'job-hakata-beauty',
    title: '博多マルイ コスメポップアップ',
    venue: '博多マルイ 1F',
    area: '福岡県福岡市',
    category: '美容・コスメ',
    date: '2026-04-25',
    startTime: '12:00',
    endTime: '19:00',
    headcount: 2,
    wageHint: '日当 S〜A 目安',
    description: '限定コスメの配布・LINE登録誘導。指名料対象案件。',
    status: 'open',
    createdAt: '2026-03-03T10:00:00+09:00',
    updatedAt: '2026-03-03T10:00:00+09:00',
  },
]

export const SAMPLE_APPLICATIONS: JobApplication[] = [
  {
    id: 'app-1',
    jobId: 'job-tenjin-food',
    castId: 'cast-haru',
    status: 'accepted',
    note: '食品案件得意です！',
    createdAt: '2026-03-05T12:00:00+09:00',
    updatedAt: '2026-03-06T09:00:00+09:00',
  },
  {
    id: 'app-2',
    jobId: 'job-kokura-health',
    castId: 'cast-momo',
    status: 'applied',
    note: '北九州エリア希望',
    createdAt: '2026-03-07T15:00:00+09:00',
    updatedAt: '2026-03-07T15:00:00+09:00',
  },
]

export const SAMPLE_CHAT: ChatMessage[] = [
  {
    id: 'msg-1',
    senderId: 'admin-nagatomi',
    senderRole: 'admin',
    senderName: '運営（寛治）',
    body: 'はるぴよさん、来週の天神案件の件でご連絡です。出勤可能でしょうか？',
    createdAt: '2026-03-08T10:00:00+09:00',
  },
  {
    id: 'msg-2',
    senderId: 'cast-haru',
    senderRole: 'cast',
    senderName: 'はるぴよ',
    body: 'はい！11時入りで大丈夫です。よろしくお願いします！',
    createdAt: '2026-03-08T10:12:00+09:00',
  },
]

export const SAMPLE_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    userId: 'cast-haru',
    title: 'シフト確定',
    body: '天神地下街 食品サンプリングが確定しました',
    read: false,
    createdAt: '2026-03-06T09:05:00+09:00',
    link: 'jobs',
  },
]
