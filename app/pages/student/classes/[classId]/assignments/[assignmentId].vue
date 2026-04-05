<script setup lang="ts">
import type { Assignment, Class, Submission } from '~/types'
import { formatDateTime } from '~/utils/dateFormat'
import {
  getAssignmentKind,
  getAssignmentKindConfig,
  supportsAssignmentSubmissions,
} from '~/utils/assignmentKinds'

definePageMeta({ layout: 'student', middleware: ['auth', 'student-only'] })

const route = useRoute()
const classId = route.params.classId as string
const assignmentId = route.params.assignmentId as string

const { currentUser } = useAuth()
const { getAssignment } = useAssignments()
const { getClass } = useClasses()
const { getMySubmission } = useSubmissions()

const assignment = ref<Assignment | null>(null)
const classData = ref<Class | null>(null)
const mySubmission = ref<Submission | null>(null)
const loading = ref(true)
const showSubmissionModal = ref(false)
const openMenu = ref(false)

onMounted(async () => {
  const [loadedAssignment, loadedClass] = await Promise.all([
    getAssignment(classId, assignmentId),
    getClass(classId),
  ])

  assignment.value = loadedAssignment
  classData.value = loadedClass

  if (currentUser.value && loadedAssignment) {
    mySubmission.value = await getMySubmission(classId, assignmentId, currentUser.value.uid)
  }

  loading.value = false
})

onMounted(() => {
  if (!import.meta.client) return
  document.addEventListener('mousedown', handleDocumentClick)
})

onUnmounted(() => {
  if (!import.meta.client) return
  document.removeEventListener('mousedown', handleDocumentClick)
})

const assignmentSupportsSubmission = computed(() => (
  assignment.value ? supportsAssignmentSubmissions(assignment.value) : false
))

const assignmentIconPath = computed(() => (
  assignment.value
    ? getAssignmentKindConfig(getAssignmentKind(assignment.value)).iconPath
    : 'M9 2.25H6.75A2.25 2.25 0 004.5 4.5v15A2.25 2.25 0 006.75 21.75h10.5A2.25 2.25 0 0019.5 19.5v-15a2.25 2.25 0 00-2.25-2.25H15'
))

const assignmentIconClasses = computed(() => (
  assignment.value && getAssignmentKind(assignment.value) === 'material'
    ? 'bg-gray-300 text-white'
    : 'bg-orange-500 text-white'
))

const postedAtLabel = computed(() => {
  if (!assignment.value?.createdAt?.toDate) return classData.value?.teacherName || 'Your teacher'

  return `${classData.value?.teacherName || 'Your teacher'} • ${new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(assignment.value.createdAt.toDate())}`
})

const pointsLabel = computed(() => {
  if (typeof assignment.value?.maxPoints === 'number' && assignment.value.maxPoints > 0) {
    return `${assignment.value.maxPoints} points`
  }

  return ''
})

const workStatus = computed(() => {
  if (mySubmission.value?.grade !== undefined) return 'Graded'
  if (mySubmission.value) return 'Turned in'
  return 'Assigned'
})

const primaryActionLabel = computed(() => {
  if (!assignment.value) return ''

  if (!assignmentSupportsSubmission.value) {
    return 'Mark as done'
  }

  if (mySubmission.value) {
    return 'Turned in'
  }

  return 'Turn in'
})

const primaryActionDisabled = computed(() => (
  !assignment.value || (assignmentSupportsSubmission.value && Boolean(mySubmission.value))
))

const handleDocumentClick = (event: MouseEvent) => {
  const target = event.target as Element | null
  if (target?.closest('[data-assignment-detail-menu-root]')) return
  openMenu.value = false
}

const copyAssignmentLink = async () => {
  if (!import.meta.client) return

  const link = window.location.href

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

  openMenu.value = false
}

const reportAssignmentAbuse = () => {
  openMenu.value = false
  if (!import.meta.client || !assignment.value) return
  window.alert(`Report abuse is not available yet for "${assignment.value.title}".`)
}

const openSubmissionComposer = () => {
  if (!assignmentSupportsSubmission.value || mySubmission.value) return
  showSubmissionModal.value = true
}

const handlePrimaryAction = () => {
  if (!assignment.value) return

  if (assignmentSupportsSubmission.value) {
    openSubmissionComposer()
    return
  }

  if (!import.meta.client) return
  window.alert('This classwork item does not require a submission.')
}

const handleClassComment = () => {
  if (!import.meta.client) return
  window.alert('Class comments are not available yet.')
}

const handlePrivateComment = () => {
  if (!import.meta.client) return
  window.alert(`Private comments for ${classData.value?.teacherName || 'your teacher'} are not available yet.`)
}

const handleSubmitted = async () => {
  if (!currentUser.value || !assignment.value) return
  mySubmission.value = await getMySubmission(classId, assignmentId, currentUser.value.uid)
  showSubmissionModal.value = false
}
</script>

