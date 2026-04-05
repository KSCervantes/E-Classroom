<script setup lang="ts">
import type { Assignment, Class } from '~/types'
import { canJoinScheduledMeeting } from '~/utils/meetingSchedule'
import { formatDate, formatRelativeTime } from '~/utils/dateFormat'
import {
  getAssignmentBadgeColor,
  getAssignmentBadgeLabel,
  getAssignmentKind,
  getAssignmentKindConfig,
} from '~/utils/assignmentKinds'

definePageMeta({ layout: 'student', middleware: ['auth', 'student-only'] })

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

onMounted(async () => {
  subscribeMeetingStatus(classId)
  subscribeToMeetings(classId)

  const [loadedClass, loadedAssignments] = await Promise.all([
    getClass(classId),
    getAssignments(classId),
  ])

  classData.value = loadedClass
  assignments.value = loadedAssignments.filter((assignment) => assignment.kind !== 'topic')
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

const nextMeeting = computed(() => scheduledMeetings.value[0] || null)
const joinableScheduledMeeting = computed(() => (
  scheduledMeetings.value.find((meeting) => canJoinScheduledMeeting(meeting)) || null
))

const nextMeetingTime = computed(() => {
  if (!nextMeeting.value?.scheduledAt?.toDate) return ''
  return nextMeeting.value.scheduledAt.toDate().toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  })
})

const classSubtitle = computed(() =>
  classData.value ? [classData.value.subject, classData.value.section].filter(Boolean).join(' · ') : ''
)

const nextDueAssignment = computed(() => (
  assignments.value
    .filter((assignment) => assignment.dueDate?.toDate && assignment.dueDate.toDate().getTime() >= Date.now())
    .sort((a, b) => a.dueDate!.toDate().getTime() - b.dueDate!.toDate().getTime())[0] || null
))

const streamAssignments = computed(() => assignments.value.slice(0, 6))

const assignmentLink = (assignmentId: string) => `/student/classes/${classId}/assignments/${assignmentId}`

const assignmentHeadline = (assignment: Assignment) => (
  `${classData.value?.teacherName || 'Your teacher'} posted a new ${getAssignmentBadgeLabel(assignment).toLowerCase()}: ${assignment.title}`
)

const assignmentIconPath = (assignment: Assignment) => (
  getAssignmentKindConfig(getAssignmentKind(assignment)).iconPath
)

const toggleAssignmentMenu = (assignmentId: string) => {
  openMenuAssignmentId.value = openMenuAssignmentId.value === assignmentId ? null : assignmentId
}

const handleDocumentClick = (event: MouseEvent) => {
  const target = event.target as Element | null
  if (target?.closest('[data-stream-menu-root]')) return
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
</script>

<template>
  <div v-if="loading" class="flex justify-center py-12">
    <UiAppLoadingSpinner />
  </div>
  <div v-else-if="classData">
    <ClassStudentTopNav
      :class-id="classId"
      active-tab="stream"
      :meeting-active="meetingActive"
      :joinable-meeting="Boolean(joinableScheduledMeeting)"
    />

    <ClassCoverPreview
      :title="classData.name"
      :subtitle="classSubtitle"
      :meta="classData.teacherName"
      :cover-theme-id="classData.coverThemeId"
      :cover-image-url="classData.coverImageURL"
      :cover-color="classData.coverColor"
      class="mb-6"
    />

    <div class="grid gap-6 xl:grid-cols-[15rem_minmax(0,1fr)]">
      <div class="space-y-4">
        <UiAppCard class="rounded-[1.5rem]">
          <h2 class="text-[1.05rem] font-semibold text-gray-900">Upcoming</h2>
          <div v-if="nextDueAssignment" class="mt-6 space-y-1">
            <p class="text-sm font-medium text-gray-900">{{ nextDueAssignment.title }}</p>
            <p class="text-sm text-gray-500">Due {{ formatDate(nextDueAssignment.dueDate) }}</p>
          </div>
          <p v-else class="mt-6 text-sm text-gray-600">Woohoo, no work due soon!</p>
          <div class="mt-6 flex justify-end">
            <NuxtLink :to="`/student/classes/${classId}/classwork`" class="text-sm font-medium text-blue-700 hover:text-blue-800">
              View all
            </NuxtLink>
          </div>
        </UiAppCard>

        <NuxtLink
          v-if="nextMeeting"
          :to="`/student/classes/${classId}/meeting`"
          class="block"
        >
          <UiAppCard class="rounded-[1.5rem] border-blue-100 bg-blue-50/70 hover:bg-blue-50">
            <p class="text-sm font-semibold text-blue-900">
              {{ meetingActive || joinableScheduledMeeting ? 'Meeting available' : 'Next meeting' }}
            </p>
            <p class="mt-2 text-sm font-medium text-gray-900">{{ nextMeeting.title }}</p>
            <p class="mt-1 text-sm text-blue-700">{{ nextMeetingTime }}</p>
          </UiAppCard>
        </NuxtLink>
      </div>

      <div class="space-y-4">
        <UiAppCard
          v-if="streamAssignments.length === 0"
          class="rounded-[1.5rem] py-10 text-center text-gray-500"
        >
          <p class="text-lg font-medium text-gray-900">No posts yet</p>
          <p class="mt-2 text-sm">Your teacher has not posted anything to the stream.</p>
        </UiAppCard>

        <UiAppCard
          v-for="assignment in streamAssignments"
          :key="assignment.id"
          class="overflow-visible rounded-[1.5rem] px-0 py-0"
        >
          <div class="overflow-hidden rounded-[1.5rem]">
            <div class="flex items-start justify-between gap-4 border-b border-gray-200 bg-slate-50/80 px-6 py-5">
              <div class="flex min-w-0 items-start gap-4">
                <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
                  <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
                    <path stroke-linecap="round" stroke-linejoin="round" :d="assignmentIconPath(assignment)" />
                  </svg>
                </div>
                <div class="min-w-0">
                  <p class="text-[1.02rem] font-medium text-gray-900">
                    {{ assignmentHeadline(assignment) }}
                  </p>
                </div>
              </div>

              <div class="relative shrink-0" data-stream-menu-root>
                <button
                  type="button"
                  class="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-200 hover:text-gray-700"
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

            <NuxtLink :to="assignmentLink(assignment.id)" class="block">
              <div class="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-start sm:justify-between">
                <div class="min-w-0">
                  <p class="text-sm font-semibold text-gray-800">
                    Posted {{ formatRelativeTime(assignment.createdAt) }}
                  </p>
                  <p v-if="assignment.description" class="mt-4 text-sm text-gray-700 whitespace-pre-wrap">
                    {{ assignment.description }}
                  </p>
                  <p v-else class="mt-4 text-sm text-gray-500">
                    Open this classwork to view the full details.
                  </p>
                </div>
                <div class="shrink-0 text-right">
                  <p class="text-sm font-medium text-gray-900">
                    {{ assignment.dueDate ? `Due ${formatDate(assignment.dueDate)}` : 'Assigned' }}
                  </p>
                  <UiAppBadge class="mt-3" :color="getAssignmentBadgeColor(assignment)">
                    {{ getAssignmentBadgeLabel(assignment) }}
                  </UiAppBadge>
                </div>
              </div>

              <div class="border-t border-gray-200 px-6 py-4">
                <span class="text-sm font-medium text-blue-700">Open classwork</span>
              </div>
            </NuxtLink>
          </div>
        </UiAppCard>
      </div>
    </div>
  </div>
</template>
