<script setup lang="ts">
import type { Class } from '~/types'

definePageMeta({ layout: 'teacher', middleware: ['auth', 'teacher-only'] })

const route = useRoute()
const classId = route.params.classId as string
const { getClass } = useClasses()
const { currentUser } = useAuth()

const classData = ref<Class | null>(null)
const loading = ref(true)
const showCodeModal = ref(false)

onMounted(async () => {
  classData.value = await getClass(classId)
  loading.value = false
})

const onStudentRemoved = (studentId: string) => {
  if (classData.value) {
    classData.value.studentIds = classData.value.studentIds.filter((id) => id !== studentId)
  }
}
</script>

<template>
  <div>
    <div class="flex items-center gap-3 mb-6">
      <NuxtLink :to="`/teacher/classes/${classId}`" class="text-gray-400 hover:text-gray-600">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </NuxtLink>
      <h1 class="text-2xl font-bold text-gray-900">People</h1>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <UiAppLoadingSpinner />
    </div>

    <div v-else-if="classData" class="max-w-3xl space-y-8">
      <!-- Teachers Section -->
      <section>
        <div class="flex items-center justify-between pb-3 border-b-2 border-blue-600">
          <h2 class="text-2xl font-medium text-blue-600">Teachers</h2>
        </div>
        <div class="py-4">
          <div class="flex items-center gap-4">
            <UiAppAvatar :name="currentUser?.displayName" size="lg" />
            <p class="text-sm font-medium text-gray-900">{{ currentUser?.displayName }}</p>
          </div>
        </div>
      </section>

      <!-- Students Section -->
      <section>
        <div class="flex items-center justify-between pb-3 border-b-2 border-blue-600">
          <div class="flex items-center gap-3">
            <h2 class="text-2xl font-medium text-blue-600">Students</h2>
            <span v-if="classData.studentIds?.length" class="text-sm text-gray-500">
              ({{ classData.studentIds.length }} student{{ classData.studentIds.length === 1 ? '' : 's' }})
            </span>
          </div>
          <button
            class="w-9 h-9 flex items-center justify-center rounded-full hover:bg-blue-50 text-blue-600 transition-colors"
            title="Invite students"
            @click="showCodeModal = true"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
            </svg>
          </button>
        </div>

        <!-- Student list -->
        <ClassRoster
          v-if="classData.studentIds?.length"
          :student-ids="classData.studentIds"
          :class-id="classId"
          :is-teacher="true"
          @removed="onStudentRemoved"
        />

        <!-- Empty state -->
        <div v-else class="flex flex-col items-center py-16">
          <svg class="w-40 h-40 text-gray-200 mb-6" viewBox="0 0 200 200" fill="none">
            <!-- Notebook -->
            <rect x="60" y="50" width="80" height="110" rx="6" fill="#E5E7EB" stroke="#D1D5DB" stroke-width="2" />
            <rect x="70" y="60" width="60" height="6" rx="3" fill="#D1D5DB" />
            <rect x="70" y="74" width="45" height="6" rx="3" fill="#D1D5DB" />
            <rect x="70" y="88" width="55" height="6" rx="3" fill="#D1D5DB" />
            <rect x="70" y="102" width="35" height="6" rx="3" fill="#D1D5DB" />
            <!-- Pencil -->
            <g transform="rotate(-30 130 150)">
              <rect x="120" y="120" width="8" height="50" rx="2" fill="#F3F4F6" stroke="#D1D5DB" stroke-width="1.5" />
              <polygon points="120,170 128,170 124,182" fill="#FCD34D" stroke="#D1D5DB" stroke-width="1" />
            </g>
            <!-- Person silhouette -->
            <circle cx="100" cy="38" r="14" fill="#E5E7EB" stroke="#D1D5DB" stroke-width="2" />
            <path d="M78 75 C78 60 122 60 122 75" fill="#E5E7EB" stroke="#D1D5DB" stroke-width="2" />
            <!-- Plus icon -->
            <circle cx="145" cy="55" r="16" fill="#DBEAFE" stroke="#93C5FD" stroke-width="2" />
            <line x1="145" y1="47" x2="145" y2="63" stroke="#3B82F6" stroke-width="2.5" stroke-linecap="round" />
            <line x1="137" y1="55" x2="153" y2="55" stroke="#3B82F6" stroke-width="2.5" stroke-linecap="round" />
          </svg>
          <p class="text-gray-700 font-medium mb-2">Add students to this class</p>
          <p class="text-sm text-gray-500 mb-5 text-center max-w-xs">Share the class code with your students so they can join this class.</p>
          <button
            class="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
            @click="showCodeModal = true"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
            </svg>
            Invite students
          </button>
        </div>
      </section>
    </div>

    <!-- Invite modal with class code -->
    <UiAppModal v-model="showCodeModal" title="Invite Students">
      <div v-if="classData" class="space-y-4">
        <p class="text-sm text-gray-600">Share this class code with your students. They can use it to join your class.</p>
        <ClassCodeDisplay :code="classData.classCode" />
        <div class="bg-gray-50 rounded-lg p-4">
          <h4 class="text-sm font-medium text-gray-900 mb-2">How students join:</h4>
          <ol class="text-sm text-gray-600 space-y-1.5 list-decimal list-inside">
            <li>Student signs in to EduRoom</li>
            <li>Clicks "Join Class" from their dashboard</li>
            <li>Enters the class code above</li>
          </ol>
        </div>
      </div>
    </UiAppModal>
  </div>
</template>
