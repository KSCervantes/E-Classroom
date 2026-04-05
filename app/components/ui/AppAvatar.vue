<script setup lang="ts">
const props = defineProps<{
  src?: string
  name?: string
  size?: 'sm' | 'md' | 'lg'
}>()

const initials = computed(() => {
  if (!props.name) return '?'
  return props.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
})

const sizeClasses: Record<string, string> = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
}
</script>

<template>
  <div
    class="rounded-full bg-blue-600 text-white flex items-center justify-center font-medium shrink-0"
    :class="sizeClasses[size || 'md']"
  >
    <img v-if="src" :src="src" :alt="name" class="w-full h-full rounded-full object-cover" />
    <span v-else>{{ initials }}</span>
  </div>
</template>
