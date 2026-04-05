<script setup lang="ts">
import type { Class, Assignment, AssignmentKind } from '~/types'
import { ASSIGNMENT_KIND_CONFIGS } from '~/utils/assignmentKinds'

definePageMeta({ layout: 'teacher', middleware: ['auth', 'teacher-only'] })

const route = useRoute()
const classId = route.params.classId as string
const { getClass } = useClasses()
const { getAssignments } = useAssignments()

const classData = ref<Class | null>(null)
const assignments = ref<Assignment[]>([])
const loading = ref(true)
const showCreateModal = ref(false)
const showCreateMenu = ref(false)
const selectedCreateKind = ref<AssignmentKind>('assignment')
const createMenuRef = ref<HTMLElement | null>(null)

const loadClasswork = async () => {
  const [loadedClass, loadedAssignments] = await Promise.all([
    getClass(classId),
    getAssignments(classId, { includeHidden: true }),
  ])

  classData.value = loadedClass
  assignments.value = loadedAssignments
}

onMounted(async () => {
  await loadClasswork()
  loading.value = false
})

const classSubtitle = computed(() =>
  classData.value ? [classData.value.subject, classData.value.section].filter(Boolean).join(' · ') : ''
)

const topicOptions = computed(() => (
  assignments.value
    .filter((assignment) => assignment.kind === 'topic')
    .map((assignment) => ({ id: assignment.id, title: assignment.title }))
))

const handleOpenCreateOption = (kind: AssignmentKind) => {
  selectedCreateKind.value = kind
  showCreateMenu.value = false
  showCreateModal.value = true
}

const handleAssignmentCreated = async () => {
  showCreateModal.value = false
  await loadClasswork()
}

const handleDocumentClick = (event: MouseEvent) => {
  if (!showCreateMenu.value) return

  const target = event.target as Node | null
  if (createMenuRef.value && target && !createMenuRef.value.contains(target)) {
    showCreateMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('mousedown', handleDocumentClick)
})

onUnmounted(() => {
  document.removeEventListener('mousedown', handleDocumentClick)
})
</script>

<template>
  <div v-if="loading" class="flex justify-center py-12">
    <UiAppLoadingSpinner />
  </div>
  <div v-else-if="classData">
    <ClassCoverPreview
      :title="classData.name"
      :subtitle="classSubtitle"
      :meta="classData.description"
      :cover-theme-id="classData.coverThemeId"
      :cover-image-url="classData.coverImageURL"
      :cover-color="classData.coverColor"
      class="mb-6"
    />

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      <div class="lg:col-span-2">
        <div class="flex items-center gap-3 flex-wrap">
          <NuxtLink :to="`/teacher/classes/${classId}/classwork`">
            <UiAppButton>Classwork</UiAppButton>
          </NuxtLink>
          <NuxtLink :to="`/teacher/classes/${classId}/roster`">
            <UiAppButton variant="secondary">Roster ({{ classData.studentIds?.length || 0 }})</UiAppButton>
          </NuxtLink>
          <NuxtLink :to="`/teacher/classes/${classId}/chat`">
            <UiAppButton variant="secondary">Chat</UiAppButton>
          </NuxtLink>
          <NuxtLink :to="`/teacher/classes/${classId}/meeting`">
            <UiAppButton variant="secondary">Meeting</UiAppButton>
          </NuxtLink>
        </div>
      </div>
      <div>
        <ClassCodeDisplay :code="classData.classCode" />
      </div>
    </div>

    <div class="flex items-center justify-between gap-4 mb-4 flex-wrap">
      <h2 class="text-lg font-semibold text-gray-900">Assignments & Activities</h2>
      <div ref="createMenuRef" class="relative">
        <UiAppButton @click="showCreateMenu = !showCreateMenu">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Create
        </UiAppButton>

        <div
          v-if="showCreateMenu"
          class="absolute right-0 z-20 mt-2 w-72 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl"
        >
          <button
            v-for="option in ASSIGNMENT_KIND_CONFIGS"
            :key="option.kind"
            type="button"
            class="flex w-full items-center gap-4 px-5 py-4 text-left text-gray-700 transition hover:bg-gray-50"
            :class="option.kind === 'topic' ? 'border-t border-gray-200' : ''"
            @click="handleOpenCreateOption(option.kind)"
          >
            <svg class="h-6 w-6 shrink-0 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
              <path stroke-linecap="round" stroke-linejoin="round" :d="option.iconPath" />
            </svg>
            <span class="text-[15px] font-medium">{{ option.menuLabel }}</span>
          </button>
        </div>
      </div>
    </div>
    <AssignmentList
      :assignments="assignments"
      :class-id="classId"
      role="teacher"
      empty-title="No assignments yet"
      empty-description="Create one to get started."
    />

    <AssignmentClassworkComposer
      v-model="showCreateModal"
      :class-id="classId"
      :class-name="classData.name"
      :preset-kind="selectedCreateKind"
      :existing-topics="topicOptions"
      @created="handleAssignmentCreated"
    />
  </div>
</template>
