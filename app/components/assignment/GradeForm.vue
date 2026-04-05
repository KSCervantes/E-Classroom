<script setup lang="ts">
import type { Submission } from '~/types'

const props = defineProps<{
  classId: string
  assignmentId: string
  submission: Submission
  maxPoints: number
}>()

const emit = defineEmits<{
  graded: []
  cancel: []
}>()

const { currentUser } = useAuth()
const { gradeSubmission } = useSubmissions()

const grade = ref<number>(0)
const feedback = ref('')
const loading = ref(false)
const error = ref('')

const handleGrade = async () => {
  if (!currentUser.value) return
  if (grade.value < 0 || grade.value > props.maxPoints) {
    error.value = `Grade must be between 0 and ${props.maxPoints}`
    return
  }

  loading.value = true
  error.value = ''

  try {
    await gradeSubmission(
      props.classId,
      props.assignmentId,
      props.submission.id,
      grade.value,
      feedback.value,
      currentUser.value.uid
    )
    emit('graded')
  } catch (e: any) {
    error.value = e.message || 'Failed to save grade'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form @submit.prevent="handleGrade" class="space-y-4">
    <h3 class="font-semibold text-gray-900">Grade: {{ submission.studentName }}</h3>

    <div v-if="error" class="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
      {{ error }}
    </div>

    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1">Score (out of {{ maxPoints }})</label>
      <input
        v-model.number="grade"
        type="number"
        :min="0"
        :max="maxPoints"
        required
        class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>

    <UiAppTextarea v-model="feedback" label="Feedback (optional)" placeholder="Leave feedback for the student..." />

    <div class="flex items-center gap-3">
      <UiAppButton type="submit" :loading="loading">Save Grade</UiAppButton>
      <UiAppButton variant="ghost" @click="emit('cancel')">Cancel</UiAppButton>
    </div>
  </form>
</template>
