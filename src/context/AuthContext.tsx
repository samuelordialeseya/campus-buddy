import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { getDb, getFirebaseAuth } from '../lib/firebase'
import { AuthStateContext, type AuthContextValue } from './firebaseAuthContext'

async function ensureUserDoc(uid: string, email: string | null, displayName: string) {
  const db = getDb()
  const ref = doc(db, 'users', uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) {
    await setDoc(ref, {
      displayName,
      email: email ?? '',
      studyHoursThisWeek: 0,
      aiQueriesUsed: 0,
      createdAt: new Date().toISOString(),
    })
  } else {
    await setDoc(
      ref,
      {
        email: email ?? snap.data()?.email ?? '',
        displayName: displayName || snap.data()?.displayName || 'Student',
      },
      { merge: true },
    )
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthContextValue['user']>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    const auth = getFirebaseAuth()
    return onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
  }, [])

  const clearError = useCallback(() => setAuthError(null), [])

  const signIn = useCallback(async (email: string, password: string) => {
    setAuthError(null)
    try {
      await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Sign in failed'
      setAuthError(msg)
    }
  }, [])

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    setAuthError(null)
    try {
      const auth = getFirebaseAuth()
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
      const name = displayName.trim() || email.split('@')[0] || 'Student'
      await updateProfile(cred.user, { displayName: name })
      await ensureUserDoc(cred.user.uid, cred.user.email, name)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Could not create account'
      setAuthError(msg)
    }
  }, [])

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null)
    try {
      const cred = await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider())
      const name =
        cred.user.displayName || cred.user.email?.split('@')[0] || 'Student'
      await ensureUserDoc(cred.user.uid, cred.user.email, name)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Google sign-in failed'
      setAuthError(msg)
    }
  }, [])

  const signOut = useCallback(async () => {
    setAuthError(null)
    await firebaseSignOut(getFirebaseAuth())
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      authError,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      clearError,
    }),
    [user, loading, authError, signIn, signUp, signInWithGoogle, signOut, clearError],
  )

  return <AuthStateContext.Provider value={value}>{children}</AuthStateContext.Provider>
}
