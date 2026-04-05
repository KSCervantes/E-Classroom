<script setup lang="ts">
defineProps<{
  code: string
}>()

const copied = ref(false)

const copyCode = async (code: string) => {
  await navigator.clipboard.writeText(code)
  copied.value = true
  setTimeout(() => { copied.value = false }, 2000)
}
</script>

<template>
  <div class="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
    <div>
      <p class="text-xs text-gray-500 mb-1">Class Code</p>
      <p class="text-2xl font-mono font-bold text-gray-900 tracking-widest">{{ code }}</p>
    </div>
    <button
      class="ml-auto px-3 py-1.5 text-sm font-medium rounded-lg transition-colors"
      :class="copied ? 'bg-green-100 text-green-700' : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'"
      @click="copyCode(code)"
    >
      {{ copied ? 'Copied!' : 'Copy' }}
    </button>
  </div>
</template>
