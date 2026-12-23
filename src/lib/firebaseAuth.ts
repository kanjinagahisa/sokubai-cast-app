import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type Unsubscribe,
  type User,
} from 'firebase/auth'
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore'
import type { AuthUserProfile, UserRole } from '../types'
import { isFirebaseConfigured, requireAuth, requireDb } from './firebase'

const googleProvider = new GoogleAuthProvider()

/** 新規登録フォームの表示名。登録した直後のログイン通知は名前が付く前に届くので、ここで渡す */
let signUpName = ''

/** ログイン済みの人のプロフィールを読み直す。subscribeAuth が入れる */
let reloadProfile: (() => void) | null = null

/** 同じ人がもう一度ログインすると onAuthStateChanged は届かないので、自分で読み直す
 *  （1回目に通信が切れて、プロフィールを読めなかったとき） */
async function signInAndLoad(signIn: () => Promise<unknown>): Promise<void> {
  const before = requireAuth().currentUser?.uid
  await signIn()
  if (before && before === requireAuth().currentUser?.uid) reloadProfile?.()
}

const AUTH_ERRORS: Record<string, string> = {
  'auth/popup-closed-by-user':
    'Googleの画面が途中で閉じました。もう一度押してください。',
  'auth/cancelled-popup-request':
    'Googleの画面が途中で閉じました。もう一度押してください。',
  'auth/popup-blocked':
    'Googleの画面を開けませんでした。ブラウザのポップアップを許可して、もう一度押してください。',
  'auth/network-request-failed':
    '通信できませんでした。電波を確認して、もう一度お試しください。',
  'auth/invalid-credential': 'メールかパスワードが違います。',
  'auth/wrong-password': 'メールかパスワードが違います。',
  'auth/user-not-found': 'メールかパスワードが違います。',
  'auth/invalid-email': 'メールアドレスの形が正しくありません。',
  'auth/email-already-in-use':
    'このメールは登録済みです。「ログイン」から入ってください。',
  'auth/weak-password': 'パスワードは6文字以上にしてください。',
  'auth/too-many-requests':
    '何度も失敗したため、一時的に止めています。少し待ってからお試しください。',
}

export function authErrorMessage(err: unknown): string {
  const code = (err as { code?: string }).code ?? ''
  return (
    AUTH_ERRORS[code] ??
    `ログインできませんでした。もう一度お試しください。${code ? `（${code}）` : ''}`
  )
}

/** 運営かどうかは admins/{メールアドレス} で決まる（firestore.rules と同じ判定） */
async function resolveRole(user: User): Promise<UserRole> {
  if (!user.email || !user.emailVerified) return 'cast'
  const snap = await getDoc(
    doc(requireDb(), 'admins', user.email.toLowerCase()),
  )
  return snap.exists() && snap.data().active === true ? 'admin' : 'cast'
}

export async function ensureUserProfile(user: User): Promise<AuthUserProfile> {
  const ref = doc(requireDb(), 'users', user.uid)
  const [snap, role] = await Promise.all([getDoc(ref), resolveRole(user)])
  const email = user.email ?? ''
  const createdAt =
    (snap.data()?.createdAt as string | undefined) ?? new Date().toISOString()
  // Googleの表示名は本名のことが多いので、ほかの人に見えるアバター名には使わない
  const googleName = signUpName ? '' : (user.displayName?.trim() ?? '')

  if (!snap.exists()) {
    await setDoc(ref, {
      email,
      realName: googleName.slice(0, 60),
      phone: '',
      createdAt,
      updatedAt: serverTimestamp(),
    })
  }
  return {
    uid: user.uid,
    email,
    displayName: signUpName || user.displayName?.trim() || email,
    avatarName: signUpName,
    role,
    createdAt,
  }
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string,
): Promise<void> {
  signUpName = displayName.trim().slice(0, 20)
  try {
    const cred = await createUserWithEmailAndPassword(
      requireAuth(),
      email.trim(),
      password,
    )
    if (signUpName) await updateProfile(cred.user, { displayName: signUpName })
  } catch (err) {
    signUpName = ''
    throw err
  }
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<void> {
  signUpName = ''
  await signInAndLoad(() =>
    signInWithEmailAndPassword(requireAuth(), email.trim(), password),
  )
}

export async function signInWithGoogle(): Promise<void> {
  signUpName = ''
  await signInAndLoad(() => signInWithPopup(requireAuth(), googleProvider))
}

export async function signOut(): Promise<void> {
  if (!isFirebaseConfigured) return
  await firebaseSignOut(requireAuth())
}

export function subscribeAuth(
  /** ログインした人のプロフィールを渡す。画面に反映できるまで待つ */
  onChange: (profile: AuthUserProfile | null) => void | Promise<void>,
  /** ログインはできて、プロフィールを読み始めたとき */
  onLoading: () => void,
  onError: (message: string) => void,
): Unsubscribe {
  if (!isFirebaseConfigured) {
    void onChange(null)
    return () => undefined
  }
  const auth = requireAuth()
  async function load(user: User | null) {
    try {
      if (!user) {
        await onChange(null)
        return
      }
      onLoading()
      await onChange(await ensureUserProfile(user))
    } catch {
      // ログインしたままにする。もう一度ログインを押すと signInAndLoad が読み直す
      onError(
        'ログインはできましたが、データを読み込めませんでした。電波を確認して、もう一度ログインしてください。',
      )
    }
  }
  reloadProfile = () => void load(auth.currentUser)
  const unsub = onAuthStateChanged(auth, (user) => void load(user))
  return () => {
    reloadProfile = null
    unsub()
  }
}
