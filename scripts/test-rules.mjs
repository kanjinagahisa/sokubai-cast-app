// firestore.rules / storage.rules のテスト。
// 普段の操作が通ることと、悪用が止まることを、手元のテスト用Firebaseで確かめる。
// 実行: npm run test:rules（Java と firebase-tools が必要。本物のFirebaseには触らない）
import { readFileSync } from 'node:fs'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing'
import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { deleteObject, getBytes, ref, uploadBytes } from 'firebase/storage'

const env = await initializeTestEnvironment({
  projectId: 'demo-sokubai-cast',
  firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  storage: { rules: readFileSync('storage.rules', 'utf8') },
})

const user = (uid, email, verified = true) =>
  env.authenticatedContext(uid, { email, email_verified: verified })
const me = user('me', 'me@example.com', false)
const other = user('other', 'other@example.com', false)
const owner = user('boss', 'Boss@example.com')
const reviewer = user('rev', 'rev@example.com')
const paused = user('old', 'old@example.com')
const fake = user('fake', 'boss@example.com', false)
const waiting = user('wait', 'wait@example.com')
const stopped = user('stop', 'stop@example.com')
const [M, O, A, R, P, F, W, S] = [
  me,
  other,
  owner,
  reviewer,
  paused,
  fake,
  waiting,
  stopped,
].map((c) => c.firestore())
const guest = env.unauthenticatedContext().firestore()

const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)
const cast = {
  avatarName: 'はる',
  points: 0,
  coins: 100,
  unlockedPartIds: ['a'],
  equipped: { character: 'a' },
  speechBubble: 'よろしくね！',
  areas: [],
  categoryScores: {
    '食品・飲料': 0,
    健康グッズ: 0,
    '美容・コスメ': 0,
    '家電・ガジェット': 0,
    サービス案内: 0,
  },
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
const person = (email) => ({
  email,
  realName: '本名',
  phone: '090',
  createdAt: 'x',
  updatedAt: 'x',
})
const report = {
  castId: 'me',
  date: today,
  venue: '会場',
  category: '食品・飲料',
  achievedCount: 3,
  metrics: {
    salesUpTo3000: 3,
    sales3001to10000: 0,
    sales10001to30000: 0,
    salesOver30001: 0,
    dedicatedQrTransitions: 0,
    officialLineValidRegs: 0,
  },
  estimatedDailyPoints: 3,
  notes: '',
  photoPaths: [],
  status: 'pending',
  rejectReason: null,
  pointsAwarded: 0,
  dailyWageRank: null,
  fraudAlerts: [],
  submittedAt: 'x',
}
const post = {
  authorId: 'me',
  title: 't',
  body: 'b',
  createdAt: 'x',
  reactions: { like: [], useful: [], wow: [] },
  comments: [],
}
const comment = (authorId, id = 'c1') => ({
  id,
  authorId,
  body: 'こんにちは',
  createdAt: 'x',
})
const message = (senderId, senderRole) => ({
  senderId,
  senderRole,
  senderName: 'n',
  body: 'b',
  createdAt: 'x',
})

async function reset() {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore()
    const put = (path, data) => setDoc(doc(db, path), data)
    await Promise.all([
      put('admins/boss@example.com', {
        displayName: 'B',
        role: 'owner',
        active: true,
      }),
      put('admins/rev@example.com', {
        displayName: 'R',
        role: 'reviewer',
        active: true,
      }),
      put('admins/old@example.com', {
        displayName: 'O',
        role: 'owner',
        active: false,
      }),
      put('users/me', person('me@example.com')),
      put('users/other', person('other@example.com')),
      put('casts/me', { ...cast, points: 500, utageStatus: 'active' }),
      put('casts/wait', cast),
      put('casts/stop', { ...cast, utageStatus: 'paused' }),
      put('users/wait', person('wait@example.com')),
      put('jobs/j', { title: 't' }),
      put('casts/other', { ...cast, utageStatus: 'active' }),
      put('reports/r1', report),
      put('reports/done', { ...report, status: 'approved', pointsAwarded: 3 }),
      put('posts/p1', {
        ...post,
        reactions: { like: ['other'], useful: [], wow: [] },
      }),
      put('posts/p2', { ...post, comments: [comment('other', 'c0')] }),
      put('applications/a1', {
        jobId: 'j',
        castId: 'me',
        note: '',
        status: 'applied',
        createdAt: 'x',
        updatedAt: 'x',
      }),
      put('notifications/n1', {
        userId: 'me',
        title: 't',
        body: 'b',
        read: false,
        createdAt: 'x',
      }),
      put('settings/app', { utageInviteCode: 'x' }),
    ])
  })
}

