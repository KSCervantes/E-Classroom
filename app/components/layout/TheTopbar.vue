<script setup lang="ts">
const emit = defineEmits<{
  toggleSidebar: []
}>()

const { currentUser, logout } = useAuth()
const showDropdown = ref(false)

const initials = computed(() => {
  if (!currentUser.value?.displayName) return '?'
  return currentUser.value.displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
})
</script>

<template>
  <header class="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-30 flex items-center justify-between px-4 md:px-6">
    <div class="flex items-center gap-3">
      <!-- Mobile hamburger -->
      <button class="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 text-gray-600" @click="emit('toggleSidebar')">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <NuxtLink to="/" class="text-xl font-bold text-blue-600">EduRoom</NuxtLink>
      <span v-if="currentUser" class="text-xs font-medium px-2 py-0.5 rounded-full" :class="currentUser.role === 'teacher' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'">
        {{ currentUser.role }}
      </span>
    </div>

    <div v-if="currentUser" class="relative">
      <button
        class="flex items-center gap-2 hover:bg-gray-100 rounded-lg px-3 py-2 transition-colors"
        @click="showDropdown = !showDropdown"
      >
        <div class="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-medium">
          {{ initials }}
        </div>
        <span class="text-sm font-medium text-gray-700 hidden sm:inline">{{ currentUser.displayName }}</span>
      </button>

      <div
        v-if="showDropdown"
        class="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
        @click="showDropdown = false"
      >
        <div class="px-4 py-2 border-b border-gray-100">
          <p class="text-sm font-medium text-gray-900">{{ currentUser.displayName }}</p>
          <p class="text-xs text-gray-500">{{ currentUser.email }}</p>
        </div>
        <button
          class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
          @click="logout"
        >
          Sign out
        </button>
      </div>
    </div>
  </header>
</template>
