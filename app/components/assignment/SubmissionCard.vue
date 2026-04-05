<script setup lang="ts">
import type { Submission } from '~/types'
import { formatDateTime } from '~/utils/dateFormat'

defineProps<{
  submission: Submission
  maxPoints: number
}>()

const emit = defineEmits<{
  grade: [submission: Submission]
}>()
</script>

<template>
  <div class="border border-gray-200 rounded-lg p-4">
    <div class="flex items-start justify-between">
      <div class="flex items-center gap-3">
        <UiAppAvatar :name="submission.studentName" size="sm" />
        <div>
          <p class="font-medium text-gray-900">{{ submission.studentName }}</p>
          <p class="text-xs text-gray-500">{{ formatDateTime(submission.submittedAt) }}</p>
        </div>
      </div>
      <div v-if="submission.grade !== undefined" class="text-right">
        <p class="text-lg font-bold" :class="submission.grade >= maxPoints * 0.6 ? 'text-green-600' : 'text-red-600'">
          {{ submission.grade }}/{{ maxPoints }}
        </p>
      </div>
      <UiAppButton v-else size="sm" variant="secondary" @click="emit('grade', submission)">
        Grade
      </UiAppButton>
    </div>

    <div v-if="submission.textContent" class="mt-3 p-3 bg-gray-50 rounded-lg text-sm text-gray-700 whitespace-pre-wrap">
      {{ submission.textContent }}
    </div>

    <div v-if="submission.fileURLs?.length" class="mt-3 flex flex-wrap gap-2">
      <a
        v-for="(url, i) in submission.fileURLs"
        :key="i"
        :href="url"
        target="_blank"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm hover:bg-blue-100 transition-colors"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        File {{ i + 1 }}
      </a>
    </div>

    <div v-if="submission.feedback" class="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
      <p class="font-medium text-xs mb-1">Teacher Feedback</p>
      {{ submission.feedback }}
    </div>
  </div>
</template>
