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
  await signInWithEmailAndPassword(requireAuth(), email.trim(), password)
}

export async function signInWithGoogle(): Promise<void> {
  signUpName = ''
  await signInWithPopup(requireAuth(), googleProvider)
}

export async function signOut(): Promise<void> {
  if (!isFirebaseConfigured) return
  await firebaseSignOut(requireAuth())
}

export function subscribeAuth(
  onChange: (profile: AuthUserProfile | null) => void,
  onError?: (message: string) => void,
): Unsubscribe {
  if (!isFirebaseConfigured) {
    onChange(null)
    return () => undefined
  }
  const auth = requireAuth()
  return onAuthStateChanged(auth, async (user) => {
    try {
      if (!user) {
        onChange(null)
        return
      }
      const profile = await ensureUserProfile(user)
      onChange(profile)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : '認証状態の取得に失敗しました'
      onError?.(message)
      onChange(null)
    }
  })
}
