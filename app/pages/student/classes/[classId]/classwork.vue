<script setup lang="ts">
import type { Assignment, Class } from '~/types'
import { canJoinScheduledMeeting } from '~/utils/meetingSchedule'
import { formatDate } from '~/utils/dateFormat'
import {
  getAssignmentKind,
  getAssignmentKindConfig,
  supportsAssignmentSubmissions,
} from '~/utils/assignmentKinds'

definePageMeta({ layout: 'student', middleware: ['auth', 'student-only'] })

interface ClassworkGroup {
  id: string
  title: string
  assignments: Assignment[]
}

const route = useRoute()
const classId = route.params.classId as string
const { getClass } = useClasses()
const { getAssignments } = useAssignments()
const { meetingActive, subscribeMeetingStatus, cleanup: meetingCleanup } = useMeeting()
const { meetings: scheduledMeetings, subscribeToMeetings, cleanup: scheduleCleanup } = useScheduledMeetings()

const classData = ref<Class | null>(null)
const assignments = ref<Assignment[]>([])
const loading = ref(true)
const openMenuAssignmentId = ref<string | null>(null)
const expandedAssignmentId = ref<string | null>(null)
const collapsedGroupIds = ref<string[]>([])
const showOnlyYourWork = ref(false)

onMounted(async () => {
  subscribeMeetingStatus(classId)
  subscribeToMeetings(classId)

  const [loadedClass, loadedAssignments] = await Promise.all([
    getClass(classId),
    getAssignments(classId),
  ])

  classData.value = loadedClass
  assignments.value = loadedAssignments
  loading.value = false
})

onMounted(() => {
  if (!import.meta.client) return
  document.addEventListener('mousedown', handleDocumentClick)
})

onUnmounted(() => {
  meetingCleanup()
  scheduleCleanup()

  if (!import.meta.client) return
  document.removeEventListener('mousedown', handleDocumentClick)
})

const joinableScheduledMeeting = computed(() => (
  scheduledMeetings.value.find((meeting) => canJoinScheduledMeeting(meeting)) || null
))

const visibleAssignments = computed(() => {
  const nonTopicAssignments = assignments.value.filter((assignment) => assignment.kind !== 'topic')

  if (!showOnlyYourWork.value) {
    return nonTopicAssignments
  }

  return nonTopicAssignments.filter((assignment) => supportsAssignmentSubmissions(assignment))
})

const topicAssignments = computed(() => (
  assignments.value.filter((assignment) => assignment.kind === 'topic')
))

const classworkGroups = computed<ClassworkGroup[]>(() => {
  const groups: ClassworkGroup[] = []
  const remainingAssignments = [...visibleAssignments.value]

  const noTopicAssignments = remainingAssignments.filter((assignment) => !assignment.topicId)
  if (noTopicAssignments.length > 0) {
    groups.push({
      id: 'no-topic',
      title: 'No topic',
      assignments: noTopicAssignments,
    })
  }

  for (const topic of topicAssignments.value) {
    const groupedAssignments = remainingAssignments.filter((assignment) => assignment.topicId === topic.id)
    if (groupedAssignments.length > 0) {
      groups.push({
        id: topic.id,
        title: topic.title,
        assignments: groupedAssignments,
      })
    }
  }

  return groups
})

watch(classworkGroups, (groups) => {
  const validGroupIds = groups.map((group) => group.id)
  collapsedGroupIds.value = collapsedGroupIds.value.filter((groupId) => validGroupIds.includes(groupId))

  if (
    expandedAssignmentId.value &&
    !groups.some((group) => group.assignments.some((assignment) => assignment.id === expandedAssignmentId.value))
  ) {
    expandedAssignmentId.value = null
  }

  if (
    openMenuAssignmentId.value &&
    !groups.some((group) => group.assignments.some((assignment) => assignment.id === openMenuAssignmentId.value))
  ) {
    openMenuAssignmentId.value = null
  }
}, { immediate: true })

const allGroupsCollapsed = computed(() => (
  classworkGroups.value.length > 0 && collapsedGroupIds.value.length === classworkGroups.value.length
))

const assignmentLink = (assignmentId: string) => `/student/classes/${classId}/assignments/${assignmentId}`

const isGroupCollapsed = (groupId: string) => collapsedGroupIds.value.includes(groupId)

const toggleGroup = (groupId: string) => {
  if (isGroupCollapsed(groupId)) {
    collapsedGroupIds.value = collapsedGroupIds.value.filter((id) => id !== groupId)
    return
  }

  collapsedGroupIds.value.push(groupId)
}

