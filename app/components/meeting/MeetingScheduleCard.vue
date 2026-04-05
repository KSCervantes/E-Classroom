<script setup lang="ts">
import type { ScheduledMeeting } from '~/types'
import {
  SCHEDULED_MEETING_EARLY_JOIN_WINDOW_MINUTES,
} from '~/utils/meetingSchedule'

const props = defineProps<{
  meeting: ScheduledMeeting
  isTeacher?: boolean
  canJoin?: boolean
}>()

const emit = defineEmits<{
  start: [meeting: ScheduledMeeting]
  cancel: [meeting: ScheduledMeeting]
  join: [meeting: ScheduledMeeting]
}>()

const now = ref(new Date())
let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  timer = setInterval(() => { now.value = new Date() }, 30000)
})
onUnmounted(() => {
  if (timer) clearInterval(timer)
})

const scheduledDate = computed(() => {
  if (!props.meeting.scheduledAt?.toDate) return ''
  return props.meeting.scheduledAt.toDate().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
})

const scheduledTime = computed(() => {
  if (!props.meeting.scheduledAt?.toDate) return ''
  return props.meeting.scheduledAt.toDate().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
})

const durationLabel = computed(() => {
  const mins = props.meeting.duration
  if (mins < 60) return `${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m > 0 ? `${h}h ${m}m` : `${h} hour${h > 1 ? 's' : ''}`
})

const timeUntil = computed(() => {
  if (!props.meeting.scheduledAt?.toDate) return ''
  const diff = props.meeting.scheduledAt.toDate().getTime() - now.value.getTime()
  if (diff <= 0) return 'Starting now'

  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `in ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `in ${hours}h ${mins % 60}m`
  const days = Math.floor(hours / 24)
  return `in ${days} day${days > 1 ? 's' : ''}`
})

const isStartingSoon = computed(() => {
  if (!props.meeting.scheduledAt?.toDate) return false
  const diff = props.meeting.scheduledAt.toDate().getTime() - now.value.getTime()
  return diff <= 15 * 60000 && diff > 0
})

const isPastDue = computed(() => {
  if (!props.meeting.scheduledAt?.toDate) return false
  return props.meeting.scheduledAt.toDate().getTime() <= now.value.getTime()
})

const joinLabel = computed(() => 'Join Meeting')

const statusText = computed(() => {
  if (props.canJoin) return 'Room open'
  if (isPastDue.value) return 'Closed'
  return timeUntil.value
})
</script>

<template>
  <div
    class="border rounded-xl p-4 transition-colors"
    :class="isPastDue ? 'border-blue-200 bg-blue-50/50' : isStartingSoon ? 'border-amber-200 bg-amber-50/30' : 'border-gray-200 bg-white'"
  >
    <div class="flex items-start justify-between gap-3">
      <!-- Left: Icon + details -->
      <div class="flex items-start gap-3 min-w-0">
        <div
          class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
          :class="isPastDue ? 'bg-blue-100' : isStartingSoon ? 'bg-amber-100' : 'bg-gray-100'"
        >
          <svg
            class="w-5 h-5"
            :class="isPastDue ? 'text-blue-600' : isStartingSoon ? 'text-amber-600' : 'text-gray-500'"
            fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </div>
        <div class="min-w-0">
          <h4 class="font-medium text-gray-900 text-sm truncate">{{ meeting.title }}</h4>
          <p v-if="meeting.description" class="text-xs text-gray-500 mt-0.5 line-clamp-1">{{ meeting.description }}</p>
          <div class="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
            <!-- Date -->
            <span class="flex items-center gap-1">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {{ scheduledDate }}
            </span>
            <!-- Time -->
            <span class="flex items-center gap-1">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6l4 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {{ scheduledTime }}
            </span>
            <!-- Duration -->
            <span>{{ durationLabel }}</span>
          </div>
        </div>
      </div>

      <!-- Right: Countdown + actions -->
      <div class="flex flex-col items-end gap-2 shrink-0">
        <span
          class="text-xs font-medium px-2 py-0.5 rounded-full"
          :class="canJoin ? 'bg-green-100 text-green-700' : isPastDue ? 'bg-blue-100 text-blue-700' : isStartingSoon ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'"
        >
          {{ statusText }}
        </span>

        <div v-if="isTeacher" class="flex items-center gap-1.5">
          <button
            @click="emit('start', meeting)"
            class="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            </svg>
            Start Now
          </button>
          <button
            @click="emit('cancel', meeting)"
            class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Cancel meeting"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div v-else-if="canJoin" class="flex items-center gap-1.5">
          <button
            @click="emit('join', meeting)"
            class="inline-flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded-lg hover:bg-green-700 transition-colors"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            {{ joinLabel }}
          </button>
        </div>
        <p v-else class="text-xs text-gray-400">
          Opens {{ SCHEDULED_MEETING_EARLY_JOIN_WINDOW_MINUTES }} min early
        </p>
      </div>
    </div>
  </div>
</template>