let passed = 0
const failures = []
async function test(name, check, run) {
  await reset()
  try {
    await check(run())
    passed++
  } catch (err) {
    failures.push(`${name}\n    ${String(err.message).split('\n')[0]}`)
  }
}
const ok = (name, run) => test(`できるはず: ${name}`, assertSucceeds, run)
const no = (name, run) => test(`止まるはず: ${name}`, assertFails, run)
const upd = (db, path, data) => () => updateDoc(doc(db, path), data)
const set = (db, path, data) => () => setDoc(doc(db, path), data)
const get = (db, path) => () => getDoc(doc(db, path))
const del = (db, path) => () => deleteDoc(doc(db, path))

// 1. 自分で運営を名乗れない
await no(
  '自分を運営に登録',
  set(M, 'admins/me@example.com', {
    displayName: 'x',
    role: 'owner',
    active: true,
  }),
)
await no('usersにroleを書く', upd(M, 'users/me', { role: 'admin' }))
await no('運営と同じメールで登録（未確認）', get(F, 'users/me'))
await no('停止中の運営', get(P, 'users/me'))
await no(
  'reviewerが名簿を変える',
  upd(R, 'admins/old@example.com', { active: true }),
)
await no('ownerが自分を消す', del(A, 'admins/boss@example.com'))
await no('キャストが名簿を見る', () => getDocs(collection(M, 'admins')))
await ok(
  'ownerが運営を追加',
  set(A, 'admins/new@example.com', {
    displayName: 'N',
    role: 'admin',
    active: true,
  }),
)
await ok('自分が運営か確かめる', get(P, 'admins/old@example.com'))

// 2. 本名・電話・メール
await no('他人の本名を見る', get(M, 'users/other'))
await no('全員の本名を見る', () => getDocs(collection(M, 'users')))
await no('公開プロフィールに本名を書く', upd(M, 'casts/me', { realName: 'x' }))
await no(
  '他人のメールを名乗る',
  upd(M, 'users/me', { email: 'boss@example.com' }),
)
await no('ログインせずに見る', () => getDocs(collection(guest, 'casts')))
await ok('自分の本名を見る', get(M, 'users/me'))
await ok(
  '自分の本名と電話を直す',
  upd(M, 'users/me', { realName: '田中', phone: '080', updatedAt: 'y' }),
)
await ok('運営が全員の本名を見る', () => getDocs(collection(R, 'users')))
await ok('キャストの一覧を見る', () => getDocs(collection(M, 'casts')))
await ok('登録したときの保存', async () => {
  const N = user('new', 'new@example.com', false).firestore()
  await setDoc(doc(N, 'users/new'), person('new@example.com'))
  await setDoc(doc(N, 'casts/new'), cast)
})

await no(
  '登録時に得意度を付ける',
  set(user('new', 'n@example.com').firestore(), 'casts/new', {
    ...cast,
    categoryScores: { ...cast.categoryScores, '食品・飲料': 40 },
  }),
)

