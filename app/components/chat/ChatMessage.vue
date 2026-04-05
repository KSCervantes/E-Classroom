<script setup lang="ts">
import type { ChatMessage } from '~/types'

defineProps<{
  message: ChatMessage
  isOwn: boolean
}>()

const formatTime = (timestamp: any) => {
  if (!timestamp?.toDate) return ''
  return timestamp.toDate().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}
</script>

<template>
  <div class="flex gap-2.5" :class="isOwn ? 'flex-row-reverse' : ''">
    <!-- Avatar -->
    <div
      class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white shrink-0"
      :class="message.senderRole === 'teacher' ? 'bg-blue-600' : 'bg-green-600'"
    >
      {{ message.senderName?.charAt(0)?.toUpperCase() || '?' }}
    </div>

    <!-- Bubble -->
    <div class="max-w-[75%]">
      <!-- Name & role -->
      <div class="flex items-center gap-1.5 mb-1" :class="isOwn ? 'flex-row-reverse' : ''">
        <span class="text-xs font-semibold" :class="message.senderRole === 'teacher' ? 'text-blue-700' : 'text-gray-800'">
          {{ message.senderName }}
        </span>
        <span
          v-if="message.senderRole === 'teacher'"
          class="text-[10px] font-medium px-1.5 py-0.5 rounded bg-blue-100 text-blue-600"
        >
          Teacher
        </span>
        <span class="text-[10px] text-gray-400">{{ formatTime(message.createdAt) }}</span>
      </div>

      <!-- Message body -->
      <div
        class="px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words"
        :class="isOwn
          ? 'bg-blue-600 text-white rounded-tr-sm'
          : 'bg-gray-100 text-gray-900 rounded-tl-sm'"
      >
        {{ message.content }}
      </div>
    </div>
  </div>
</template>
