<script setup lang="ts">
import type { Class } from '~/types'

const props = defineProps<{
  classData: Class
  role: 'teacher' | 'student'
}>()

const linkTo = computed(() => {
  return props.role === 'teacher'
    ? `/teacher/classes/${props.classData.id}`
    : `/student/classes/${props.classData.id}`
})

const subtitle = computed(() => props.classData.section || props.classData.subject || '')
</script>

<template>
  <NuxtLink :to="linkTo" class="block group">
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      <ClassCoverPreview
        :title="classData.name"
        :subtitle="subtitle"
        :cover-theme-id="classData.coverThemeId"
        :cover-image-url="classData.coverImageURL"
        :cover-color="classData.coverColor"
        variant="card"
      />
      <div class="p-4">
        <p class="text-sm text-gray-600 line-clamp-2">{{ classData.description }}</p>
        <div class="flex items-center justify-between mt-3">
          <span class="text-xs text-gray-400">
            {{ classData.studentIds?.length || 0 }} student{{ classData.studentIds?.length === 1 ? '' : 's' }}
          </span>
          <span v-if="role === 'teacher'" class="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
            {{ classData.classCode }}
          </span>
          <span v-else class="text-xs text-gray-400">
            {{ classData.teacherName }}
          </span>
        </div>
        <div v-if="classData.meetingActive" class="mt-2 flex items-center gap-1.5">
          <span class="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span class="text-xs text-green-600 font-medium">Meeting in progress</span>
        </div>
      </div>
    </div>
  </NuxtLink>
</template>