// 3. ポイントの書き換え
await no('自分のPtを増やす', upd(M, 'casts/me', { points: 99999 }))
await no(
  '登録時にPtを付ける',
  set(user('new', 'n@example.com').firestore(), 'casts/new', {
    ...cast,
    points: 1,
  }),
)
await no('他人のPtを変える', upd(M, 'casts/other', { points: 1 }))
await no('日当ランクを変える', upd(M, 'casts/me', { dailyWageHintRank: 'S' }))
await no('得意度を変える', upd(M, 'casts/me', { categoryScores: {} }))
await no('指名対象にする', upd(M, 'casts/me', { nominationEligible: true }))
await no('自分を消して作り直す', del(M, 'casts/me'))
await ok('ミニゲームのコイン', upd(M, 'casts/me', { coins: increment(80), lastGameDate: today }))
await no('ミニゲームの日付に長い文字', upd(M, 'casts/me', { lastGameDate: 'x'.repeat(11) }))
await no('ミニゲームでPtを増やす', upd(M, 'casts/me', { points: increment(1), lastGameDate: today }))
const attend = (pts, date = today) => ({
  points: increment(pts),
  coins: increment(300),
  attendanceCount: 1,
  attendanceStreak: 1,
  lastAttendanceDate: date,
})
await ok('出勤ボーナス', upd(M, 'casts/me', attend(50)))
await no('出勤ボーナスを多くもらう', upd(M, 'casts/me', attend(51)))
await no('昨日の日付で出勤', upd(M, 'casts/me', attend(50, '2020-01-01')))
await no('出勤ボーナスを2回', async () => {
  await updateDoc(doc(M, 'casts/me'), attend(50))
  await updateDoc(doc(M, 'casts/me'), {
    ...attend(50),
    attendanceCount: 2,
    attendanceStreak: 2,
  })
})
await no('出勤の日付を消す', upd(M, 'casts/me', { lastAttendanceDate: '' }))
await ok(
  'Ptで買い物',
  upd(M, 'casts/me', { points: increment(-100), unlockedPartIds: ['a', 'b'] }),
)
await ok(
  '着せ替えとひとこと',
  upd(M, 'casts/me', {
    equipped: { character: 'b' },
    speechBubble: 'やあ',
    avatarName: 'はるか',
  }),
)
await no(
  '長すぎるひとこと',
  upd(M, 'casts/me', { speechBubble: 'あ'.repeat(41) }),
)
await ok(
  'ほかの人を応援',
  upd(M, 'casts/other', { cheeredBy: arrayUnion('me'), coins: increment(20) }),
)
await no('2回応援', async () => {
  await updateDoc(doc(M, 'casts/other'), {
    cheeredBy: arrayUnion('me'),
    coins: increment(20),
  })
  await updateDoc(doc(M, 'casts/other'), {
    cheeredBy: arrayUnion('me'),
    coins: increment(20),
  })
})
await no(
  '他人の名前で応援',
  upd(M, 'casts/other', { cheeredBy: arrayUnion('x'), coins: increment(20) }),
)
await no('他人の着せ替えを変える', upd(M, 'casts/other', { speechBubble: 'x' }))

// 4. 実績レポート
await ok('提出', set(M, 'reports/new', report))
await no(
  '承認済みで提出',
  set(M, 'reports/new', { ...report, status: 'approved' }),
)
await no(
  'Pt付きで提出',
  set(M, 'reports/new', { ...report, pointsAwarded: 100 }),
)
await no('他人として提出', set(O, 'reports/new', report))
await no(
  'マイナスの件数',
  set(M, 'reports/new', {
    ...report,
    metrics: { ...report.metrics, salesUpTo3000: -1 },
  }),
)
await no('自分で承認', upd(M, 'reports/r1', { status: 'approved' }))
await no('提出後に件数を変える', upd(M, 'reports/r1', { achievedCount: 99 }))
await no('他人のレポートを見る', get(O, 'reports/r1'))
await ok('自分のレポートの一覧', () =>
  getDocs(query(collection(M, 'reports'), where('castId', '==', 'me'))),
)
await ok('承認待ちを取り消す', del(M, 'reports/r1'))
await no('承認済みを消す', del(M, 'reports/done'))
await no('提出済みを上書き', set(M, 'reports/done', report))
await ok('運営が承認', async () => {
  await updateDoc(doc(R, 'reports/r1'), {
    status: 'approved',
    pointsAwarded: 3,
  })
  await updateDoc(doc(R, 'casts/me'), { points: 503, dailyWageHintRank: 'C' })
})

