import {
  collection,
  doc,
  addDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { useFirebaseApp } from '~/utils/firebase'
import type { Submission } from '~/types'

export const useSubmissions = () => {
  const { db } = useFirebaseApp()

  const submitWork = async (
    classId: string,
    assignmentId: string,
    data: {
      studentId: string
      studentName: string
      textContent: string
      fileURLs: string[]
    }
  ): Promise<Submission> => {
    // Check if already submitted
    const existing = await getMySubmission(classId, assignmentId, data.studentId)
    if (existing) {
      throw new Error('You have already submitted this assignment')
    }

    const docRef = await addDoc(
      collection(db, 'classes', classId, 'assignments', assignmentId, 'submissions'),
      {
        assignmentId,
        studentId: data.studentId,
        studentName: data.studentName,
        textContent: data.textContent,
        fileURLs: data.fileURLs,
        submittedAt: serverTimestamp(),
      }
    )
    return { id: docRef.id, ...data, submittedAt: null as any } as unknown as Submission
  }

  const getSubmissions = async (classId: string, assignmentId: string): Promise<Submission[]> => {
    const q = query(
      collection(db, 'classes', classId, 'assignments', assignmentId, 'submissions'),
      orderBy('submittedAt', 'desc')
    )
    const snap = await getDocs(q)
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Submission)
  }

  const getMySubmission = async (
    classId: string,
    assignmentId: string,
    studentId: string
  ): Promise<Submission | null> => {
    const q = query(
      collection(db, 'classes', classId, 'assignments', assignmentId, 'submissions'),
      where('studentId', '==', studentId)
    )
    const snap = await getDocs(q)
    if (snap.empty) return null
    return { id: snap.docs[0].id, ...snap.docs[0].data() } as Submission
  }

  const gradeSubmission = async (
    classId: string,
    assignmentId: string,
    submissionId: string,
    grade: number,
    feedback: string,
    gradedBy: string
  ) => {
    await updateDoc(
      doc(db, 'classes', classId, 'assignments', assignmentId, 'submissions', submissionId),
      {
        grade,
        feedback,
        gradedBy,
        gradedAt: serverTimestamp(),
      }
    )
  }

  return { submitWork, getSubmissions, getMySubmission, gradeSubmission }
}
