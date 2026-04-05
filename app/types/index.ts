import type { Timestamp } from 'firebase/firestore'

export type AssignmentKind =
  | 'assignment'
  | 'quiz-assignment'
  | 'question'
  | 'material'
  | 'topic'

export interface User {
  uid: string
  email: string
  displayName: string
  role: 'teacher' | 'student'
  photoURL?: string
  createdAt: Timestamp
}

export interface Class {
  id: string
  name: string
  description: string
  section?: string
  subject?: string
  teacherId: string
  teacherName: string
  classCode: string
  studentIds: string[]
  coverColor: string
  coverThemeId?: string
  coverImageURL?: string | null
  coverImagePath?: string | null
  createdAt: Timestamp
  meetingActive: boolean
  meetingRoomName?: string
}

export interface Assignment {
  id: string
  classId: string
  title: string
  description: string
  type: 'assignment' | 'activity' | 'exam'
  kind?: AssignmentKind | null
  status?: 'published' | 'draft' | 'scheduled' | null
  publishAt?: Timestamp | null
  topicId?: string | null
  questionType?: 'short-answer' | 'multiple-choice' | null
  studentsCanReply?: boolean | null
  studentsCanEditAnswer?: boolean | null
  dueDate: Timestamp | null
  maxPoints: number | null
  attachmentURLs: string[]
  createdAt: Timestamp
  createdBy: string
}

export interface Submission {
  id: string
  assignmentId: string
  studentId: string
  studentName: string
  textContent: string
  fileURLs: string[]
  submittedAt: Timestamp
  grade?: number
  feedback?: string
  gradedAt?: Timestamp
  gradedBy?: string
}

export interface ScheduledMeeting {
  id: string
  classId: string
  title: string
  description?: string
  scheduledAt: Timestamp
  duration: number // minutes
  status: 'upcoming' | 'completed' | 'cancelled'
  createdBy: string
  createdAt: Timestamp
}

export interface ChatMessage {
  id: string
  classId: string
  senderId: string
  senderName: string
  senderRole: 'teacher' | 'student'
  content: string
  createdAt: Timestamp
}
