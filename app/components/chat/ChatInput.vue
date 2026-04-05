<script setup lang="ts">
const emit = defineEmits<{
  send: [content: string]
}>()

const message = ref('')
const inputRef = ref<HTMLInputElement>()

const handleSend = () => {
  if (!message.value.trim()) return
  emit('send', message.value)
  message.value = ''
  inputRef.value?.focus()
}
</script>

<template>
  <div class="border-t border-gray-200 bg-white p-3 shrink-0">
    <form @submit.prevent="handleSend" class="flex items-end gap-2">
      <div class="flex-1 relative">
        <input
          ref="inputRef"
          v-model="message"
          type="text"
          placeholder="Type a message..."
          class="w-full px-4 py-2.5 bg-gray-100 border-0 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border focus:border-blue-500 transition-colors"
          @keydown.enter.exact.prevent="handleSend"
        />
      </div>
      <button
        type="submit"
        :disabled="!message.trim()"
        class="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
        </svg>
      </button>
    </form>
  </div>
</template>
