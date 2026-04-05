import type { Assignment, AssignmentKind } from '~/types'

export interface AssignmentKindConfig {
  kind: AssignmentKind
  label: string
  menuLabel: string
  iconPath: string
  storedType: Assignment['type']
  requiresDueDate: boolean
  requiresPoints: boolean
  supportsAttachments: boolean
  supportsSubmissions: boolean
}

export const ASSIGNMENT_KIND_CONFIGS: AssignmentKindConfig[] = [
  {
    kind: 'assignment',
    label: 'Assignment',
    menuLabel: 'Assignment',
    iconPath: 'M9 2.25H6.75A2.25 2.25 0 004.5 4.5v15A2.25 2.25 0 006.75 21.75h10.5A2.25 2.25 0 0019.5 19.5v-15a2.25 2.25 0 00-2.25-2.25H15m-6 0A2.25 2.25 0 0011.25 4.5h1.5A2.25 2.25 0 0015 2.25m-6 0A2.25 2.25 0 0111.25 4.5h1.5A2.25 2.25 0 0115 2.25m-6 6h6m-6 4.5h6m-6 4.5h3',
    storedType: 'assignment',
    requiresDueDate: true,
    requiresPoints: true,
    supportsAttachments: true,
    supportsSubmissions: true,
  },
  {
    kind: 'quiz-assignment',
    label: 'Quiz assignment',
    menuLabel: 'Quiz assignment',
    iconPath: 'M9 2.25H6.75A2.25 2.25 0 004.5 4.5v15A2.25 2.25 0 006.75 21.75h10.5A2.25 2.25 0 0019.5 19.5v-15a2.25 2.25 0 00-2.25-2.25H15m-6 0A2.25 2.25 0 0011.25 4.5h1.5A2.25 2.25 0 0015 2.25m-6 0A2.25 2.25 0 0111.25 4.5h1.5A2.25 2.25 0 0115 2.25m-4.5 7.5l1.5 1.5 3-3m-4.5 6h6',
    storedType: 'exam',
    requiresDueDate: true,
    requiresPoints: true,
    supportsAttachments: true,
    supportsSubmissions: true,
  },
  {
    kind: 'question',
    label: 'Question',
    menuLabel: 'Question',
    iconPath: 'M12 18h.008v.008H12V18zm-3.75-9a3.75 3.75 0 117.034 1.83c-.445.853-1.08 1.37-1.638 1.794-.625.474-1.146.87-1.146 1.626V15m-6-10.5A2.25 2.25 0 018.75 2.25h6.5A2.25 2.25 0 0117.5 4.5v15a2.25 2.25 0 01-2.25 2.25h-6.5A2.25 2.25 0 016.5 19.5v-15z',
    storedType: 'activity',
    requiresDueDate: true,
    requiresPoints: true,
    supportsAttachments: true,
    supportsSubmissions: true,
  },
  {
    kind: 'material',
    label: 'Material',
    menuLabel: 'Material',
    iconPath: 'M7.5 3.75A2.25 2.25 0 005.25 6v12A2.25 2.25 0 007.5 20.25h9A2.25 2.25 0 0018.75 18V9.31a2.25 2.25 0 00-.659-1.591l-3.06-3.06A2.25 2.25 0 0013.44 4H7.5zm5.25 1.5v3.75h3.75',
    storedType: 'activity',
    requiresDueDate: false,
    requiresPoints: false,
    supportsAttachments: true,
    supportsSubmissions: false,
  },
  {
    kind: 'topic',
    label: 'Topic',
    menuLabel: 'Topic',
    iconPath: 'M3.75 6.75A2.25 2.25 0 016 4.5h12A2.25 2.25 0 0120.25 6.75v2.5A2.25 2.25 0 0118 11.5H6a2.25 2.25 0 01-2.25-2.25v-2.5zm0 8A2.25 2.25 0 016 12.5h12a2.25 2.25 0 012.25 2.25v2.5A2.25 2.25 0 0118 19.5H6a2.25 2.25 0 01-2.25-2.25v-2.5z',
    storedType: 'activity',
    requiresDueDate: false,
    requiresPoints: false,
    supportsAttachments: false,
    supportsSubmissions: false,
  },
]

const LEGACY_KIND_FROM_TYPE: Record<Assignment['type'], AssignmentKind> = {
  assignment: 'assignment',
  activity: 'question',
  exam: 'quiz-assignment',
}

export const getAssignmentKindConfig = (kind: AssignmentKind) =>
  ASSIGNMENT_KIND_CONFIGS.find((item) => item.kind === kind) || ASSIGNMENT_KIND_CONFIGS[0]

export const getAssignmentKind = (assignment: Pick<Assignment, 'kind' | 'type'>): AssignmentKind =>
  assignment.kind || LEGACY_KIND_FROM_TYPE[assignment.type] || 'assignment'

export const getAssignmentBadgeLabel = (assignment: Pick<Assignment, 'kind' | 'type'>) =>
  getAssignmentKindConfig(getAssignmentKind(assignment)).label

export const getAssignmentBadgeColor = (assignment: Pick<Assignment, 'kind' | 'type'>) => {
  const kind = getAssignmentKind(assignment)

  switch (kind) {
    case 'assignment':
      return 'blue'
    case 'quiz-assignment':
      return 'red'
    case 'question':
      return 'green'
    case 'material':
      return 'gray'
    case 'topic':
      return 'yellow'
    default:
      return 'gray'
  }
}

export const supportsAssignmentSubmissions = (assignment: Pick<Assignment, 'kind' | 'type'>) =>
  getAssignmentKindConfig(getAssignmentKind(assignment)).supportsSubmissions
