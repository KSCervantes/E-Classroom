<script setup lang="ts">
import type { Class } from '~/types'

definePageMeta({ layout: 'teacher', middleware: ['auth', 'teacher-only'] })

const { currentUser } = useAuth()
const { getTeacherClasses } = useClasses()

const classes = ref<Class[]>([])
const loading = ref(true)

onMounted(async () => {
  if (!currentUser.value) return
  classes.value = await getTeacherClasses(currentUser.value.uid)
  loading.value = false
})
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900">My Classes</h1>
      <NuxtLink to="/teacher/classes/create">
        <UiAppButton>Create Class</UiAppButton>
      </NuxtLink>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <UiAppLoadingSpinner />
    </div>
    <div v-else-if="classes.length === 0" class="text-center py-16">
      <h3 class="text-lg font-medium text-gray-900">No classes yet</h3>
      <p class="text-gray-500 mt-1">Create your first class to get started.</p>
      <NuxtLink to="/teacher/classes/create" class="mt-4 inline-block">
        <UiAppButton>Create a class</UiAppButton>
      </NuxtLink>
    </div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <ClassCard
        v-for="cls in classes"
        :key="cls.id"
        :class-data="cls"
        role="teacher"
      />
    </div>
  </div>
</template>
