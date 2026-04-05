import {
  collection,
  doc,
  addDoc,
  updateDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { useFirebaseApp } from '~/utils/firebase'
import type { ScheduledMeeting } from '~/types'

export const useScheduledMeetings = () => {
  const { db } = useFirebaseApp()
  const meetings = ref<ScheduledMeeting[]>([])
  let unsubscribe: (() => void) | null = null

  const getScheduledAtMillis = (meeting: ScheduledMeeting) => {
    if (meeting.scheduledAt?.toMillis) {
      return meeting.scheduledAt.toMillis()
    }

    return 0
  }

  const subscribeToMeetings = (classId: string) => {
    if (unsubscribe) {
      unsubscribe()
      unsubscribe = null
    }

    const q = query(
      collection(db, 'classes', classId, 'scheduledMeetings'),
      where('status', '==', 'upcoming'),
    )

    unsubscribe = onSnapshot(q, (snapshot) => {
      meetings.value = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...d.data(),
        }) as ScheduledMeeting)
        .sort((a, b) => getScheduledAtMillis(a) - getScheduledAtMillis(b))
    })
  }

  const scheduleMeeting = async (
    classId: string,
    data: { title: string; description?: string; scheduledAt: Date; duration: number },
    teacherId: string,
  ) => {
    await addDoc(collection(db, 'classes', classId, 'scheduledMeetings'), {
      classId,
      title: data.title,
      description: data.description || '',
      scheduledAt: Timestamp.fromDate(data.scheduledAt),
      duration: data.duration,
      status: 'upcoming',
      createdBy: teacherId,
      createdAt: serverTimestamp(),
    })
  }

  const cancelMeeting = async (classId: string, meetingId: string) => {
    await updateDoc(doc(db, 'classes', classId, 'scheduledMeetings', meetingId), {
      status: 'cancelled',
    })
  }

  const completeMeeting = async (classId: string, meetingId: string) => {
    await updateDoc(doc(db, 'classes', classId, 'scheduledMeetings', meetingId), {
      status: 'completed',
    })
  }

  const cleanup = () => {
    if (unsubscribe) {
      unsubscribe()
      unsubscribe = null
    }
  }

  return {
    meetings,
    subscribeToMeetings,
    scheduleMeeting,
    cancelMeeting,
    completeMeeting,
    cleanup,
  }
}
