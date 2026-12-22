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
import { DEFAULT_SETTINGS } from './ranks'
import { isFirebaseConfigured, requireAuth, requireDb } from './firebase'

const googleProvider = new GoogleAuthProvider()

function adminEmails(): string[] {
  return DEFAULT_SETTINGS.adminUsers
    .filter((u) => u.active)
    .map((u) => u.email.toLowerCase())
}

export function resolveRoleForEmail(email: string): UserRole {
  return adminEmails().includes(email.trim().toLowerCase()) ? 'admin' : 'cast'
}

export async function ensureUserProfile(user: User): Promise<AuthUserProfile> {
  const db = requireDb()
  const ref = doc(db, 'users', user.uid)
  const snap = await getDoc(ref)
  const email = user.email ?? ''
  const displayName =
    user.displayName?.trim() || email.split('@')[0] || 'キャスト'

  if (snap.exists()) {
    const data = snap.data()
    return {
      uid: user.uid,
      email: (data.email as string) || email,
      displayName: (data.displayName as string) || displayName,
      role: (data.role as UserRole) || 'cast',
      createdAt: (data.createdAt as string) || new Date().toISOString(),
    }
  }

  const role = resolveRoleForEmail(email)
  const profile: AuthUserProfile = {
    uid: user.uid,
    email,
    displayName,
    role,
    createdAt: new Date().toISOString(),
  }
  await setDoc(ref, {
    email: profile.email,
    displayName: profile.displayName,
    role: profile.role,
    createdAt: profile.createdAt,
    updatedAt: serverTimestamp(),
  })
  return profile
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string,
): Promise<AuthUserProfile> {
  const auth = requireAuth()
  const cred = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  )
  const name = displayName.trim() || email.split('@')[0]
  await updateProfile(cred.user, { displayName: name })
  return ensureUserProfile(cred.user)
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<AuthUserProfile> {
  const auth = requireAuth()
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password)
  return ensureUserProfile(cred.user)
}

export async function signInWithGoogle(): Promise<AuthUserProfile> {
  const auth = requireAuth()
  const cred = await signInWithPopup(auth, googleProvider)
  return ensureUserProfile(cred.user)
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
