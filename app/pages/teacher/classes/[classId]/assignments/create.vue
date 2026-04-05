<script setup lang="ts">
definePageMeta({ layout: 'teacher', middleware: ['auth', 'teacher-only'] })

const route = useRoute()
const classId = route.params.classId as string
</script>

<template>
  <div class="max-w-xl">
    <div class="flex items-center gap-3 mb-6">
      <NuxtLink :to="`/teacher/classes/${classId}/classwork`" class="text-gray-400 hover:text-gray-600">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </NuxtLink>
      <h1 class="text-2xl font-bold text-gray-900">Create Assignment</h1>
    </div>
    <UiAppCard>
      <AssignmentCreateAssignmentForm :class-id="classId" :cancel-to="`/teacher/classes/${classId}/classwork`" />
    </UiAppCard>
  </div>
</template>
