<script setup lang="ts">
defineProps<{
  modelValue: 'teacher' | 'student'
}>()

defineEmits<{
  'update:modelValue': [value: 'teacher' | 'student']
}>()
</script>

<template>
  <div>
    <label class="block text-sm font-medium text-gray-700 mb-2">I am a</label>
    <div class="grid grid-cols-2 gap-3">
      <button
        type="button"
        class="flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors"
        :class="modelValue === 'student' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'"
        @click="$emit('update:modelValue', 'student')"
      >
        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
        </svg>
        <span class="text-sm font-medium">Student</span>
      </button>
      <button
        type="button"
        class="flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors"
        :class="modelValue === 'teacher' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'"
        @click="$emit('update:modelValue', 'teacher')"
      >
        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
        </svg>
        <span class="text-sm font-medium">Teacher</span>
      </button>
    </div>
  </div>
</template>
