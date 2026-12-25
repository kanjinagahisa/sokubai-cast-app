import {
  addDoc,
  arrayRemove,
  arrayUnion,
  deleteDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore'
import type {
  AdminUser,
  AppNotification,
  AppSettings,
  CastProfile,
  CategoryScores,
  ChatMessage,
  CommunityComment,
  CommunityPost,
  JobApplication,
  JobPosting,
  PerformanceReport,
  GeoPoint,
  TimeCard,
  Venue,
} from '../types'
import { defaultLoadout, initialMobageIds } from '../data/mobageCatalog'
import { SAMPLE_JOBS } from '../data/sampleJobs'
import { requireDb } from './firebase'
import { currentArea, sortAreas } from './areas'
import {
  jstDate,
  MAX_BREAKS,
  timeCardId,
  type PunchKind,
} from './timecards'

/** はじめの得意度（実績が出るまで0）。firestore.rules にも同じ数字がある（変えるときは両方直す） */
const STARTING_SCORES: CategoryScores = {
  '食品・飲料': 0,
  '健康グッズ': 0,
  '美容・コスメ': 0,
  '家電・ガジェット': 0,
  'サービス案内': 0,
}

/** 本人と運営だけが読める情報。users/{uid} に置き、公開プロフィールには書かない */
type PrivateProfile = Pick<CastProfile, 'realName' | 'email' | 'phone'>
type PublicProfile = Omit<CastProfile, 'id' | keyof PrivateProfile>

/** 本人が自分で変えられる項目（firestore.rules と同じ） */
const OWN_FIELDS = [
  'avatarName',
  'unlockedPartIds',
  'equipped',
  'speechBubble',
  'areas',
  'availability',
  'loginDayIndex',
  'loginStreak',
  'lastLoginClaimDate',
  'attendanceCount',
  'attendanceStreak',
  'lastAttendanceDate',
  'lastGameDate',
] as const satisfies readonly (keyof PublicProfile)[]

export async function ensureCastProfile(
  uid: string,
  avatarName: string,
): Promise<void> {
  const ref = doc(requireDb(), 'casts', uid)
  if ((await getDoc(ref)).exists()) return
  const profile: PublicProfile = {
    avatarName: avatarName || '新人キャスト',
    points: 0,
    coins: 100,
    unlockedPartIds: initialMobageIds(),
    equipped: defaultLoadout(),
    speechBubble: 'よろしくね！',
    // 本人が登録の画面で入れる
    areas: [],
    categoryScores: STARTING_SCORES,
    availability: '',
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
  }
  await setDoc(ref, profile)
}

/** 運営が利用者画面を見るためのプロフィールを用意する。
 *  もともとキャストだった人や、2回目からは、今あるものをそのまま使う */
export async function ensureOperatorCastProfile(uid: string): Promise<void> {
  await ensureCastProfile(uid, '運営')
  const ref = doc(requireDb(), 'casts', uid)
  const cast = (await getDoc(ref)).data() as PublicProfile
  if (cast.utageStatus === 'active') return
  // 自社雇用にしておくと、時給の表まで見られる
  await updateDoc(ref, {
    utageStatus: 'active',
    isOperator: true,
    staffType: cast.staffType ?? 'direct',
  })
}

/** 自分のプロフィールの、変わった項目だけを保存する。
 *  コインとPtは増減で送り、同時に運営が承認したPtなどを消さないようにする */
export async function saveOwnCastChanges(
  before: CastProfile,
  after: CastProfile,
): Promise<void> {
  const patch: Record<string, unknown> = {}
  for (const key of OWN_FIELDS) {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key]))
      patch[key] = after[key]
  }
  for (const key of ['coins', 'points'] as const) {
    const delta = after[key] - before[key]
    if (delta !== 0) patch[key] = increment(Math.round(delta * 10) / 10)
  }
  if (Object.keys(patch).length === 0) return
  await updateDoc(doc(requireDb(), 'casts', after.id), patch)
}

export async function savePrivateProfile(
  uid: string,
  patch: { realName: string; phone: string },
): Promise<void> {
  await updateDoc(doc(requireDb(), 'users', uid), {
    ...patch,
    updatedAt: new Date().toISOString(),
  })
}

/** ほかのキャストを応援する。相手に20コインと応援1件が入る（自分の10コインは本人の保存で入る） */
export async function saveCheer(targetId: string, uid: string): Promise<void> {
  await updateDoc(doc(requireDb(), 'casts', targetId), {
    cheeredBy: arrayUnion(uid),
    coins: increment(20),
  })
}

