<script setup lang="ts">
import type { Class } from '~/types'
import { groupClassesBySubject } from '~/utils/classGroups'

definePageMeta({ layout: 'teacher', middleware: ['auth', 'teacher-only'] })

const { currentUser } = useAuth()
const { getTeacherClasses } = useClasses()

const classes = ref<Class[]>([])
const loadingClasses = ref(true)

const subjectGroups = computed(() => groupClassesBySubject(classes.value))
const totalStudents = computed(() => classes.value.reduce((sum, item) => sum + (item.studentIds?.length || 0), 0))
const activeMeetingsCount = computed(() => classes.value.filter((item) => item.meetingActive).length)

onMounted(async () => {
  if (!currentUser.value) return

  classes.value = await getTeacherClasses(currentUser.value.uid)
  loadingClasses.value = false
})
</script>

<template>
  <div>
    <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Home</h1>
        <p class="text-gray-500 mt-1">All the classes you handle, grouped by subject.</p>
      </div>
      <div class="flex items-center gap-3 flex-wrap">
        <div class="px-4 py-3 rounded-xl bg-blue-50 text-blue-800">
          <p class="text-xs uppercase tracking-wide font-semibold">Classes</p>
          <p class="text-lg font-bold">{{ classes.length }} total</p>
        </div>
        <div class="px-4 py-3 rounded-xl bg-green-50 text-green-800">
          <p class="text-xs uppercase tracking-wide font-semibold">Students</p>
          <p class="text-lg font-bold">{{ totalStudents }} enrolled</p>
        </div>
        <div class="px-4 py-3 rounded-xl bg-amber-50 text-amber-800">
          <p class="text-xs uppercase tracking-wide font-semibold">Live</p>
          <p class="text-lg font-bold">{{ activeMeetingsCount }} meeting{{ activeMeetingsCount === 1 ? '' : 's' }}</p>
        </div>
        <NuxtLink to="/teacher/classes/create">
          <UiAppButton>Create Class</UiAppButton>
        </NuxtLink>
      </div>
    </div>

    <!-- Recent classes -->
    <div v-if="loadingClasses" class="flex justify-center py-12">
      <UiAppLoadingSpinner />
    </div>
    <div v-else-if="classes.length === 0" class="text-center py-16">
      <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
      <h3 class="text-lg font-medium text-gray-900">No classes yet</h3>
      <p class="text-gray-500 mt-1">Create your first class to get started.</p>
      <NuxtLink to="/teacher/classes/create" class="mt-4 inline-block">
        <UiAppButton>Create a class</UiAppButton>
      </NuxtLink>
    </div>
    <div v-else class="space-y-10">
      <section
        v-for="group in subjectGroups"
        :key="group.key"
      >
        <div class="flex items-end justify-between gap-4 mb-4">
          <div>
            <h2 class="text-xl font-semibold text-gray-900">{{ group.label }}</h2>
            <p class="text-sm text-gray-500">
              {{ group.classes.length }} class{{ group.classes.length === 1 ? '' : 'es' }} handled
            </p>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <ClassCard
            v-for="cls in group.classes"
            :key="cls.id"
            :class-data="cls"
            role="teacher"
          />
        </div>
      </section>
    </div>
  </div>
</template>
