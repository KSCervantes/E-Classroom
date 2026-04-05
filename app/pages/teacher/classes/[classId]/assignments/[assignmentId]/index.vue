<script setup lang="ts">
import type { Assignment } from '~/types'
import { formatDateTime } from '~/utils/dateFormat'
import {
  getAssignmentBadgeColor,
  getAssignmentBadgeLabel,
  supportsAssignmentSubmissions,
} from '~/utils/assignmentKinds'

definePageMeta({ layout: 'teacher', middleware: ['auth', 'teacher-only'] })

const route = useRoute()
const classId = route.params.classId as string
const assignmentId = route.params.assignmentId as string

const { getAssignment } = useAssignments()
const assignment = ref<Assignment | null>(null)
const loading = ref(true)

onMounted(async () => {
  assignment.value = await getAssignment(classId, assignmentId, { includeHidden: true })
  loading.value = false
})

const assignmentMeta = computed(() => {
  if (!assignment.value) return []

  const parts: string[] = []

  if (assignment.value.dueDate) {
    parts.push(`Due: ${formatDateTime(assignment.value.dueDate)}`)
  }

  if (typeof assignment.value.maxPoints === 'number' && assignment.value.maxPoints > 0) {
    parts.push(`${assignment.value.maxPoints} points`)
  }

  return parts
})
</script>

<template>
  <div v-if="loading" class="flex justify-center py-12">
    <UiAppLoadingSpinner />
  </div>
  <div v-else-if="assignment" class="max-w-3xl">
    <div class="flex items-center gap-3 mb-6">
      <NuxtLink :to="`/teacher/classes/${classId}/classwork`" class="text-gray-400 hover:text-gray-600">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </NuxtLink>
      <h1 class="text-2xl font-bold text-gray-900">{{ assignment.title }}</h1>
      <UiAppBadge :color="getAssignmentBadgeColor(assignment)">{{ getAssignmentBadgeLabel(assignment) }}</UiAppBadge>
    </div>

    <UiAppCard class="mb-6">
      <div class="space-y-4">
        <div v-if="assignmentMeta.length > 0" class="flex items-center gap-6 text-sm text-gray-500">
          <span v-for="item in assignmentMeta" :key="item">{{ item }}</span>
        </div>
        <div class="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
          {{ assignment.description }}
        </div>
        <div v-if="assignment.attachmentURLs?.length" class="flex flex-wrap gap-2">
          <a
            v-for="(url, i) in assignment.attachmentURLs"
            :key="i"
            :href="url"
            target="_blank"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm hover:bg-blue-100"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Attachment {{ i + 1 }}
          </a>
        </div>
      </div>
    </UiAppCard>

    <NuxtLink
      v-if="supportsAssignmentSubmissions(assignment)"
      :to="`/teacher/classes/${classId}/assignments/${assignmentId}/submissions`"
    >
      <UiAppButton>View Submissions</UiAppButton>
    </NuxtLink>
  </div>
</template>
