<script setup lang="ts">
definePageMeta({ layout: 'teacher', middleware: ['auth', 'teacher-only'] })
</script>

<template>
  <div class="max-w-xl">
    <h1 class="text-2xl font-bold text-gray-900 mb-6">Create a New Class</h1>
    <UiAppCard>
      <ClassCreateClassForm />
    </UiAppCard>
  </div>
</template>
