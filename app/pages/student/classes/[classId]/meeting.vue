<script setup lang="ts">
import type { Class, ScheduledMeeting } from '~/types'
import {
  SCHEDULED_MEETING_EARLY_JOIN_WINDOW_MINUTES,
  canJoinScheduledMeeting,
  getScheduledMeetingRoomName,
} from '~/utils/meetingSchedule'

definePageMeta({ layout: 'student', middleware: ['auth', 'student-only'] })

const route = useRoute()
const classId = route.params.classId as string
const { getClass } = useClasses()
const { currentUser } = useAuth()
const { meetingActive, meetingRoomName, subscribeMeetingStatus, cleanup: meetingCleanup } = useMeeting()
const {
  meetings: scheduledMeetings,
  subscribeToMeetings,
  cleanup: scheduleCleanup,
} = useScheduledMeetings()

const classData = ref<Class | null>(null)
const loading = ref(true)
const selectedScheduledMeetingId = ref<string | null>(null)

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

const selectedScheduledMeeting = computed(() => (
  selectedScheduledMeetingId.value
    ? scheduledMeetings.value.find((meeting) => meeting.id === selectedScheduledMeetingId.value) || null
    : null
))

const selectedScheduledRoomName = computed(() => (
  selectedScheduledMeeting.value
    ? getScheduledMeetingRoomName(classId, selectedScheduledMeeting.value.id)
    : null
))

const joinableScheduledMeeting = computed(() => (
  selectedScheduledMeeting.value ||
  scheduledMeetings.value.find((meeting) => canJoinScheduledMeeting(meeting)) ||
  null
))

const resolvedMeetingRoomName = computed(() => (
  meetingActive.value
    ? meetingRoomName.value
    : selectedScheduledRoomName.value
))

const handleJoinScheduledMeeting = (meeting: ScheduledMeeting) => {
  selectedScheduledMeetingId.value = meeting.id
}

watch(scheduledMeetings, (meetings) => {
  if (
    !meetingActive.value &&
    selectedScheduledMeetingId.value &&
    !meetings.some((meeting) => meeting.id === selectedScheduledMeetingId.value)
  ) {
    selectedScheduledMeetingId.value = null
  }
})
</script>

<template>
  <div>
    <ClassStudentTopNav
      :class-id="classId"
      utility-active="meeting"
      :meeting-active="meetingActive"
      :joinable-meeting="Boolean(joinableScheduledMeeting)"
    />

    <!-- Header -->
    <div class="flex items-center gap-3 mb-4">
      <NuxtLink :to="`/student/classes/${classId}`" class="text-gray-400 hover:text-gray-600">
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

    <div v-if="loading" class="flex justify-center py-12">
      <UiAppLoadingSpinner />
    </div>

    <!-- Jitsi meeting embed -->
    <div v-else-if="resolvedMeetingRoomName && currentUser" class="h-[calc(100vh-12rem)] rounded-xl overflow-hidden border border-gray-200">
      <ClientOnly>
        <MeetingJitsiMeeting :room-name="resolvedMeetingRoomName" :user-name="currentUser.displayName" />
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
            :is-teacher="false"
            :can-join="canJoinScheduledMeeting(m)"
            @join="handleJoinScheduledMeeting"
          />
        </div>
      </div>

      <!-- Waiting state -->
      <div class="flex flex-col items-center justify-center py-16 text-center">
        <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-5">
          <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-1">No active meeting</h3>
        <p class="text-sm text-gray-500 max-w-sm">
          {{ scheduledMeetings.length > 0
            ? 'Your teacher has meetings scheduled. You can join up to '
              + SCHEDULED_MEETING_EARLY_JOIN_WINDOW_MINUTES
              + ' minutes early, or wait for the teacher to start the meeting.'
            : 'Your teacher hasn\'t started a meeting yet. This page will update automatically when a meeting begins.'
          }}
        </p>
        <div class="mt-6 flex items-center gap-2 text-xs text-gray-400">
          <span class="w-2 h-2 bg-gray-300 rounded-full animate-pulse" />
          Waiting for teacher to start...
        </div>
      </div>
    </div>
  </div>
</template>