// 5. 掲示板
await ok('投稿', set(M, 'posts/new', post))
await no('他人として投稿', set(O, 'posts/new', post))
await no(
  'いいね付きで投稿',
  set(M, 'posts/new', {
    ...post,
    reactions: { like: ['a'], useful: [], wow: [] },
  }),
)
await no('他人の投稿を書き換える', upd(O, 'posts/p1', { body: 'x' }))
await no('他人の投稿を消す', del(O, 'posts/p1'))
await ok('いいね', upd(M, 'posts/p1', { 'reactions.like': arrayUnion('me') }))
await ok(
  'いいねを外す',
  upd(O, 'posts/p1', { 'reactions.like': arrayRemove('other') }),
)
await no(
  '他人のいいねを外す',
  upd(M, 'posts/p1', { 'reactions.like': arrayRemove('other') }),
)
await no(
  '他人の名前でいいね',
  upd(M, 'posts/p1', { 'reactions.wow': arrayUnion('other') }),
)
await ok(
  '最初のコメント',
  upd(O, 'posts/p1', { comments: arrayUnion(comment('other')) }),
)
await ok(
  '2つ目のコメント',
  upd(M, 'posts/p2', { comments: arrayUnion(comment('me')) }),
)
await no(
  '他人の名前でコメント',
  upd(M, 'posts/p2', { comments: arrayUnion(comment('other')) }),
)
await no('他人のコメントを消す', upd(M, 'posts/p2', { comments: [] }))
await no(
  '他人のコメントを書き換える',
  upd(M, 'posts/p2', {
    comments: [{ ...comment('other', 'c0'), body: 'x' }, comment('me')],
  }),
)

// 6. チャットのなりすまし
await ok('キャストが送る', set(M, 'chats/me/messages/m', message('me', 'cast')))
await no(
  '運営になりすます',
  set(M, 'chats/me/messages/m', message('me', 'admin')),
)
await no(
  '他人の会話に送る',
  set(O, 'chats/me/messages/m', message('other', 'cast')),
)
await no('他人の会話を見る', () => getDocs(collection(O, 'chats/me/messages')))
await no(
  '他人のIDで送る',
  set(M, 'chats/me/messages/m', message('boss', 'cast')),
)
await ok('運営が送る', set(A, 'chats/me/messages/m', message('boss', 'admin')))
await ok('会話を開く', set(M, 'chats/me', { castUid: 'me', updatedAt: 'x' }))

// 案件・応募・お知らせ・設定
await no('キャストが案件を作る', set(M, 'jobs/j', { title: 'x' }))
await ok(
  '応募',
  set(M, 'applications/n', {
    jobId: 'j',
    castId: 'me',
    note: '',
    status: 'applied',
    createdAt: 'x',
    updatedAt: 'x',
  }),
)
await no('自分で採用', upd(M, 'applications/a1', { status: 'accepted' }))
await ok(
  '応募の取り消し',
  upd(M, 'applications/a1', { status: 'cancelled', updatedAt: 'y' }),
)
await no('お知らせを作る', set(M, 'notifications/n', { userId: 'me' }))
await ok('既読にする', upd(M, 'notifications/n1', { read: true }))
await no('設定を変える', upd(M, 'settings/app', { utageInviteCode: 'y' }))
await ok('運営が設定を変える', upd(R, 'settings/app', { utageInviteCode: 'y' }))

