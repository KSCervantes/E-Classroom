import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  deleteUser,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { getFirebaseErrorMessage } from '~/utils/firebaseError'
import { useFirebaseApp } from '~/utils/firebase'
import type { User } from '~/types'

let authReadyPromise: Promise<void> | null = null
let resolveAuthReady: (() => void) | null = null
let authListenerInitialized = false

const getAuthReadyPromise = (isReady: boolean) => {
  if (isReady) {
    return Promise.resolve()
  }

  if (!authReadyPromise) {
    authReadyPromise = new Promise<void>((resolve) => {
      resolveAuthReady = resolve
    })
  }

  return authReadyPromise
}

const resolveAuthState = () => {
  if (resolveAuthReady) {
    resolveAuthReady()
    resolveAuthReady = null
  }
}

export const useAuth = () => {
  const currentUser = useState<User | null>('auth-user', () => null)
  const authInitialized = useState<boolean>('auth-initialized', () => false)
  const loading = useState<boolean>('auth-loading', () => false)
  const error = useState<string | null>('auth-error', () => null)

  const waitForAuth = () => getAuthReadyPromise(authInitialized.value)

  const loadUserProfile = async (uid: string) => {
    const { db } = useFirebaseApp()
    const userDoc = await getDoc(doc(db, 'users', uid))

    if (!userDoc.exists()) {
      throw new Error(
        'Missing user profile in Firestore. If signup failed earlier, create the account again after deploying the Firebase rules.'
      )
    }

    return { uid, ...userDoc.data() } as User
  }

  const initAuth = () => {
    if (authListenerInitialized) {
      return
    }

    authListenerInitialized = true
    const { auth } = useFirebaseApp()

    onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          currentUser.value = await loadUserProfile(firebaseUser.uid)
        } else {
          currentUser.value = null
        }
      } catch (e: any) {
        currentUser.value = null
        error.value = getFirebaseErrorMessage(e, 'Failed to load auth state')
        await signOut(auth).catch(() => {})
      } finally {
        authInitialized.value = true
        resolveAuthState()
      }
    })
  }

  const login = async (email: string, password: string) => {
    const { auth } = useFirebaseApp()
    loading.value = true
    error.value = null
    try {
      const result = await signInWithEmailAndPassword(auth, email, password)
      try {
        currentUser.value = await loadUserProfile(result.user.uid)
        return currentUser.value
      } catch (e) {
        currentUser.value = null
        await signOut(auth).catch(() => {})
        throw e
      }
    } catch (e: any) {
      error.value = getFirebaseErrorMessage(e, 'Login failed')
      throw e
    } finally {
      loading.value = false
    }
  }

  const signup = async (email: string, password: string, displayName: string, role: 'teacher' | 'student') => {
    const { auth } = useFirebaseApp()
    loading.value = true
    error.value = null
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password)
      try {
        await updateProfile(result.user, { displayName })

        const { createUserProfile } = useUser()
        const userProfile = await createUserProfile(result.user.uid, {
          email,
          displayName,
          role,
        })
        currentUser.value = userProfile
        return userProfile
      } catch (e) {
        currentUser.value = null
        await deleteUser(result.user).catch(async () => {
          await signOut(auth).catch(() => {})
        })
        throw e
      }
    } catch (e: any) {
      error.value = getFirebaseErrorMessage(e, 'Signup failed')
      throw e
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    const { auth } = useFirebaseApp()
    await signOut(auth)
    currentUser.value = null
    await navigateTo('/login')
  }

  return {
    currentUser,
    authInitialized,
    loading,
    error,
    initAuth,
    waitForAuth,
    login,
    signup,
    logout,
  }
}
