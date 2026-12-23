import {
  addDoc,
  deleteDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore'
import type {
  AppNotification,
  AppSettings,
  CastProfile,
  ChatMessage,
  CommunityPost,
  JobApplication,
  JobPosting,
  PerformanceReport,
} from '../types'
import { defaultLoadout, initialMobageIds } from '../data/mobageCatalog'
import { SAMPLE_JOBS } from '../data/sampleJobs'
import { requireDb } from './firebase'

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const next = { ...obj }
  for (const key of Object.keys(next)) {
    if (next[key] === undefined) delete next[key]
  }
  return next
}

export function defaultCastProfile(
  uid: string,
  email: string,
  displayName: string,
): CastProfile {
  return {
    id: uid,
    avatarName: displayName || email.split('@')[0] || '新人キャスト',
    realName: displayName || '',
    email,
    phone: '',
    points: 0,
    coins: 100,
    unlockedPartIds: initialMobageIds(),
    equipped: defaultLoadout(),
    speechBubble: 'よろしくね！',
    areas: ['福岡'],
    categoryScores: {
      '食品・飲料': 40,
      '健康グッズ': 35,
      '美容・コスメ': 30,
      '家電・ガジェット': 25,
      'サービス案内': 35,
    },
    availability: '週末中心',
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
}

export async function ensureCastProfile(
  uid: string,
  email: string,
  displayName: string,
): Promise<CastProfile> {
  const db = requireDb()
  const ref = doc(db, 'casts', uid)
  const existing = await getDoc(ref)
  if (existing.exists()) {
    return { id: uid, ...(existing.data() as Omit<CastProfile, 'id'>) }
  }
  const profile = defaultCastProfile(uid, email, displayName)
  const { id: _id, ...rest } = profile
  void _id
  await setDoc(ref, stripUndefined(rest as unknown as Record<string, unknown>))
  return profile
}

export async function upsertCastProfile(cast: CastProfile): Promise<void> {
  const db = requireDb()
  const { id, ...rest } = cast
  await setDoc(
    doc(db, 'casts', id),
    stripUndefined(rest as unknown as Record<string, unknown>),
    { merge: true },
  )
}

export function listenCasts(
  onData: (casts: CastProfile[]) => void,
  onError?: (message: string) => void,
): Unsubscribe {
  const db = requireDb()
  return onSnapshot(
    collection(db, 'casts'),
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CastProfile, 'id'>),
        })),
      )
    },
    (err) => onError?.(err.message),
  )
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
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<JobPosting, 'id'>),
        })),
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

export async function patchReport(
  id: string,
  patch: Partial<PerformanceReport>,
): Promise<void> {
  const db = requireDb()
  await updateDoc(doc(db, 'reports', id), patch)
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

export async function saveSettingsDoc(settings: AppSettings): Promise<void> {
  const db = requireDb()
  await setDoc(doc(db, 'settings', 'app'), settings, { merge: true })
}

export function listenNotifications(
  userId: string,
  onData: (items: AppNotification[]) => void,
  onError?: (message: string) => void,
): Unsubscribe {
  const db = requireDb()
  return onSnapshot(
    query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
    ),
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AppNotification, 'id'>),
        })),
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
