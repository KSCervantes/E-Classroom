import { doc, onSnapshot } from 'firebase/firestore'
import { useFirebaseApp } from '~/utils/firebase'

export const useMeeting = () => {
  const { updateMeetingStatus } = useClasses()
  const meetingActive = ref(false)
  const meetingRoomName = ref<string | null>(null)
  let unsubscribe: (() => void) | null = null

  const generateRoomName = (classId: string): string => {
    return `eduroom-${classId}-${Date.now()}`
  }

  const startMeeting = async (classId: string, preferredRoomName?: string | null) => {
    const roomName = preferredRoomName || generateRoomName(classId)
    await updateMeetingStatus(classId, true, roomName)
    meetingActive.value = true
    meetingRoomName.value = roomName
    return roomName
  }

  const endMeeting = async (classId: string) => {
    await updateMeetingStatus(classId, false)
    meetingActive.value = false
    meetingRoomName.value = null
  }

  const subscribeMeetingStatus = (classId: string) => {
    const { db } = useFirebaseApp()

    unsubscribe = onSnapshot(doc(db, 'classes', classId), (snap) => {
      if (snap.exists()) {
        const data = snap.data()
        meetingActive.value = data.meetingActive || false
        meetingRoomName.value = data.meetingRoomName || null
      }
    })

    return () => {
      if (unsubscribe) {
        unsubscribe()
        unsubscribe = null
      }
    }
  }

  const cleanup = () => {
    if (unsubscribe) {
      unsubscribe()
      unsubscribe = null
    }
  }

  return {
    meetingActive,
    meetingRoomName,
    startMeeting,
    endMeeting,
    subscribeMeetingStatus,
    cleanup,
  }
}
