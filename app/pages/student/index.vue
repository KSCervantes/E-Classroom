<script setup lang="ts">
import type { Class } from '~/types'
import { groupClassesBySubject } from '~/utils/classGroups'

definePageMeta({ layout: 'student', middleware: ['auth', 'student-only'] })

const { currentUser } = useAuth()
const { getStudentClasses } = useClasses()

const classes = ref<Class[]>([])
const loadingClasses = ref(true)

const subjectGroups = computed(() => groupClassesBySubject(classes.value))
const activeMeetingsCount = computed(() => classes.value.filter((item) => item.meetingActive).length)

onMounted(async () => {
  if (!currentUser.value) return

  classes.value = await getStudentClasses(currentUser.value.uid)
  loadingClasses.value = false
})
</script>

<template>
  <div>
    <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Home</h1>
        <p class="text-gray-500 mt-1">All the classes you joined, grouped by subject.</p>
      </div>
      <div class="flex items-center gap-3 flex-wrap">
        <div class="px-4 py-3 rounded-xl bg-green-50 text-green-800">
          <p class="text-xs uppercase tracking-wide font-semibold">Enrolled</p>
          <p class="text-lg font-bold">{{ classes.length }} class{{ classes.length === 1 ? '' : 'es' }}</p>
        </div>
        <div class="px-4 py-3 rounded-xl bg-blue-50 text-blue-800">
          <p class="text-xs uppercase tracking-wide font-semibold">Live</p>
          <p class="text-lg font-bold">{{ activeMeetingsCount }} meeting{{ activeMeetingsCount === 1 ? '' : 's' }}</p>
        </div>
        <NuxtLink to="/student/join">
          <UiAppButton>Join Class</UiAppButton>
        </NuxtLink>
      </div>
    </div>

    <!-- Classes -->
    <div v-if="loadingClasses" class="flex justify-center py-12">
      <UiAppLoadingSpinner />
    </div>
    <div v-else-if="classes.length === 0" class="text-center py-16">
      <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
      </svg>
      <h3 class="text-lg font-medium text-gray-900">No classes yet</h3>
      <p class="text-gray-500 mt-1">Join a class using a class code from your teacher.</p>
      <NuxtLink to="/student/join" class="mt-4 inline-block">
        <UiAppButton>Join a class</UiAppButton>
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
              {{ group.classes.length }} class{{ group.classes.length === 1 ? '' : 'es' }} joined
            </p>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <ClassCard
            v-for="cls in group.classes"
            :key="cls.id"
            :class-data="cls"
            role="student"
          />
        </div>
      </section>
    </div>
  </div>
</template>
