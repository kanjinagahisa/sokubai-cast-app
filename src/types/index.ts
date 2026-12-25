import type { EquippedLayers } from './avatar'

export type OverallRank = 'S' | 'A' | 'B' | 'C' | 'D' | 'E'
export type DailyWageRank = 'S' | 'A' | 'B' | 'C'

/** alliance: 提携先の会社のスタッフ（1日いくらで会社に払う）／direct: 自社雇用（時給＋交通費） */
export type StaffType = 'alliance' | 'direct'

export type ProductCategory =
  | '食品・飲料'
  | '健康グッズ'
  | '美容・コスメ'
  | '家電・ガジェット'
  | 'サービス案内'

export type ActivityArea = '福岡' | '北九州' | '関西' | '関東' | '九州その他'
export type ReportStatus = 'pending' | 'approved' | 'rejected'
export type AppRole = 'cast' | 'admin' | 'login'
export type CastTab =
  | 'home'
  | 'attendance'
  | 'mypage'
  | 'dressup'
  | 'shop'
  | 'ranking'
  | 'reports'
  | 'community'
  | 'game'
export type AdminTab =
  | 'directory'
  | 'approval'
  | 'timecards'
  | 'jobs'
  | 'chat'
  | 'settings'
export type UserRole = 'cast' | 'admin'
export type JobStatus = 'open' | 'closed' | 'draft'
export type ApplicationStatus = 'applied' | 'accepted' | 'rejected' | 'cancelled'
export type ChatSenderRole = 'cast' | 'admin'
export type CategoryScores = Record<ProductCategory, number>
export type AdminStaffRole = 'reviewer' | 'admin' | 'owner'

export interface CastProfile {
  id: string
  avatarName: string
  realName: string
  email: string
  phone: string
  /** 実績Pt（フィールド成果・出勤など）= ランキング用累計 */
  points: number
  /** コイン（ログイン・出勤・応援） */
  coins: number
  unlockedPartIds: string[]
  equipped: EquippedLayers
  speechBubble: string
  areas: ActivityArea[]
  categoryScores: CategoryScores
  availability: string
  nominationEligible: boolean
  /** 利用できるのは active（運営が承認済み）だけ。paused は停止中、それ以外は承認待ち */
  utageStatus: 'registered' | 'onboarding' | 'active' | 'paused'
  dailyWageHintRank: DailyWageRank
  /** 運営が決める。まだ決めていない人にはない */
  staffType?: StaffType
  /** 運営が利用者画面を見るためのプロフィール。ランキングとキャスト検索には出さない */
  isOperator?: boolean
  loginDayIndex: number
  loginStreak: number
  lastLoginClaimDate: string | null
  attendanceCount: number
  attendanceStreak: number
  lastAttendanceDate: string | null
  /** ミニゲームのコインを最後に受け取った日。まだの人にはない */
  lastGameDate?: string | null
  cheeredBy: string[]
}

export type FraudAlertType =
  | '連続読込疑い'
  | 'LINEブロック率上昇'
  | '会場平均比で異常値'
  | '短時間高件数'

export interface FraudAlert {
  type: FraudAlertType
  message: string
  severity: 'low' | 'medium' | 'high'
}

export interface ProductivityMetrics {
  salesUpTo3000: number
  sales3001to10000: number
  sales10001to30000: number
  salesOver30001: number
  dedicatedQrTransitions: number
  officialLineValidRegs: number
}

export interface PerformanceReport {
  id: string
  castId: string
  date: string
  venue: string
  category: ProductCategory
  achievedCount: number
  metrics: ProductivityMetrics
  estimatedDailyPoints: number
  notes: string
  /** イベント画像の保存先（lib/reportPhotos.ts）。画像がない古いレポートにはない */
  photoPaths?: string[]
  status: ReportStatus
  rejectReason: string | null
  pointsAwarded: number
  dailyWageRank: DailyWageRank | null
  fraudAlerts: FraudAlert[]
  submittedAt: string
}

export interface CommunityComment {
  id: string
  authorId: string
  body: string
  createdAt: string
}

export interface CommunityPost {
  id: string
  authorId: string
  title: string
  body: string
  createdAt: string
  reactions: {
    like: string[]
    useful: string[]
    wow: string[]
  }
  comments: CommunityComment[]
}

export interface RankThresholds {
  S: number
  A: number
  B: number
  C: number
  D: number
}

export interface DailyWageLadder {
  C: number
  B: number
  A: number
  S: number
}

/** 自社雇用の時給の1段。minPoints は、承認された実績の合計がいくつから上がるか */
export interface HourlyStep {
  yen: number
  minPoints: number
}

export interface DailyWagePointThresholds {
  S: number
  A: number
  B: number
}

