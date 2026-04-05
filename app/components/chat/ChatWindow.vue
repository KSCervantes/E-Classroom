<script setup lang="ts">
import type { Class } from '~/types'

const props = defineProps<{
  classId: string
  classData?: Class | null
}>()

const { currentUser } = useAuth()
const { messages, subscribeToMessages, sendMessage, cleanup } = useChat()
const messagesContainer = ref<HTMLDivElement>()

onMounted(() => {
  subscribeToMessages(props.classId)
})

onUnmounted(() => {
  cleanup()
})

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

watch(messages, () => {
  scrollToBottom()
}, { deep: true })

const handleSend = async (content: string) => {
  await sendMessage(props.classId, content)
}

// Group consecutive messages from same sender
const groupedMessages = computed(() => {
  const groups: { date: string; messages: typeof messages.value }[] = []
  let currentDate = ''

  for (const msg of messages.value) {
    const msgDate = msg.createdAt?.toDate
      ? msg.createdAt.toDate().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      : 'Today'

    if (msgDate !== currentDate) {
      currentDate = msgDate
      groups.push({ date: msgDate, messages: [] })
    }

    groups[groups.length - 1]!.messages.push(msg)
  }

  return groups
})

const memberCount = computed(() => {
  if (!props.classData) return 0
  return (props.classData.studentIds?.length || 0) + 1 // +1 for teacher
})
</script>

<template>
  <div class="flex flex-col h-[calc(100vh-10rem)] bg-white rounded-xl border border-gray-200 overflow-hidden">
    <!-- Chat header -->
    <div class="px-5 py-3.5 border-b border-gray-200 bg-white shrink-0">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="font-semibold text-gray-900">{{ classData?.name || 'Class Chat' }}</h2>
          <p class="text-xs text-gray-500 mt-0.5">
            {{ memberCount }} member{{ memberCount === 1 ? '' : 's' }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <div class="flex -space-x-2">
            <div class="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-medium border-2 border-white">
              {{ classData?.teacherName?.charAt(0) || 'T' }}
            </div>
            <div v-if="(classData?.studentIds?.length || 0) > 0" class="w-7 h-7 rounded-full bg-green-600 text-white flex items-center justify-center text-[10px] font-medium border-2 border-white">
              {{ classData?.studentIds?.length }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Messages area -->
    <div ref="messagesContainer" class="flex-1 overflow-y-auto px-5 py-4">
      <!-- Empty state -->
      <div v-if="messages.length === 0" class="flex flex-col items-center justify-center h-full text-center">
        <div class="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
          <svg class="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <h3 class="font-medium text-gray-900 mb-1">No messages yet</h3>
        <p class="text-sm text-gray-500 max-w-xs">Start the conversation! Send a message to everyone in this class.</p>
      </div>

      <!-- Message groups by date -->
      <div v-else class="space-y-6">
        <div v-for="group in groupedMessages" :key="group.date">
          <!-- Date separator -->
          <div class="flex items-center gap-3 my-4">
            <div class="flex-1 h-px bg-gray-200" />
            <span class="text-xs text-gray-400 font-medium shrink-0">{{ group.date }}</span>
            <div class="flex-1 h-px bg-gray-200" />
          </div>

          <!-- Messages -->
          <div class="space-y-3">
            <ChatMessage
              v-for="msg in group.messages"
              :key="msg.id"
              :message="msg"
              :is-own="msg.senderId === currentUser?.uid"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Input -->
    <ChatInput @send="handleSend" />
  </div>
</template>
