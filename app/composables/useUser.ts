import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { useFirebaseApp } from '~/utils/firebase'
import type { User } from '~/types'

export const useUser = () => {
  const createUserProfile = async (
    uid: string,
    data: { email: string; displayName: string; role: 'teacher' | 'student' }
  ): Promise<User> => {
    const { db } = useFirebaseApp()
    const userData = {
      uid,
      email: data.email,
      displayName: data.displayName,
      role: data.role,
      createdAt: serverTimestamp(),
    }
    await setDoc(doc(db, 'users', uid), userData)
    return userData as unknown as User
  }

  const getUserProfile = async (uid: string): Promise<User | null> => {
    const { db } = useFirebaseApp()
    const userDoc = await getDoc(doc(db, 'users', uid))
    if (userDoc.exists()) {
      return { uid, ...userDoc.data() } as User
    }
    return null
  }

  const updateUserProfile = async (uid: string, data: Partial<User>) => {
    const { db } = useFirebaseApp()
    await updateDoc(doc(db, 'users', uid), data)
  }

  return { createUserProfile, getUserProfile, updateUserProfile }
}
