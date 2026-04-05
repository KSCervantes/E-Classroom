import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { useFirebaseApp } from '~/utils/firebase'
import type { Assignment, AssignmentKind } from '~/types'

export const useAssignments = () => {
  const { db } = useFirebaseApp()

  const isAssignmentVisibleToStudents = (assignment: Assignment) => {
    const status = assignment.status || 'published'

    if (status === 'draft') return false

    if (status === 'scheduled') {
      if (!assignment.publishAt?.toDate) return false
      return assignment.publishAt.toDate().getTime() <= Date.now()
    }

    return true
  }

  const createAssignment = async (
    classId: string,
    data: {
      title: string
      description: string
      type: 'assignment' | 'activity' | 'exam'
      kind?: AssignmentKind | null
      status?: 'published' | 'draft' | 'scheduled' | null
      publishAt?: Date | null
      topicId?: string | null
      questionType?: 'short-answer' | 'multiple-choice' | null
      studentsCanReply?: boolean | null
      studentsCanEditAnswer?: boolean | null
      dueDate?: Date | null
      maxPoints?: number | null
      attachmentURLs: string[]
      createdBy: string
    }
  ): Promise<Assignment> => {
    const docRef = await addDoc(collection(db, 'classes', classId, 'assignments'), {
      classId,
      title: data.title,
      description: data.description,
      type: data.type,
      kind: data.kind || null,
      status: data.status || 'published',
      publishAt: data.publishAt ? Timestamp.fromDate(data.publishAt) : null,
      topicId: data.topicId || null,
      questionType: data.questionType || null,
      studentsCanReply: data.studentsCanReply ?? null,
      studentsCanEditAnswer: data.studentsCanEditAnswer ?? null,
      dueDate: data.dueDate ? Timestamp.fromDate(data.dueDate) : null,
      maxPoints: data.maxPoints ?? null,
      attachmentURLs: data.attachmentURLs,
      createdBy: data.createdBy,
      createdAt: serverTimestamp(),
    })
    return { id: docRef.id, classId, ...data, createdAt: null as any } as unknown as Assignment
  }

  const getAssignments = async (
    classId: string,
    options?: { includeHidden?: boolean },
  ): Promise<Assignment[]> => {
    const q = query(
      collection(db, 'classes', classId, 'assignments'),
      orderBy('createdAt', 'desc')
    )
    const snap = await getDocs(q)
    const assignments = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Assignment)

    if (options?.includeHidden) {
      return assignments
    }

    return assignments.filter(isAssignmentVisibleToStudents)
  }

  const getAssignment = async (
    classId: string,
    assignmentId: string,
    options?: { includeHidden?: boolean },
  ): Promise<Assignment | null> => {
    const snap = await getDoc(doc(db, 'classes', classId, 'assignments', assignmentId))
    if (snap.exists()) {
      const assignment = { id: snap.id, ...snap.data() } as Assignment

      if (!options?.includeHidden && !isAssignmentVisibleToStudents(assignment)) {
        return null
      }

      return assignment
    }
    return null
  }

  const updateAssignment = async (classId: string, assignmentId: string, data: Partial<Assignment>) => {
    await updateDoc(doc(db, 'classes', classId, 'assignments', assignmentId), data)
  }

  const deleteAssignment = async (classId: string, assignmentId: string) => {
    await deleteDoc(doc(db, 'classes', classId, 'assignments', assignmentId))
  }

  return { createAssignment, getAssignments, getAssignment, updateAssignment, deleteAssignment }
}
