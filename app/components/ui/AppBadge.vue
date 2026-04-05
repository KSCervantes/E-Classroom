<script setup lang="ts">
defineProps<{
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'gray' | 'purple'
}>()

const colorClasses: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-700',
  green: 'bg-green-100 text-green-700',
  red: 'bg-red-100 text-red-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  gray: 'bg-gray-100 text-gray-700',
  purple: 'bg-purple-100 text-purple-700',
}
</script>

<template>
  <span
    class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
    :class="colorClasses[color || 'blue']"
  >
    <slot />
  </span>
</template>
