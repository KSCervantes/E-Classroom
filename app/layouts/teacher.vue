<script setup lang="ts">
const sidebarOpen = ref(false)
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <LayoutTheTopbar @toggle-sidebar="sidebarOpen = !sidebarOpen" />

    <!-- Mobile overlay -->
    <div v-if="sidebarOpen" class="fixed inset-0 bg-black/50 z-20 lg:hidden" @click="sidebarOpen = false" />

    <!-- Sidebar -->
    <aside
      class="fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-gray-200 z-20 overflow-y-auto transition-transform lg:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <nav class="p-4 space-y-1">
        <LayoutTeacherSidebarNav @click="sidebarOpen = false" />
      </nav>
    </aside>

    <main class="pt-16 lg:pl-64">
      <div class="p-4 md:p-6">
        <slot />
      </div>
    </main>
  </div>
</template>