const toggleCollapseAll = () => {
  if (allGroupsCollapsed.value) {
    collapsedGroupIds.value = []
    return
  }

  collapsedGroupIds.value = classworkGroups.value.map((group) => group.id)
  expandedAssignmentId.value = null
}

const toggleAssignmentExpanded = (assignmentId: string) => {
  expandedAssignmentId.value = expandedAssignmentId.value === assignmentId ? null : assignmentId
}

const toggleAssignmentMenu = (assignmentId: string) => {
  openMenuAssignmentId.value = openMenuAssignmentId.value === assignmentId ? null : assignmentId
}

const handleDocumentClick = (event: MouseEvent) => {
  const target = event.target as Element | null
  if (target?.closest('[data-classwork-menu-root]')) return
  openMenuAssignmentId.value = null
}

const copyAssignmentLink = async (assignmentId: string) => {
  if (!import.meta.client) return

  const link = `${window.location.origin}${assignmentLink(assignmentId)}`

  try {
    await navigator.clipboard.writeText(link)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = link
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
  }

  openMenuAssignmentId.value = null
}

const reportAssignmentAbuse = (assignment: Assignment) => {
  openMenuAssignmentId.value = null

  if (!import.meta.client) return
  window.alert(`Report abuse is not available yet for "${assignment.title}".`)
}

const formatTimeOnly = (timestamp: Assignment['createdAt'] | null | undefined) => {
  if (!timestamp?.toDate) return ''
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(timestamp.toDate())
}

const assignmentIconPath = (assignment: Assignment) => (
  getAssignmentKindConfig(getAssignmentKind(assignment)).iconPath
)

const assignmentIconClasses = (assignment: Assignment) => (
  getAssignmentKind(assignment) === 'material'
    ? 'bg-gray-300 text-white'
    : 'bg-orange-500 text-white'
)

const assignmentRowStatus = (assignment: Assignment) => {
  if (getAssignmentKind(assignment) === 'material' && assignment.createdAt?.toDate) {
    return `Posted ${formatTimeOnly(assignment.createdAt)}`
  }

  if (assignment.dueDate) {
    return `Due ${formatDate(assignment.dueDate)}`
  }

  return 'No due date'
}

const assignmentExpandedStatus = (assignment: Assignment) => (
  assignment.dueDate ? `Due ${formatDate(assignment.dueDate)}` : 'Assigned'
)

const assignmentPreviewText = (assignment: Assignment) => (
  assignment.description?.trim() || 'Open this classwork item to view the full instructions.'
)
</script>

