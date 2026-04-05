<script setup lang="ts">
const props = withDefaults(defineProps<{
  classId: string
  activeTab?: 'stream' | 'classwork' | 'people' | null
  utilityActive?: 'chat' | 'meeting' | null
  meetingActive?: boolean
  joinableMeeting?: boolean
}>(), {
  activeTab: null,
  utilityActive: null,
  meetingActive: false,
  joinableMeeting: false,
})

const tabs = [
  { key: 'stream', label: 'Stream', to: `/student/classes/${props.classId}` },
  { key: 'classwork', label: 'Classwork', to: `/student/classes/${props.classId}/classwork` },
  { key: 'people', label: 'People', to: `/student/classes/${props.classId}/people` },
] as const

const meetingLabel = computed(() => props.meetingActive || props.joinableMeeting ? 'Join Meeting' : 'Meeting')
</script>

<template>
  <div class="mb-6 overflow-hidden rounded-[1.75rem] border border-gray-200 bg-white shadow-sm">
    <div class="flex flex-col gap-2 px-6 pt-2 sm:flex-row sm:items-end sm:justify-between">
      <div class="flex overflow-x-auto">
        <NuxtLink
          v-for="tab in tabs"
          :key="tab.key"
          :to="tab.to"
          class="inline-flex shrink-0 items-center border-b-2 px-6 py-4 text-[1.02rem] font-medium transition"
          :class="props.activeTab === tab.key
            ? 'border-blue-600 text-blue-700'
            : 'border-transparent text-gray-700 hover:border-gray-300 hover:text-gray-900'"
        >
          {{ tab.label }}
        </NuxtLink>
      </div>

      <div class="flex items-center gap-3 px-1 pb-4 sm:px-0">
        <NuxtLink
          :to="`/student/classes/${props.classId}/chat`"
          class="inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium transition"
          :class="props.utilityActive === 'chat'
            ? 'border-blue-200 bg-blue-50 text-blue-700'
            : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:text-gray-900'"
        >
          Chat
        </NuxtLink>

        <NuxtLink
          :to="`/student/classes/${props.classId}/meeting`"
          class="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition"
          :class="props.utilityActive === 'meeting'
            ? 'border-blue-200 bg-blue-50 text-blue-700'
            : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:text-gray-900'"
        >
          <span
            v-if="props.meetingActive || props.joinableMeeting"
            class="h-2 w-2 rounded-full bg-current animate-pulse"
          />
          {{ meetingLabel }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