// 承認されていない人・停止中の人
for (const [who, db, id] of [
  ['承認待ち', W, 'wait'],
  ['停止中', S, 'stop'],
]) {
  await no(`${who}が案件を見る`, () => getDocs(collection(db, 'jobs')))
  await no(`${who}がキャスト一覧を見る`, () => getDocs(collection(db, 'casts')))
  await no(`${who}が掲示板を見る`, () => getDocs(collection(db, 'posts')))
  await no(`${who}が設定を見る`, get(db, 'settings/app'))
  await no(`${who}が投稿`, set(db, 'posts/w', { ...post, authorId: id }))
  await no(
    `${who}がコメント`,
    upd(db, 'posts/p1', { comments: arrayUnion(comment(id)) }),
  )
  await no(
    `${who}がレポート提出`,
    set(db, 'reports/w', { ...report, castId: id }),
  )
  await no(
    `${who}が応募`,
    set(db, 'applications/w', {
      jobId: 'j',
      castId: id,
      note: '',
      status: 'applied',
      createdAt: 'x',
      updatedAt: 'x',
    }),
  )
  await no(
    `${who}がチャット`,
    set(db, `chats/${id}/messages/m`, message(id, 'cast')),
  )
  await no(
    `${who}が自分を承認`,
    upd(db, `casts/${id}`, { utageStatus: 'active' }),
  )
  await no(`${who}が出勤ボーナス`, upd(db, `casts/${id}`, attend(50)))
  await no(
    `${who}が応援`,
    upd(db, 'casts/other', { cheeredBy: arrayUnion(id), coins: increment(20) }),
  )
  await ok(`${who}が自分のプロフィールを見る`, get(db, `casts/${id}`))
}
await ok(
  '承認待ちがアバター名を直す',
  upd(W, 'casts/wait', { avatarName: 'まち' }),
)
await ok(
  '承認待ちがエリアと働ける日を入れる',
  upd(W, 'casts/wait', { areas: ['関東', '福岡県福岡市'], availability: '平日・土曜' }),
)
await no('承認待ちがコインを増やす', upd(W, 'casts/wait', { coins: 9999 }))
await ok(
  '承認待ちが本名と電話を入れる',
  upd(W, 'users/wait', { realName: '佐藤', phone: '080' }),
)
await ok('承認済みが案件を見る', () => getDocs(collection(M, 'jobs')))
await ok('運営が承認する', upd(R, 'casts/wait', { utageStatus: 'active' }))
await no(
  'キャストが他人を承認する',
  upd(M, 'casts/wait', { utageStatus: 'active' }),
)
await no('キャストが自分の所属を変える', upd(M, 'casts/me', { staffType: 'direct' }))
await ok('運営が所属を決める', upd(R, 'casts/me', { staffType: 'alliance' }))

// 勤怠
const cardId = (uid, date = today) => `timecards/${uid}_${date}`
const clockIn = (db, uid, extra = {}, date = today) =>
  () =>
    setDoc(doc(db, cardId(uid, date)), {
      castId: uid,
      date,
      venue: '会場',
      photoPath: `arrival/${uid}/${uid}_${date}/a.jpg`,
      loc: { lat: 33.59, lng: 130.4, acc: 20 },
      inAt: serverTimestamp(),
      ...extra,
    })
const stamp = (key) => ({ [key]: serverTimestamp() })
const hoursAgo = (h) => Timestamp.fromMillis(Date.now() - h * 3600_000)
// 1件ごとに中身が消えるので、途中の状態の記録を置いてから、操作を試す
const withCard = (data, act) => async () => {
  await env.withSecurityRulesDisabled((c) =>
    setDoc(doc(c.firestore(), cardId('me')), {
      castId: 'me',
      date: today,
      venue: '',
      inAt: hoursAgo(5),
      ...data,
    }),
  )
  return act()
}
const mine = (data) => upd(M, cardId('me'), data)
const break1 = { breakStart1: hoursAgo(4) }
const rested1 = { ...break1, breakEnd1: hoursAgo(3) }
const rested2 = { ...rested1, breakStart2: hoursAgo(2), breakEnd2: hoursAgo(2) }
const left = { outAt: hoursAgo(1) }