<template>
  <div v-if="loading" class="flex justify-center py-12">
    <UiAppLoadingSpinner />
  </div>
  <div v-else-if="classData">
    <ClassStudentTopNav
      :class-id="classId"
      active-tab="classwork"
      :meeting-active="meetingActive"
      :joinable-meeting="Boolean(joinableScheduledMeeting)"
    />

    <div class="mx-auto max-w-5xl">
      <div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          class="inline-flex items-center justify-center gap-3 rounded-full border border-gray-400 px-6 py-3 text-base font-medium text-blue-700 transition hover:border-blue-400 hover:bg-blue-50"
          @click="showOnlyYourWork = !showOnlyYourWork"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 6.75A2.25 2.25 0 0 1 9.75 4.5h4.5A2.25 2.25 0 0 1 16.5 6.75v10.5A2.25 2.25 0 0 1 14.25 19.5h-4.5A2.25 2.25 0 0 1 7.5 17.25V6.75Z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M9.75 8.25h4.5m-4.5 3h4.5m-4.5 3h2.25" />
          </svg>
          {{ showOnlyYourWork ? 'Show all' : 'View your work' }}
        </button>

        <button
          type="button"
          class="inline-flex items-center justify-center gap-3 px-2 py-3 text-base font-medium text-blue-700 transition hover:text-blue-800"
          @click="toggleCollapseAll"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="m7.5 15 4.5-4.5L16.5 15M7.5 9l4.5 4.5L16.5 9" />
          </svg>
          {{ allGroupsCollapsed ? 'Expand all' : 'Collapse all' }}
        </button>
      </div>

      <div
        v-if="classworkGroups.length === 0"
        class="rounded-[1.5rem] border border-gray-200 bg-white px-8 py-12 text-center shadow-sm"
      >
        <p class="text-lg font-medium text-gray-900">
          {{ showOnlyYourWork ? 'No classwork requiring your response yet' : 'No classwork posted yet' }}
        </p>
        <p class="mt-2 text-sm text-gray-500">
          {{ showOnlyYourWork
            ? 'Assignments, quizzes, and questions will appear here.'
            : 'Your teacher has not added any classwork yet.' }}
        </p>
      </div>

      <section
        v-for="group in classworkGroups"
        :key="group.id"
        class="mb-6 overflow-visible rounded-[1.5rem] border border-gray-200 bg-white shadow-sm"
      >
        <button
          type="button"
          class="flex w-full items-center justify-between gap-4 bg-gray-100 px-7 py-6 text-left"
          @click="toggleGroup(group.id)"
        >
          <h2 class="text-[1.1rem] font-medium text-gray-900">{{ group.title }}</h2>
          <svg
            class="h-6 w-6 text-gray-600 transition-transform"
            :class="isGroupCollapsed(group.id) ? '-rotate-90' : ''"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6" />
          </svg>
        </button>

        <div v-if="!isGroupCollapsed(group.id)">
          <div
            v-for="assignment in group.assignments"
            :key="assignment.id"
            class="border-t border-gray-200 first:border-t-0"
          >
            <div
              class="flex items-center gap-4 px-7 py-4"
              :class="expandedAssignmentId === assignment.id ? 'border-l-4 border-l-blue-600 bg-white pl-6' : ''"
            >
              <button
                type="button"
                class="flex min-w-0 flex-1 items-center gap-4 text-left"
                @click="toggleAssignmentExpanded(assignment.id)"
              >
                <div
                  class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
                  :class="assignmentIconClasses(assignment)"
                >
                  <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
                    <path stroke-linecap="round" stroke-linejoin="round" :d="assignmentIconPath(assignment)" />
                  </svg>
                </div>

                <p class="min-w-0 flex-1 truncate text-[1.02rem] font-medium text-gray-900">
                  {{ assignment.title }}
                </p>
              </button>

              <p class="hidden shrink-0 text-sm text-gray-700 sm:block">
                {{ assignmentRowStatus(assignment) }}
              </p>

              <div class="relative shrink-0" data-classwork-menu-root>
                <button
                  type="button"
                  class="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
                  aria-label="More options"
                  @click.stop="toggleAssignmentMenu(assignment.id)"
                >
                  <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 6a1.75 1.75 0 1 1 0-3.5A1.75 1.75 0 0 1 10 6Zm0 5.75a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5Zm1.75 4A1.75 1.75 0 1 1 8.25 15.75a1.75 1.75 0 0 1 3.5 0Z" />
                  </svg>
                </button>

                <div
                  v-if="openMenuAssignmentId === assignment.id"
                  class="absolute right-0 top-11 z-20 w-44 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-xl"
                >
                  <button
                    type="button"
                    class="block w-full px-5 py-3 text-left text-base text-gray-800 transition hover:bg-gray-50"
                    @click.stop="copyAssignmentLink(assignment.id)"
                  >
                    Copy link
                  </button>
                  <div class="my-2 border-t border-gray-200" />
                  <button
                    type="button"
                    class="block w-full px-5 py-3 text-left text-base text-gray-800 transition hover:bg-gray-50"
                    @click.stop="reportAssignmentAbuse(assignment)"
                  >
                    Report abuse
                  </button>
                </div>
              </div>
            </div>

            <div
              v-if="expandedAssignmentId === assignment.id"
              class="border-t border-gray-200 bg-slate-50/80"
            >
              <div class="flex flex-col gap-4 px-7 py-6 sm:flex-row sm:items-start sm:justify-between">
                <div class="min-w-0">
                  <p class="text-sm font-semibold text-gray-800">
                    Posted {{ formatTimeOnly(assignment.createdAt) }}
                  </p>
                  <p class="mt-4 text-sm text-gray-700 whitespace-pre-wrap">
                    {{ assignmentPreviewText(assignment) }}
                  </p>
                </div>
                <p class="shrink-0 text-sm font-medium text-gray-900">
                  {{ assignmentExpandedStatus(assignment) }}
                </p>
              </div>

              <div class="border-t border-gray-200 px-7 py-4">
                <NuxtLink
                  :to="assignmentLink(assignment.id)"
                  class="text-sm font-medium text-blue-700 hover:text-blue-800"
                >
                  View instructions
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