/** 自分の公開プロフィールと本名などだけを読む。承認前の人は、これしか読めない */
export function listenOwnCast(
  uid: string,
  onData: (cast: CastProfile) => void,
): Unsubscribe {
  const db = requireDb()
  let profile: PublicProfile | undefined
  let person: Partial<PrivateProfile> | undefined
  const emit = () => {
    if (!profile || !person) return
    onData({
      id: uid,
      ...profile,
      areas: sortAreas(profile.areas),
      realName: person.realName ?? '',
      email: person.email ?? '',
      phone: person.phone ?? '',
    })
  }
  const unsubs = [
    onSnapshot(doc(db, 'casts', uid), (d) => {
      profile = d.data() as PublicProfile | undefined
      emit()
    }),
    onSnapshot(doc(db, 'users', uid), (d) => {
      person = (d.data() ?? {}) as Partial<PrivateProfile>
      emit()
    }),
  ]
  return () => unsubs.forEach((u) => u())
}

/** 運営が決める項目（利用の承認・停止と、アライアンスか自社雇用か） */
export type CastAdminPatch = Partial<
  Pick<CastProfile, 'utageStatus' | 'staffType'>
>

export async function saveCastAdminPatch(
  id: string,
  patch: CastAdminPatch,
): Promise<void> {
  await updateDoc(doc(requireDb(), 'casts', id), patch)
}

/** 公開プロフィールと、読める範囲の本名・電話・メールを合わせて渡す */
export function listenCasts(
  uid: string,
  isAdmin: boolean,
  onData: (casts: CastProfile[]) => void,
  onError?: (message: string) => void,
): Unsubscribe {
  const db = requireDb()
  let casts: ({ id: string } & PublicProfile)[] | null = null
  const people = new Map<string, Partial<PrivateProfile>>()
  const emit = () => {
    if (!casts) return
    onData(
      casts.map((cast) => ({
        ...cast,
        realName: people.get(cast.id)?.realName ?? '',
        email: people.get(cast.id)?.email ?? '',
        phone: people.get(cast.id)?.phone ?? '',
      })),
    )
  }
  const fail = (err: Error) => onError?.(err.message)
  const unsubCasts = onSnapshot(
    collection(db, 'casts'),
    (snap) => {
      casts = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as PublicProfile),
        areas: sortAreas((d.data() as PublicProfile).areas),
      }))
      emit()
    },
    fail,
  )
  const unsubPeople = isAdmin
    ? onSnapshot(
        collection(db, 'users'),
        (snap) => {
          people.clear()
          for (const d of snap.docs)
            people.set(d.id, d.data() as Partial<PrivateProfile>)
          emit()
        },
        fail,
      )
    : onSnapshot(
        doc(db, 'users', uid),
        (d) => {
          people.set(uid, (d.data() ?? {}) as Partial<PrivateProfile>)
          emit()
        },
        fail,
      )
  return () => {
    unsubCasts()
    unsubPeople()
  }
}

export function listenJobs(
  onData: (jobs: JobPosting[]) => void,
  onError?: (message: string) => void,
): Unsubscribe {
  const db = requireDb()
  return onSnapshot(
    query(collection(db, 'jobs'), orderBy('date', 'asc')),
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const job = d.data() as Omit<JobPosting, 'id'>
          return { id: d.id, ...job, area: currentArea(job.area) }
        }),
      )
    },
    (err) => onError?.(err.message),
  )
}

export async function seedJobsIfEmpty(): Promise<number> {
  const db = requireDb()
  const existing = await getDocs(query(collection(db, 'jobs'), limit(1)))
  if (!existing.empty) return 0
  const batch = writeBatch(db)
  const now = new Date().toISOString()
  for (const job of SAMPLE_JOBS) {
    const { id: _id, ...rest } = job
    void _id
    batch.set(doc(collection(db, 'jobs')), {
      ...rest,
      createdAt: now,
      updatedAt: now,
    })
  }
  await batch.commit()
  return SAMPLE_JOBS.length
}

export async function saveJob(
  job: Omit<JobPosting, 'createdAt' | 'updatedAt'> & {
    id?: string
    createdAt?: string
  },
): Promise<string> {
  const db = requireDb()
  const now = new Date().toISOString()
  if (job.id) {
    const { id, createdAt: _c, ...rest } = job
    void _c
    await setDoc(
      doc(db, 'jobs', id),
      { ...rest, updatedAt: now },
      { merge: true },
    )
    return id
  }
  const { id: _id, ...rest } = job
  void _id
  const ref = await addDoc(collection(db, 'jobs'), {
    ...rest,
    createdAt: now,
    updatedAt: now,
  })
  return ref.id
}

