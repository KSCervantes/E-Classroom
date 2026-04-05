<script setup lang="ts">
import { getFirebaseErrorMessage } from '~/utils/firebaseError'

const props = defineProps<{
  modelValue: boolean
  classId: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const { currentUser } = useAuth()
const { scheduleMeeting } = useScheduledMeetings()

const title = ref('')
const description = ref('')
const date = ref('')
const time = ref('')
const duration = ref(60)
const saving = ref(false)
const error = ref('')

const durationOptions = [
  { label: '15 min', value: 15 },
  { label: '30 min', value: 30 },
  { label: '45 min', value: 45 },
  { label: '1 hour', value: 60 },
  { label: '1.5 hours', value: 90 },
  { label: '2 hours', value: 120 },
  { label: '3 hours', value: 180 },
]

// Set default date to today and time to next hour
const initDefaults = () => {
  const now = new Date()
  now.setHours(now.getHours() + 1, 0, 0, 0)
  date.value = now.toISOString().split('T')[0]
  time.value = now.toTimeString().slice(0, 5)
}

watch(() => props.modelValue, (open) => {
  if (open) {
    title.value = ''
    description.value = ''
    duration.value = 60
    error.value = ''
    saving.value = false
    initDefaults()
  }
})

const minDate = computed(() => new Date().toISOString().split('T')[0])

const handleSubmit = async () => {
  if (!title.value.trim()) {
    error.value = 'Please enter a meeting title'
    return
  }
  if (!date.value || !time.value) {
    error.value = 'Please select date and time'
    return
  }

  const scheduledAt = new Date(`${date.value}T${time.value}`)
  if (scheduledAt <= new Date()) {
    error.value = 'Meeting must be scheduled in the future'
    return
  }

  saving.value = true
  error.value = ''

  try {
    await scheduleMeeting(
      props.classId,
      { title: title.value.trim(), description: description.value.trim(), scheduledAt, duration: duration.value },
      currentUser.value!.uid,
    )
    emit('update:modelValue', false)
  } catch (e: any) {
    error.value = getFirebaseErrorMessage(e, 'Failed to schedule meeting')
  } finally {
    saving.value = false
  }
}

const close = () => emit('update:modelValue', false)
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="close" />

        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 pt-6 pb-2">
            <div>
              <h2 class="text-lg font-bold text-gray-900">Schedule Meeting</h2>
              <p class="text-sm text-gray-500">Set a date and time for your class meeting</p>
            </div>
            <button
              @click="close"
              class="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Form -->
          <form @submit.prevent="handleSubmit" class="px-6 pb-6 pt-4 space-y-4">
            <!-- Title -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                v-model="title"
                type="text"
                placeholder="e.g. Weekly Review Session"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <!-- Description -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Description <span class="text-gray-400 font-normal">(optional)</span></label>
              <textarea
                v-model="description"
                rows="2"
                placeholder="What will this meeting cover?"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              />
            </div>

            <!-- Date & Time row -->
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  v-model="date"
                  type="date"
                  :min="minDate"
                  class="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Time</label>
                <input
                  v-model="time"
                  type="time"
                  class="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <!-- Duration -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Duration</label>
              <select
                v-model="duration"
                class="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option v-for="opt in durationOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
            </div>

            <!-- Error -->
            <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

            <!-- Actions -->
            <div class="flex items-center justify-end gap-3 pt-2">
              <button type="button" @click="close" class="px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                Cancel
              </button>
              <button
                type="submit"
                :disabled="saving"
                class="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <svg v-if="saving" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {{ saving ? 'Scheduling...' : 'Schedule Meeting' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-active .relative,
.modal-leave-active .relative {
  transition: transform 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .relative {
  transform: scale(0.95);
}
</style>