await no('停止中の人が出勤を打刻する', clockIn(S, 'stop'))
await no('他人の出勤を打刻する', clockIn(O, 'me'))
await no('昨日の日付で打刻する', clockIn(M, 'me', {}, '2020-01-01'))
await no('出勤の時刻を自分で決める', clockIn(M, 'me', { inAt: hoursAgo(3) }))
await no('退勤まで一度に入れる', clockIn(M, 'me', stamp('outAt')))
await ok('まだない自分の記録を確かめる', get(M, cardId('me')))
await no('まだない他人の記録を確かめる', get(O, cardId('me')))
await ok('出勤を打刻する', clockIn(M, 'me'))
await ok('位置情報なしで出勤する', clockIn(M, 'me', { loc: null }))
await no('写真なしで出勤する', clockIn(M, 'me', { photoPath: null }))
await no(
  '他人の写真で出勤する',
  clockIn(M, 'me', { photoPath: `arrival/other/other_${today}/a.jpg` }),
)
await no(
  '別の日の写真で出勤する',
  clockIn(M, 'me', { photoPath: 'arrival/me/me_2020-01-01/a.jpg' }),
)
await no(
  'おかしな位置で出勤する',
  clockIn(M, 'me', { loc: { lat: 999, lng: 0, acc: 1 } }),
)
await no(
  '場所を確認済みにして出勤する',
  clockIn(M, 'me', { locChecked: true }),
)
const fare = { fareYen: 1200, fareNote: '博多〜小倉' }
await ok('交通費を入れる', withCard({}, mine(fare)))
await ok('交通費を直す', withCard({ ...fare, ...left }, mine({ ...fare, fareYen: 900 })))
await no('マイナスの交通費', withCard({}, mine({ ...fare, fareYen: -1 })))
await no('大きすぎる交通費', withCard({}, mine({ ...fare, fareYen: 100001 })))
await no('小数の交通費', withCard({}, mine({ ...fare, fareYen: 10.5 })))
await no(
  '確認済みの交通費を直す',
  withCard({ ...fare, fareChecked: true }, mine({ fareYen: 9000 })),
)
await no('交通費を自分で確認済みにする', withCard(fare, mine({ fareChecked: true })))
await no('他人の交通費を入れる', withCard({}, upd(O, cardId('me'), fare)))
await no('出勤した場所を書き換える', withCard({}, mine({ loc: null })))
await no('写真を差し替える', withCard({}, mine({ photoPath: 'x' })))
await ok('運営が交通費を確認する', withCard(fare, upd(R, cardId('me'), { fareChecked: true })))
const venue = { name: '会場', address: '', lat: 33.59, lng: 130.4, radius: 300 }
await ok('運営が現場を登録する', set(R, 'venues/v1', venue))
await no('キャストが現場を登録する', set(M, 'venues/v1', venue))
await ok('キャストが現場の一覧を見る', () => getDocs(collection(M, 'venues')))
await no('承認待ちが現場の一覧を見る', () => getDocs(collection(W, 'venues')))
await no('出勤を2回打刻する', withCard({}, clockIn(M, 'me')))
await no('休憩に入る前に終わる', withCard({}, mine(stamp('breakEnd1'))))
await no('休憩を2回目から始める', withCard({}, mine(stamp('breakStart2'))))
await ok('休憩に入る', withCard({}, mine(stamp('breakStart1'))))
await no('休憩中に退勤する', withCard(break1, mine(stamp('outAt'))))
await no('休憩中にまた休憩する', withCard(break1, mine(stamp('breakStart2'))))
await ok('休憩を終わる', withCard(break1, mine(stamp('breakEnd1'))))
await no('休憩の終わりを押し直す', withCard(rested1, mine(stamp('breakEnd1'))))
await ok('2回目の休憩', withCard(rested1, mine(stamp('breakStart2'))))
await ok('3回目の休憩', withCard(rested2, mine(stamp('breakStart3'))))
await ok(
  '3回目の休憩を終わる',
  withCard({ ...rested2, breakStart3: hoursAgo(1) }, mine(stamp('breakEnd3'))),
)
await no('退勤の時刻を自分で決める', withCard({}, mine({ outAt: hoursAgo(-2) })))
await no('出勤の時刻を書き換える', withCard({}, mine({ inAt: hoursAgo(8) })))
await no('他人が退勤を押す', withCard({}, upd(O, cardId('me'), stamp('outAt'))))
await ok('休憩なしで退勤する', withCard({}, mine(stamp('outAt'))))
await ok('休憩のあとに退勤する', withCard(rested1, mine(stamp('outAt'))))
await no('退勤を押し直す', withCard(left, mine(stamp('outAt'))))
await no('退勤のあとに休憩する', withCard(left, mine(stamp('breakStart1'))))
await ok('日付をまたいで退勤する', withCard({ inAt: hoursAgo(15) }, mine(stamp('outAt'))))
await no('16時間を過ぎて退勤する', withCard({ inAt: hoursAgo(17) }, mine(stamp('outAt'))))
await ok('修正を頼む', withCard(left, mine({ fixRequest: '18時でした' })))
await no('長すぎる修正の依頼', withCard(left, mine({ fixRequest: 'x'.repeat(301) })))
await no(
  '他人の記録に修正を頼む',
  withCard(left, upd(O, cardId('me'), { fixRequest: 'x' })),
)
await no('他人の勤怠を見る', withCard({}, get(O, cardId('me'))))
await no('全員の勤怠を見る', withCard({}, () => getDocs(collection(M, 'timecards'))))
await ok(
  '自分の勤怠を見る',
  withCard({}, () =>
    getDocs(query(collection(M, 'timecards'), where('castId', '==', 'me'))),
  ),
)
await no('自分の勤怠を消す', withCard({}, del(M, cardId('me'))))
await ok(
  '運営が月の勤怠を見る',
  withCard({}, () =>
    getDocs(query(collection(R, 'timecards'), where('date', '>=', '2020-01-01'))),
  ),
)
await ok('運営が時刻を直す', withCard({}, upd(R, cardId('me'), left)))
await no('停止中の運営が時刻を直す', withCard({}, upd(P, cardId('me'), left)))
await ok('運営が記録を消す', withCard({}, del(R, cardId('me'))))

