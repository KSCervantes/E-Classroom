<script setup lang="ts">
import { doc, getDoc } from 'firebase/firestore'
import { useFirebaseApp } from '~/utils/firebase'
import type { User } from '~/types'

const props = defineProps<{
  studentIds: string[]
  classId: string
  isTeacher?: boolean
}>()

const emit = defineEmits<{
  removed: [studentId: string]
}>()

const { db } = useFirebaseApp()
const { removeStudent } = useClasses()
const students = ref<User[]>([])
const loading = ref(true)
const removingId = ref<string | null>(null)
const showMenuId = ref<string | null>(null)

onMounted(async () => {
  const results: User[] = []
  for (const uid of props.studentIds) {
    const snap = await getDoc(doc(db, 'users', uid))
    if (snap.exists()) {
      results.push({ uid, ...snap.data() } as User)
    }
  }
  students.value = results.sort((a, b) => a.displayName.localeCompare(b.displayName))
  loading.value = false
})

const handleRemove = async (studentId: string) => {
  removingId.value = studentId
  showMenuId.value = null
  await removeStudent(props.classId, studentId)
  students.value = students.value.filter((s) => s.uid !== studentId)
  removingId.value = null
  emit('removed', studentId)
}

const toggleMenu = (uid: string) => {
  showMenuId.value = showMenuId.value === uid ? null : uid
}
</script>

<template>
  <div>
    <div v-if="loading" class="flex justify-center py-8">
      <UiAppLoadingSpinner />
    </div>
    <div v-else class="divide-y divide-gray-100">
      <div
        v-for="student in students"
        :key="student.uid"
        class="flex items-center justify-between py-3.5 px-1 hover:bg-gray-50 rounded-lg transition-colors group"
        :class="{ 'opacity-50': removingId === student.uid }"
      >
        <div class="flex items-center gap-4">
          <UiAppAvatar :name="student.displayName" size="lg" />
          <div>
            <p class="text-sm font-medium text-gray-900">{{ student.displayName }}</p>
            <p class="text-xs text-gray-500">{{ student.email }}</p>
          </div>
        </div>

        <!-- Actions (teacher only) -->
        <div v-if="isTeacher" class="relative">
          <button
            class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity"
            @click="toggleMenu(student.uid)"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </button>

          <!-- Dropdown -->
          <div
            v-if="showMenuId === student.uid"
            class="absolute right-0 mt-1 w-44 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10"
          >
            <button
              class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
              @click="handleRemove(student.uid)"
            >
              <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M22 10.5h-6m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
              </svg>
              Remove student
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
