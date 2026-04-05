<script setup lang="ts">
import type { Class, ScheduledMeeting } from '~/types'
import { getScheduledMeetingRoomName } from '~/utils/meetingSchedule'

definePageMeta({ layout: 'teacher', middleware: ['auth', 'teacher-only'] })

const route = useRoute()
const classId = route.params.classId as string
const { getClass } = useClasses()
const { currentUser } = useAuth()
const {
  meetingActive,
  meetingRoomName,
  startMeeting,
  endMeeting,
  subscribeMeetingStatus,
  cleanup: meetingCleanup,
} = useMeeting()
const {
  meetings: scheduledMeetings,
  subscribeToMeetings,
  cancelMeeting,
  completeMeeting,
  cleanup: scheduleCleanup,
} = useScheduledMeetings()

const classData = ref<Class | null>(null)
const loading = ref(true)
const showShareModal = ref(false)
const showScheduleModal = ref(false)
const meetingActionLoading = ref(false)

onMounted(async () => {
  classData.value = await getClass(classId)
  subscribeMeetingStatus(classId)
  subscribeToMeetings(classId)
  loading.value = false
})

onUnmounted(() => {
  meetingCleanup()
  scheduleCleanup()
})

const handleStartFromSchedule = async (meeting: ScheduledMeeting) => {
  meetingActionLoading.value = true

  try {
    await startMeeting(classId, getScheduledMeetingRoomName(classId, meeting.id))
    await completeMeeting(classId, meeting.id)
  } finally {
    meetingActionLoading.value = false
  }
}

const handleCancelScheduled = async (meeting: ScheduledMeeting) => {
  await cancelMeeting(classId, meeting.id)
}

const handleStartMeeting = async () => {
  const scheduledMeeting = scheduledMeetings.value[0] || null

  if (scheduledMeeting) {
    await handleStartFromSchedule(scheduledMeeting)
    return
  }

  meetingActionLoading.value = true

  try {
    await startMeeting(classId)
  } finally {
    meetingActionLoading.value = false
  }
}

const handleEndMeeting = async () => {
  meetingActionLoading.value = true

  try {
    await endMeeting(classId)
  } finally {
    meetingActionLoading.value = false
  }
}
</script>

<template>
  <div>
    <!-- Header -->
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-3">
        <NuxtLink :to="`/teacher/classes/${classId}`" class="text-gray-400 hover:text-gray-600">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </NuxtLink>
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-xl font-bold text-gray-900">Meeting</h1>
            <span v-if="meetingActive" class="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-green-50 text-xs text-green-700 font-medium">
              <span class="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              Live
            </span>
          </div>
          <p v-if="classData" class="text-xs text-gray-500">{{ classData.name }}</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <!-- Schedule button -->
        <button
          v-if="!meetingActive"
          @click="showScheduleModal = true"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Schedule
        </button>
        <!-- Share button (only when meeting is active) -->
        <button
          v-if="meetingActive"
          @click="showShareModal = true"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          Share
        </button>
        <UiAppButton
          v-if="!meetingActive"
          :loading="meetingActionLoading"
          @click="handleStartMeeting"
        >
          Start Meeting
        </UiAppButton>
        <UiAppButton
          v-else
          variant="danger"
          :loading="meetingActionLoading"
          @click="handleEndMeeting"
        >
          End Meeting
        </UiAppButton>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <UiAppLoadingSpinner />
    </div>

    <!-- Jitsi meeting embed -->
    <div v-else-if="meetingActive && meetingRoomName && currentUser" class="h-[calc(100vh-12rem)] rounded-xl overflow-hidden border border-gray-200">
      <ClientOnly>
        <MeetingJitsiMeeting :room-name="meetingRoomName" :user-name="currentUser.displayName" />
      </ClientOnly>
    </div>

    <!-- No active meeting -->
    <div v-else>
      <!-- Upcoming scheduled meetings -->
      <div v-if="scheduledMeetings.length > 0" class="mb-8">
        <h2 class="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Upcoming Meetings ({{ scheduledMeetings.length }})
        </h2>
        <div class="space-y-3">
          <MeetingScheduleCard
            v-for="m in scheduledMeetings"
            :key="m.id"
            :meeting="m"
            :is-teacher="true"
            @start="handleStartFromSchedule"
            @cancel="handleCancelScheduled"
          />
        </div>
      </div>

      <!-- Idle state -->
      <div class="flex flex-col items-center justify-center py-16 text-center">
        <div class="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-5">
          <svg class="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-1">No active meeting</h3>
        <p class="text-sm text-gray-500 max-w-sm">Start a meeting now or schedule one for later. Students will be notified when a meeting is active.</p>
        <div class="flex items-center gap-3 mt-5">
          <button
            @click="showScheduleModal = true"
            class="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Schedule for Later
          </button>
        </div>
        <div v-if="classData" class="mt-4 flex items-center gap-2 text-xs text-gray-400">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-1.997M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
          {{ (classData.studentIds?.length || 0) }} student{{ (classData.studentIds?.length || 0) === 1 ? '' : 's' }} can join
        </div>
      </div>
    </div>

    <!-- Modals -->
    <MeetingShareModal
      v-model="showShareModal"
      :class-id="classId"
      :class-name="classData?.name"
    />
    <MeetingScheduleModal
      v-model="showScheduleModal"
      :class-id="classId"
    />
  </div>
</template>
