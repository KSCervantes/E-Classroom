<script setup lang="ts">
const links = [
  { to: '/teacher', label: 'Home', icon: 'home' },
  { to: '/teacher/classes', label: 'My Classes', icon: 'book' },
  { to: '/teacher/classes/create', label: 'Create Class', icon: 'plus' },
]

const icons: Record<string, string> = {
  home: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  book: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  plus: 'M12 4v16m8-8H4',
}
</script>

<template>
  <div class="space-y-1">
    <NuxtLink
      v-for="link in links"
      :key="link.to"
      :to="link.to"
      class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
      active-class="bg-blue-50 text-blue-700"
      :class="$route.path === link.to ? '' : 'text-gray-600 hover:bg-gray-100'"
    >
      <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" :d="icons[link.icon]" />
      </svg>
      {{ link.label }}
    </NuxtLink>
  </div>
</template>