export interface ProductivityPointWeights {
  salesUpTo3000: number
  sales3001to10000: number
  sales10001to30000: number
  salesOver30001: number
  dedicatedQrTransitions: number
  officialLineValidRegs: number
}

export interface AdminUser {
  id: string
  email: string
  displayName: string
  role: AdminStaffRole
  active: boolean
}

export interface AppSettings {
  rankThresholds: RankThresholds
  minRankForNormalAssignment: OverallRank
  nominationFeeYen: number
  /** アライアンスの会社に払う1日の金額。スタッフの画面には出さない */
  dailyWageLadder: DailyWageLadder
  /** 自社雇用の時給。低い順 */
  hourlySteps: HourlyStep[]
  dailyWagePointThresholds: DailyWagePointThresholds
  productivityWeights: ProductivityPointWeights
  utageInviteLink: string
  utageInviteCode: string
  adminUsers: AdminUser[]
}

export interface GachaReveal {
  /** refund: かぶりで戻ったコイン。新しく出会ったキャラは 0 */
  results: { id: string; refund: number }[]
  at: string
}

/** ログイン中の人。本名・電話・メールは users/{uid}（本人と運営だけが読める）に置く */
export interface AuthUserProfile {
  uid: string
  email: string
  displayName: string
  /** 新規登録で入力したアバター名。Googleログインのときは空 */
  avatarName: string
  /** 運営が利用者画面を見ている間は 'cast' になる */
  role: UserRole
  /** 運営が利用者画面を見ている間だけ true */
  viewingAsCast?: boolean
  createdAt: string
}

export interface JobPosting {
  id: string
  title: string
  venue: string
  area: ActivityArea | string
  category: ProductCategory
  date: string
  startTime: string
  endTime: string
  headcount: number
  wageHint: string
  description: string
  status: JobStatus
  createdAt: string
  updatedAt: string
}

export interface JobApplication {
  id: string
  jobId: string
  castId: string
  status: ApplicationStatus
  note: string
  createdAt: string
  updatedAt: string
}

export interface ChatMessage {
  id: string
  senderId: string
  senderRole: ChatSenderRole
  senderName: string
  body: string
  createdAt: string
}

/** GPSの位置。acc は誤差の目安（m） */
export interface GeoPoint {
  lat: number
  lng: number
  acc: number
}

/** 運営が登録する現場。出勤した場所と比べる */
export interface Venue {
  id: string
  name: string
  address: string
  lat: number
  lng: number
  /** この距離（m）までは現場にいるとみなす */
  radius: number
}

/** 勤怠の記録。1人1日1つ。時刻はISO形式で、本番ではサーバーの時計が入る */
export interface TimeCard {
  id: string
  castId: string
  /** 出勤した日（日本時間、YYYY-MM-DD） */
  date: string
  venue: string
  inAt: string
  outAt: string | null
  breaks: { start: string; end: string | null }[]
  /** 到着の写真（Storage の arrival/）。運営が足した記録は null */
  photoPath: string | null
  /** 出勤を押したときの場所。取れなかったときは null */
  loc: GeoPoint | null
  /** 場所がおかしいと出た記録を、運営が確かめて問題なしにした */
  locChecked: boolean
  /** 交通費（円）。まだ入れていなければ null */
  fareYen: number | null
  /** 交通費の区間など */
  fareNote: string
  /** 運営が確認した交通費。本人はもう変えられない */
  fareChecked: boolean
  /** 本人から運営への、時刻を直してほしいというお願い。運営が保存すると空になる */
  fixRequest: string
  /** 運営が入れたり直したりした日時 */
  editedAt: string | null
}

export interface AppNotification {
  id: string
  userId: string
  title: string
  body: string
  read: boolean
  createdAt: string
  link?: string
}

export interface AppState {
  casts: CastProfile[]
  reports: PerformanceReport[]
  posts: CommunityPost[]
  jobs: JobPosting[]
  applications: JobApplication[]
  notifications: AppNotification[]
  /** キャストは自分の全部、運営は timecardMonth の全員分 */
  timecards: TimeCard[]
  venues: Venue[]
  /** 運営が見ている月（YYYY-MM） */
  timecardMonth: string
  /** Active cast↔admin chat thread messages (demo or selected cast) */
  chatMessages: ChatMessage[]
  /** Which castUid chat thread is open (admin picks; cast always own uid) */
  activeChatCastId: string | null
  settings: AppSettings
  currentCastId: string
  role: AppRole
  castTab: CastTab
  adminTab: AdminTab
  clientPresentationMode: boolean
  demoAdminEmail: string
  lastGacha: GachaReveal | null
  settingsModalOpen: boolean
  /** Firebase Auth session (null in demo / signed out) */
  authUser: AuthUserProfile | null
  authReady: boolean
  authError: string | null
}