export function listenApplications(
  onData: (apps: JobApplication[]) => void,
  castId?: string,
  onError?: (message: string) => void,
): Unsubscribe {
  const db = requireDb()
  const q = castId
    ? query(collection(db, 'applications'), where('castId', '==', castId))
    : query(collection(db, 'applications'), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<JobApplication, 'id'>),
        })),
      )
    },
    (err) => onError?.(err.message),
  )
}

export async function createApplication(
  input: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt' | 'status'> & {
    status?: JobApplication['status']
  },
): Promise<string> {
  const db = requireDb()
  const now = new Date().toISOString()
  const ref = await addDoc(collection(db, 'applications'), {
    jobId: input.jobId,
    castId: input.castId,
    note: input.note,
    status: input.status ?? 'applied',
    createdAt: now,
    updatedAt: now,
  })
  return ref.id
}

export async function updateApplicationStatus(
  id: string,
  status: JobApplication['status'],
): Promise<void> {
  const db = requireDb()
  await updateDoc(doc(db, 'applications', id), {
    status,
    updatedAt: new Date().toISOString(),
  })
}

export function listenReports(
  onData: (reports: PerformanceReport[]) => void,
  castId?: string,
  onError?: (message: string) => void,
): Unsubscribe {
  const db = requireDb()
  const q = castId
    ? query(collection(db, 'reports'), where('castId', '==', castId))
    : collection(db, 'reports')
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PerformanceReport, 'id'>),
        })),
      )
    },
    (err) => onError?.(err.message),
  )
}

export async function saveReport(report: PerformanceReport): Promise<void> {
  const db = requireDb()
  const { id, ...rest } = report
  await setDoc(doc(db, 'reports', id), rest)
}

export async function removeReport(id: string): Promise<void> {
  await deleteDoc(doc(requireDb(), 'reports', id))
}

/** 承認して、Pt・得意度・日当ランクをキャストに反映する。
 *  途中で止まって片方だけ保存されたり、二重に承認されたりしないよう、まとめて行う */
export async function approveReportDoc(
  id: string,
  patch: Pick<
    PerformanceReport,
    'status' | 'pointsAwarded' | 'estimatedDailyPoints' | 'dailyWageRank'
  >,
  scoreGain: number,
): Promise<void> {
  const db = requireDb()
  await runTransaction(db, async (tx) => {
    const reportRef = doc(db, 'reports', id)
    const report = (await tx.get(reportRef)).data() as
      | PerformanceReport
      | undefined
    if (!report || report.status !== 'pending')
      throw new Error('このレポートは、もう承認待ちではありません')
    const castRef = doc(db, 'casts', report.castId)
    const cast = (await tx.get(castRef)).data() as PublicProfile | undefined
    if (!cast) throw new Error('キャストが見つかりません')
    tx.update(reportRef, patch)
    tx.update(castRef, {
      points: Math.round((cast.points + patch.pointsAwarded) * 10) / 10,
      categoryScores: {
        ...cast.categoryScores,
        [report.category]: Math.min(
          100,
          cast.categoryScores[report.category] + scoreGain,
        ),
      },
      dailyWageHintRank: patch.dailyWageRank,
    })
  })
}

export async function rejectReportDoc(
  id: string,
  rejectReason: string,
): Promise<void> {
  await updateDoc(doc(requireDb(), 'reports', id), {
    status: 'rejected',
    rejectReason,
  })
}

export function listenPosts(
  onData: (posts: CommunityPost[]) => void,
  onError?: (message: string) => void,
): Unsubscribe {
  const db = requireDb()
  return onSnapshot(
    query(collection(db, 'posts'), orderBy('createdAt', 'desc')),
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CommunityPost, 'id'>),
        })),
      )
    },
    (err) => onError?.(err.message),
  )
}

export async function savePost(post: CommunityPost): Promise<void> {
  const db = requireDb()
  const { id, ...rest } = post
  await setDoc(doc(db, 'posts', id), rest)
}

export async function saveComment(
  postId: string,
  comment: CommunityComment,
): Promise<void> {
  await updateDoc(doc(requireDb(), 'posts', postId), {
    comments: arrayUnion(comment),
  })
}

export async function saveReaction(
  postId: string,
  kind: keyof CommunityPost['reactions'],
  uid: string,
  on: boolean,
): Promise<void> {
  await updateDoc(doc(requireDb(), 'posts', postId), {
    [`reactions.${kind}`]: on ? arrayUnion(uid) : arrayRemove(uid),
  })
}

