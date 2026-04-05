<script setup lang="ts">
import type { Class } from '~/types'

definePageMeta({ layout: 'student', middleware: ['auth', 'student-only'] })

const route = useRoute()
const classId = route.params.classId as string
const { getClass } = useClasses()

const classData = ref<Class | null>(null)
const loading = ref(true)

onMounted(async () => {
  classData.value = await getClass(classId)
  loading.value = false
})
</script>

<template>
  <div>
    <ClassStudentTopNav :class-id="classId" utility-active="chat" />

    <div class="flex items-center gap-3 mb-4">
      <NuxtLink :to="`/student/classes/${classId}`" class="text-gray-400 hover:text-gray-600">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </NuxtLink>
      <div>
        <h1 class="text-xl font-bold text-gray-900">Class Chat</h1>
        <p v-if="classData" class="text-xs text-gray-500">{{ classData.name }}</p>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <UiAppLoadingSpinner />
    </div>
    <ChatWindow v-else :class-id="classId" :class-data="classData" />
  </div>
</template>
