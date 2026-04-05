<script setup lang="ts">
import type { Assignment } from '~/types'
import { formatDate, formatDateTime } from '~/utils/dateFormat'
import { getAssignmentBadgeColor, getAssignmentBadgeLabel } from '~/utils/assignmentKinds'

const props = defineProps<{
  assignments: Assignment[]
  classId: string
  role: 'teacher' | 'student'
  emptyTitle: string
  emptyDescription: string
  emptyActionTo?: string
  emptyActionLabel?: string
}>()

const assignmentLink = (assignmentId: string) => (
  props.role === 'teacher'
    ? `/teacher/classes/${props.classId}/assignments/${assignmentId}`
    : `/student/classes/${props.classId}/assignments/${assignmentId}`
)

const assignmentMeta = (assignment: Assignment) => {
  const parts: string[] = []

  if (assignment.dueDate) {
    parts.push(`Due: ${formatDate(assignment.dueDate)}`)
  }

  if (typeof assignment.maxPoints === 'number' && assignment.maxPoints > 0) {
    parts.push(`${assignment.maxPoints} points`)
  }

  return parts.join(' · ')
}

const assignmentStatusMeta = (assignment: Assignment) => {
  if (props.role !== 'teacher') return ''

  if (assignment.status === 'draft') {
    return 'Draft'
  }

  if (assignment.status === 'scheduled' && assignment.publishAt?.toDate) {
    return `Scheduled: ${formatDateTime(assignment.publishAt)}`
  }

  return ''
}
</script>

<template>
  <div v-if="assignments.length === 0" class="text-center py-8 text-gray-500">
    <h3 class="text-lg font-medium text-gray-900">{{ emptyTitle }}</h3>
    <p class="mt-1">{{ emptyDescription }}</p>
    <NuxtLink
      v-if="emptyActionTo && emptyActionLabel"
      :to="emptyActionTo"
      class="mt-4 inline-block"
    >
      <UiAppButton>{{ emptyActionLabel }}</UiAppButton>
    </NuxtLink>
  </div>
  <div v-else class="space-y-3">
    <NuxtLink
      v-for="assignment in assignments"
      :key="assignment.id"
      :to="assignmentLink(assignment.id)"
      class="block"
    >
      <UiAppCard>
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <p class="font-medium text-gray-900">{{ assignment.title }}</p>
              <p v-if="assignmentMeta(assignment)" class="text-sm text-gray-500">{{ assignmentMeta(assignment) }}</p>
              <p v-if="assignmentStatusMeta(assignment)" class="text-xs font-medium uppercase tracking-[0.18em] text-amber-600">
                {{ assignmentStatusMeta(assignment) }}
              </p>
            </div>
          </div>
          <UiAppBadge :color="getAssignmentBadgeColor(assignment)">{{ getAssignmentBadgeLabel(assignment) }}</UiAppBadge>
        </div>
      </UiAppCard>
    </NuxtLink>
  </div>
</template>