<template>
  <div v-if="loading" class="flex justify-center py-12">
    <UiAppLoadingSpinner />
  </div>
  <div v-else-if="assignment" class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
    <div class="rounded-[1.75rem] border border-gray-200 bg-white px-10 py-8 shadow-sm">
      <div class="flex items-start gap-6">
        <div
          class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
          :class="assignmentIconClasses"
        >
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" :d="assignmentIconPath" />
          </svg>
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex items-start justify-between gap-4">
            <div>
              <h1 class="text-[2.25rem] font-normal leading-tight text-gray-900">{{ assignment.title }}</h1>
              <p class="mt-2 text-[1.05rem] text-gray-600">{{ postedAtLabel }}</p>
              <p v-if="pointsLabel" class="mt-3 text-[1.1rem] font-medium text-gray-900">{{ pointsLabel }}</p>
              <p v-if="assignment.dueDate" class="mt-1 text-sm text-gray-500">Due {{ formatDateTime(assignment.dueDate) }}</p>
            </div>

            <div class="relative shrink-0" data-assignment-detail-menu-root>
              <button
                type="button"
                class="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
                aria-label="More options"
                @click.stop="openMenu = !openMenu"
              >
                <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 6a1.75 1.75 0 1 1 0-3.5A1.75 1.75 0 0 1 10 6Zm0 5.75a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5Zm1.75 4A1.75 1.75 0 1 1 8.25 15.75a1.75 1.75 0 0 1 3.5 0Z" />
                </svg>
              </button>

              <div
                v-if="openMenu"
                class="absolute right-0 top-11 z-20 w-44 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-xl"
              >
                <button
                  type="button"
                  class="block w-full px-5 py-3 text-left text-base text-gray-800 transition hover:bg-gray-50"
                  @click="copyAssignmentLink"
                >
                  Copy link
                </button>
                <div class="my-2 border-t border-gray-200" />
                <button
                  type="button"
                  class="block w-full px-5 py-3 text-left text-base text-gray-800 transition hover:bg-gray-50"
                  @click="reportAssignmentAbuse"
                >
                  Report abuse
                </button>
              </div>
            </div>
          </div>

          <div class="mt-6 border-t border-gray-200 pt-6">
            <p class="text-[1.05rem] text-gray-800 whitespace-pre-wrap">
              {{ assignment.description || 'No instructions provided.' }}
            </p>
          </div>

          <div
            v-if="assignment.attachmentURLs?.length"
            class="mt-6 flex flex-wrap gap-3 border-t border-gray-200 pt-6"
          >
            <a
              v-for="(url, index) in assignment.attachmentURLs"
              :key="index"
              :href="url"
              target="_blank"
              class="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0-3-3m3 3 3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Attachment {{ index + 1 }}
            </a>
          </div>

          <div class="mt-8 border-t border-gray-200 pt-6">
            <div class="flex items-center gap-2 text-[1.05rem] font-medium text-gray-900">
              <svg class="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 4.5h6m-8.25 6.75 1.25-3.75A4.5 4.5 0 0 1 11.25 11.25h5.25a4.5 4.5 0 0 1 4.5 4.5V18a1.5 1.5 0 0 1-1.5 1.5H6.75Z" />
              </svg>
              Class comments
            </div>
            <button
              type="button"
              class="mt-5 inline-flex items-center gap-3 text-[1.05rem] font-medium text-blue-700 hover:text-blue-800"
              @click="handleClassComment"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 4.5h6m-10.5 8.25V6.75A2.25 2.25 0 0 1 5.25 4.5h13.5A2.25 2.25 0 0 1 21 6.75v10.5A2.25 2.25 0 0 1 18.75 19.5H8.12L3 21Z" />
              </svg>
              Add comment
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="space-y-6">
      <UiAppCard class="rounded-[1.5rem]">
        <div class="flex items-center justify-between">
          <h2 class="text-[1.2rem] font-medium text-gray-900">Your work</h2>
          <span class="text-sm font-medium text-gray-700">{{ workStatus }}</span>
        </div>

        <button
          v-if="assignmentSupportsSubmission && !mySubmission"
          type="button"
          class="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-gray-400 px-5 py-3 text-[1.05rem] font-medium text-blue-700 transition hover:border-blue-400 hover:bg-blue-50"
          @click="openSubmissionComposer"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add or create
        </button>

        <UiAppButton
          class="mt-5 w-full justify-center"
          size="lg"
          :disabled="primaryActionDisabled"
          @click="handlePrimaryAction"
        >
          {{ primaryActionLabel }}
        </UiAppButton>

        <div v-if="mySubmission" class="mt-5 rounded-xl bg-gray-50 px-4 py-4 text-sm text-gray-700">
          <p class="font-medium text-gray-900">
            {{ mySubmission.grade !== undefined ? `Graded ${mySubmission.grade}/${assignment.maxPoints || 0}` : 'Turned in' }}
          </p>
          <p class="mt-1 text-xs text-gray-500">
            Submitted {{ formatDateTime(mySubmission.submittedAt) }}
          </p>
          <p v-if="mySubmission.textContent" class="mt-3 whitespace-pre-wrap">{{ mySubmission.textContent }}</p>
          <div v-if="mySubmission.fileURLs?.length" class="mt-3 space-y-2">
            <a
              v-for="(url, index) in mySubmission.fileURLs"
              :key="index"
              :href="url"
              target="_blank"
              class="block text-blue-700 hover:text-blue-800"
            >
              Submitted file {{ index + 1 }}
            </a>
          </div>
        </div>
      </UiAppCard>

      <UiAppCard class="rounded-[1.5rem]">
        <h3 class="text-[1.2rem] font-medium text-gray-900">Private comments</h3>
        <button
          type="button"
          class="mt-5 text-left text-[1.05rem] font-medium text-blue-700 hover:text-blue-800"
          @click="handlePrivateComment"
        >
          Add comment to {{ classData?.teacherName || 'your teacher' }}
        </button>
      </UiAppCard>
    </div>

    <UiAppModal v-model="showSubmissionModal" title="Add or create" size="lg">
      <AssignmentSubmissionForm
        :class-id="classId"
        :assignment-id="assignmentId"
        @submitted="handleSubmitted"
      />
    </UiAppModal>
  </div>
</template>