export function listenSettings(
  onData: (settings: AppSettings) => void,
  onError?: (message: string) => void,
): Unsubscribe {
  const db = requireDb()
  return onSnapshot(
    doc(db, 'settings', 'app'),
    (snap) => {
      if (snap.exists()) onData(snap.data() as AppSettings)
    },
    (err) => onError?.(err.message),
  )
}

/** 運営の名簿はキャストに見せないので、設定には書かず admins に分ける */
export async function saveSettingsDoc(settings: AppSettings): Promise<void> {
  const { adminUsers: _adminUsers, ...rest } = settings
  void _adminUsers
  await setDoc(doc(requireDb(), 'settings', 'app'), rest)
}

export function listenAdmins(
  onData: (users: AdminUser[]) => void,
  onError?: (message: string) => void,
): Unsubscribe {
  return onSnapshot(
    collection(requireDb(), 'admins'),
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          email: d.id,
          displayName: (d.data().displayName as string) || d.id,
          role: d.data().role as AdminUser['role'],
          active: d.data().active === true,
        })),
      )
    },
    (err) => onError?.(err.message),
  )
}

/** 名簿の変わった人だけを保存する */
export async function saveAdmins(
  before: AdminUser[],
  after: AdminUser[],
): Promise<void> {
  const db = requireDb()
  const batch = writeBatch(db)
  const ref = (u: AdminUser) => doc(db, 'admins', u.email.toLowerCase())
  for (const u of after) {
    const old = before.find((b) => b.id === u.id)
    if (old && JSON.stringify(old) === JSON.stringify(u)) continue
    batch.set(ref(u), {
      displayName: u.displayName,
      role: u.role,
      active: u.active,
    })
  }
  for (const u of before) {
    if (!after.some((a) => a.id === u.id)) batch.delete(ref(u))
  }
  await batch.commit()
}

export function listenNotifications(
  userId: string,
  onData: (items: AppNotification[]) => void,
  onError?: (message: string) => void,
): Unsubscribe {
  const db = requireDb()
  return onSnapshot(
    query(collection(db, 'notifications'), where('userId', '==', userId)),
    (snap) => {
      onData(
        snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<AppNotification, 'id'>),
          }))
          // 並べ替えはここで行う（Firestoreの索引を別に作らなくて済む）
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      )
    },
    (err) => onError?.(err.message),
  )
}

export async function createNotification(
  input: Omit<AppNotification, 'id'>,
): Promise<string> {
  const db = requireDb()
  const ref = await addDoc(collection(db, 'notifications'), input)
  return ref.id
}

export function listenChatMessages(
  castUid: string,
  onData: (messages: ChatMessage[]) => void,
  onError?: (message: string) => void,
): Unsubscribe {
  const db = requireDb()
  void setDoc(
    doc(db, 'chats', castUid),
    { castUid, updatedAt: new Date().toISOString() },
    { merge: true },
  )
  return onSnapshot(
    query(
      collection(db, 'chats', castUid, 'messages'),
      orderBy('createdAt', 'asc'),
    ),
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ChatMessage, 'id'>),
        })),
      )
    },
    (err) => onError?.(err.message),
  )
}

export async function sendChatMessage(
  castUid: string,
  message: Omit<ChatMessage, 'id'>,
): Promise<string> {
  const db = requireDb()
  await setDoc(
    doc(db, 'chats', castUid),
    { castUid, updatedAt: message.createdAt, lastMessage: message.body },
    { merge: true },
  )
  const ref = await addDoc(collection(db, 'chats', castUid, 'messages'), message)
  return ref.id
}

// ---- 勤怠 ----

const BREAK_NUMBERS = Array.from({ length: MAX_BREAKS }, (_, i) => i + 1)

/** 休憩は breakStart1・breakEnd1 のように1つずつの項目で持つ。
 *  配列の中にはサーバーの時計の時刻を入れられないため */
function toTimeCard(id: string, d: Record<string, unknown>): TimeCard {
  const at = (key: string) =>
    d[key] instanceof Timestamp ? d[key].toDate().toISOString() : null
  return {
    id,
    castId: d.castId as string,
    date: d.date as string,
    venue: (d.venue as string) ?? '',
    inAt: at('inAt') ?? '',
    outAt: at('outAt'),
    breaks: BREAK_NUMBERS.flatMap((n) => {
      const start = at(`breakStart${n}`)
      return start ? [{ start, end: at(`breakEnd${n}`) }] : []
    }),
    photoPath: (d.photoPath as string) ?? null,
    loc: (d.loc as GeoPoint) ?? null,
    locChecked: d.locChecked === true,
    fareYen: (d.fareYen as number) ?? null,
    fareNote: (d.fareNote as string) ?? '',
    fareChecked: d.fareChecked === true,
    fixRequest: (d.fixRequest as string) ?? '',
    editedAt: at('editedAt'),
  }
}

