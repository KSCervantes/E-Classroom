<script setup lang="ts">
import type { Assignment, Submission } from '~/types'
import { supportsAssignmentSubmissions } from '~/utils/assignmentKinds'

definePageMeta({ layout: 'teacher', middleware: ['auth', 'teacher-only'] })

const route = useRoute()
const classId = route.params.classId as string
const assignmentId = route.params.assignmentId as string

const { getAssignment } = useAssignments()
const { getSubmissions } = useSubmissions()

const assignment = ref<Assignment | null>(null)
const submissions = ref<Submission[]>([])
const loading = ref(true)
const gradingSubmission = ref<Submission | null>(null)
const showGradeModal = ref(false)

onMounted(async () => {
  assignment.value = await getAssignment(classId, assignmentId, { includeHidden: true })
  submissions.value = await getSubmissions(classId, assignmentId)
  loading.value = false
})

const openGrade = (sub: Submission) => {
  gradingSubmission.value = sub
  showGradeModal.value = true
}

const onGraded = async () => {
  showGradeModal.value = false
  submissions.value = await getSubmissions(classId, assignmentId)
}
const resolvedMaxPoints = computed(() => assignment.value?.maxPoints || 0)
</script>

<template>
  <div v-if="loading" class="flex justify-center py-12">
    <UiAppLoadingSpinner />
  </div>
  <div v-else-if="assignment" class="max-w-3xl">
    <div class="flex items-center gap-3 mb-6">
      <NuxtLink :to="`/teacher/classes/${classId}/assignments/${assignmentId}`" class="text-gray-400 hover:text-gray-600">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </NuxtLink>
      <h1 class="text-2xl font-bold text-gray-900">Submissions</h1>
      <span class="text-gray-500">— {{ assignment.title }}</span>
    </div>

    <div v-if="!supportsAssignmentSubmissions(assignment)" class="text-sm text-gray-500">
      This classwork item does not accept submissions.
    </div>

    <div v-else-if="submissions.length === 0" class="text-center py-8 text-gray-500">
      No submissions yet.
    </div>
    <div v-else class="space-y-4">
      <AssignmentSubmissionCard
        v-for="sub in submissions"
        :key="sub.id"
        :submission="sub"
        :max-points="resolvedMaxPoints"
        @grade="openGrade"
      />
    </div>

    <!-- Grade modal -->
    <UiAppModal v-model="showGradeModal" title="Grade Submission">
      <AssignmentGradeForm
        v-if="gradingSubmission"
        :class-id="classId"
        :assignment-id="assignmentId"
        :submission="gradingSubmission"
        :max-points="resolvedMaxPoints"
        @graded="onGraded"
        @cancel="showGradeModal = false"
      />
    </UiAppModal>
  </div>
</template>