// 写真
const jpg = new Uint8Array([1, 2, 3])
const put =
  (c, path, contentType = 'image/jpeg') =>
  () =>
    uploadBytes(ref(c.storage(), path), jpg, { contentType })
await ok('写真を付ける', put(me, 'evidence/me/r1/a.jpg'))
await no('承認待ちが写真を置く', put(waiting, 'evidence/wait/r1/a.jpg'))
await no('他人の場所に写真を置く', put(other, 'evidence/me/r1/b.jpg'))
await no('写真以外を置く', put(me, 'evidence/me/r1/b.html', 'text/html'))
await ok('到着の写真を送る', put(me, 'arrival/me/c1/a.jpg'))
await no('到着の写真を差し替える', put(me, 'arrival/me/c1/a.jpg'))
await no('到着の写真を自分で消す', () =>
  deleteObject(ref(me.storage(), 'arrival/me/c1/a.jpg')),
)
await no('他人の到着の写真を見る', () =>
  getBytes(ref(other.storage(), 'arrival/me/c1/a.jpg')),
)
await no('他人の場所に到着の写真を置く', put(other, 'arrival/me/c1/b.jpg'))
await no('承認待ちが到着の写真を置く', put(waiting, 'arrival/wait/c1/a.jpg'))
await ok('運営が到着の写真を見る', () =>
  getBytes(ref(reviewer.storage(), 'arrival/me/c1/a.jpg')),
)
await ok('運営が到着の写真を消す', () =>
  deleteObject(ref(reviewer.storage(), 'arrival/me/c1/a.jpg')),
)
await no('他人の写真を見る', () =>
  getBytes(ref(other.storage(), 'evidence/me/r1/a.jpg')),
)
await ok('自分の写真を見る', () =>
  getBytes(ref(me.storage(), 'evidence/me/r1/a.jpg')),
)
await ok('運営が写真を見る', () =>
  getBytes(ref(reviewer.storage(), 'evidence/me/r1/a.jpg')),
)
await no('停止中の運営が写真を見る', () =>
  getBytes(ref(paused.storage(), 'evidence/me/r1/a.jpg')),
)
await env.withSecurityRulesDisabled((c) =>
  uploadBytes(ref(c.storage(), 'evidence/me/done/a.jpg'), jpg, {
    contentType: 'image/jpeg',
  }),
)
await no('承認後に写真を消す', () =>
  deleteObject(ref(me.storage(), 'evidence/me/done/a.jpg')),
)
await ok('承認待ちの写真を消す', () =>
  deleteObject(ref(me.storage(), 'evidence/me/r1/a.jpg')),
)

await env.cleanup()
for (const f of failures) console.error(`✗ ${f}`)
console.log(`${passed}件成功、${failures.length}件失敗`)
process.exit(failures.length ? 1 : 0)
