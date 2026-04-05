import {
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { useFirebaseApp } from '~/utils/firebase'
import type { ChatMessage } from '~/types'

export const useChat = () => {
  const { db } = useFirebaseApp()
  const { currentUser } = useAuth()

  const messages = ref<ChatMessage[]>([])
  let unsubscribe: (() => void) | null = null

  const subscribeToMessages = (classId: string) => {
    const q = query(
      collection(db, 'classes', classId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(200)
    )

    unsubscribe = onSnapshot(q, (snapshot) => {
      messages.value = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }) as ChatMessage)
    })

    return () => {
      if (unsubscribe) {
        unsubscribe()
        unsubscribe = null
      }
    }
  }

  const sendMessage = async (classId: string, content: string) => {
    if (!currentUser.value || !content.trim()) return

    await addDoc(collection(db, 'classes', classId, 'messages'), {
      classId,
      senderId: currentUser.value.uid,
      senderName: currentUser.value.displayName,
      senderRole: currentUser.value.role,
      content: content.trim(),
      createdAt: serverTimestamp(),
    })
  }

  const cleanup = () => {
    if (unsubscribe) {
      unsubscribe()
      unsubscribe = null
    }
  }

  return { messages, subscribeToMessages, sendMessage, cleanup }
}
