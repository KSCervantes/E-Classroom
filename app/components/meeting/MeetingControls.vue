<script setup lang="ts">
const props = defineProps<{
  classId: string
  isTeacher: boolean
  preferredRoomName?: string | null
}>()

const { meetingActive, meetingRoomName, startMeeting, endMeeting, subscribeMeetingStatus, cleanup } = useMeeting()
const loading = ref(false)

onMounted(() => {
  subscribeMeetingStatus(props.classId)
})

onUnmounted(() => {
  cleanup()
})

const handleStart = async () => {
  loading.value = true
  await startMeeting(props.classId, props.preferredRoomName)
  loading.value = false
}

const handleEnd = async () => {
  loading.value = true
  await endMeeting(props.classId)
  loading.value = false
}
</script>

<template>
  <div>
    <div v-if="isTeacher" class="flex items-center gap-3">
      <UiAppButton v-if="!meetingActive" :loading="loading" @click="handleStart">
        Start Meeting
      </UiAppButton>
      <UiAppButton v-else variant="danger" :loading="loading" @click="handleEnd">
        End Meeting
      </UiAppButton>
    </div>
    <div v-else>
      <div v-if="!meetingActive" class="text-center py-8 text-gray-500">
        <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
        <p class="font-medium">No active meeting</p>
        <p class="text-sm mt-1">Your teacher will start the meeting when ready.</p>
      </div>
    </div>
  </div>
</template>
