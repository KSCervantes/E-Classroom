import type { Class } from '~/types'

export interface ClassSubjectGroup {
  key: string
  label: string
  classes: Class[]
}

const normalizeSubject = (subject?: string | null) => {
  const trimmed = subject?.trim()
  return trimmed && trimmed.length > 0 ? trimmed : 'No subject'
}

export const groupClassesBySubject = (classes: Class[]) => {
  const groups = new Map<string, ClassSubjectGroup>()

  for (const classData of classes) {
    const label = normalizeSubject(classData.subject)
    const existing = groups.get(label)

    if (existing) {
      existing.classes.push(classData)
      continue
    }

    groups.set(label, {
      key: label.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      label,
      classes: [classData],
    })
  }

  return Array.from(groups.values()).sort((a, b) => {
    if (a.label === 'No subject') return 1
    if (b.label === 'No subject') return -1
    return a.label.localeCompare(b.label)
  })
}
