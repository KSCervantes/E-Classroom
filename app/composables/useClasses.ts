import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore'
import { useFirebaseApp } from '~/utils/firebase'
import { generateClassCode } from '~/utils/classCode'
import type { Class } from '~/types'
import { CLASS_COVER_THEMES } from '~/utils/classCover'

const getCreatedAtMillis = (value: Class['createdAt'] | null | undefined) =>
  typeof value?.toMillis === 'function' ? value.toMillis() : 0

const sortClassesByNewest = (classes: Class[]) =>
  [...classes].sort((a, b) => getCreatedAtMillis(b.createdAt) - getCreatedAtMillis(a.createdAt))

export const useClasses = () => {
  const { db } = useFirebaseApp()

  const createClass = async (data: {
    name: string
    description: string
    section?: string
    subject?: string
    teacherId: string
    teacherName: string
  }): Promise<Class> => {
    const classCode = generateClassCode()
    const coverTheme = CLASS_COVER_THEMES[Math.floor(Math.random() * CLASS_COVER_THEMES.length)]

    const docRef = await addDoc(collection(db, 'classes'), {
      ...data,
      classCode,
      coverColor: coverTheme.fallbackClass,
      coverThemeId: coverTheme.id,
      coverImageURL: null,
      coverImagePath: null,
      studentIds: [],
      meetingActive: false,
      meetingRoomName: null,
      createdAt: serverTimestamp(),
    })

    return {
      id: docRef.id,
      ...data,
      classCode,
      coverColor: coverTheme.fallbackClass,
      coverThemeId: coverTheme.id,
      coverImageURL: null,
      coverImagePath: null,
      studentIds: [],
      meetingActive: false,
      createdAt: null as any,
    } as Class
  }

  const getTeacherClasses = async (teacherId: string): Promise<Class[]> => {
    const q = query(
      collection(db, 'classes'),
      where('teacherId', '==', teacherId)
    )
    const snap = await getDocs(q)
    return sortClassesByNewest(
      snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Class)
    )
  }

  const getStudentClasses = async (studentId: string): Promise<Class[]> => {
    const q = query(
      collection(db, 'classes'),
      where('studentIds', 'array-contains', studentId)
    )
    const snap = await getDocs(q)
    return sortClassesByNewest(
      snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Class)
    )
  }

  const getClass = async (classId: string): Promise<Class | null> => {
    const snap = await getDoc(doc(db, 'classes', classId))
    if (snap.exists()) {
      return { id: snap.id, ...snap.data() } as Class
    }
    return null
  }

  const joinClass = async (classCode: string, studentId: string, studentName: string): Promise<Class | null> => {
    const q = query(collection(db, 'classes'), where('classCode', '==', classCode))
    const snap = await getDocs(q)

    if (snap.empty) return null

    const classDoc = snap.docs[0]
    const classData = classDoc.data()

    if (classData.studentIds?.includes(studentId)) {
      throw new Error('You are already enrolled in this class')
    }

    await updateDoc(doc(db, 'classes', classDoc.id), {
      studentIds: arrayUnion(studentId),
    })

    return { id: classDoc.id, ...classData } as Class
  }

  const removeStudent = async (classId: string, studentId: string) => {
    await updateDoc(doc(db, 'classes', classId), {
      studentIds: arrayRemove(studentId),
    })
  }

  const deleteClass = async (classId: string) => {
    await deleteDoc(doc(db, 'classes', classId))
  }

  const updateMeetingStatus = async (classId: string, active: boolean, roomName?: string) => {
    await updateDoc(doc(db, 'classes', classId), {
      meetingActive: active,
      meetingRoomName: active ? roomName : null,
    })
  }

  const updateClassAppearance = async (
    classId: string,
    data: Pick<Class, 'coverColor' | 'coverThemeId' | 'coverImageURL' | 'coverImagePath'>
  ) => {
    await updateDoc(doc(db, 'classes', classId), data)
  }

  return {
    createClass,
    getTeacherClasses,
    getStudentClasses,
    getClass,
    joinClass,
    removeStudent,
    deleteClass,
    updateMeetingStatus,
    updateClassAppearance,
  }
}