/** target: キャストは自分のuid、運営は見たい月（YYYY-MM） */
export function listenTimeCards(
  target: { castId: string } | { month: string },
  onData: (cards: TimeCard[]) => void,
  onError?: (message: string) => void,
): Unsubscribe {
  const cards = collection(requireDb(), 'timecards')
  const q =
    'castId' in target
      ? query(cards, where('castId', '==', target.castId))
      : query(
          cards,
          where('date', '>=', `${target.month}-01`),
          where('date', '<=', `${target.month}-31`),
        )
  return onSnapshot(
    q,
    (snap) =>
      onData(
        snap.docs
          .map((d) => toTimeCard(d.id, d.data()))
          .sort((a, b) => b.date.localeCompare(a.date)),
      ),
    (err) => onError?.(err.message),
  )
}

/** 打刻する。時刻は端末ではなくサーバーの時計で入る。
 *  トランザクションは通信がないと失敗するので、電波が戻ったころの時刻で記録されることがない */
export async function savePunch(
  castId: string,
  kind: PunchKind,
  card: TimeCard | undefined,
  arrival?: { venue: string; photoPath: string; loc: GeoPoint | null },
): Promise<void> {
  const db = requireDb()
  const date = jstDate(Date.now())
  const ref = doc(db, 'timecards', card?.id ?? timeCardId(castId, date))
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref)
    if (kind === 'in') {
      if (snap.exists()) throw new Error('今日はもう出勤しています')
      tx.set(ref, { castId, date, ...arrival, inAt: serverTimestamp() })
      return
    }
    if (!snap.exists()) throw new Error('出勤の記録がありません')
    const { breaks } = toTimeCard(ref.id, snap.data())
    const key =
      kind === 'out'
        ? 'outAt'
        : kind === 'breakStart'
          ? `breakStart${breaks.length + 1}`
          : `breakEnd${breaks.length}`
    if (snap.data()[key]) throw new Error('もう記録されています')
    tx.update(ref, { [key]: serverTimestamp() })
  })
}

/** 1日の記録のうち、時刻以外の一部だけを変える */
export type TimeCardPatch = Partial<
  Pick<
    TimeCard,
    'fixRequest' | 'fareYen' | 'fareNote' | 'fareChecked' | 'locChecked'
  >
>

export async function saveTimeCardPatch(
  id: string,
  patch: TimeCardPatch,
): Promise<void> {
  await updateDoc(doc(requireDb(), 'timecards', id), patch)
}

/** 運営が時刻を直す、または押し忘れた日の記録を足す */
export async function saveTimeCardDoc(
  card: Omit<TimeCard, 'editedAt'>,
): Promise<void> {
  const at = (iso: string) => Timestamp.fromDate(new Date(iso))
  const data: Record<string, unknown> = {
    castId: card.castId,
    date: card.date,
    venue: card.venue,
    inAt: at(card.inAt),
    photoPath: card.photoPath,
    loc: card.loc,
    locChecked: card.locChecked,
    fareYen: card.fareYen,
    fareNote: card.fareNote,
    fareChecked: card.fareChecked,
    editedAt: serverTimestamp(),
  }
  card.breaks.forEach((b, i) => {
    data[`breakStart${i + 1}`] = at(b.start)
    if (b.end) data[`breakEnd${i + 1}`] = at(b.end)
  })
  if (card.outAt) data.outAt = at(card.outAt)
  await setDoc(doc(requireDb(), 'timecards', card.id), data)
}

export async function removeTimeCard(id: string): Promise<void> {
  await deleteDoc(doc(requireDb(), 'timecards', id))
}

// ---- 現場 ----

export function listenVenues(
  onData: (venues: Venue[]) => void,
  onError?: (message: string) => void,
): Unsubscribe {
  return onSnapshot(
    collection(requireDb(), 'venues'),
    (snap) =>
      onData(
        snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Venue, 'id'>) }))
          .sort((a, b) => a.name.localeCompare(b.name, 'ja')),
      ),
    (err) => onError?.(err.message),
  )
}

export async function saveVenueDoc(venue: Venue): Promise<void> {
  const { id, ...rest } = venue
  await setDoc(doc(requireDb(), 'venues', id), rest)
}

export async function removeVenue(id: string): Promise<void> {
  await deleteDoc(doc(requireDb(), 'venues', id))
}
