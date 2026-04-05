<script setup lang="ts">
definePageMeta({ layout: 'student', middleware: ['auth', 'student-only'] })
</script>

<template>
  <div class="max-w-md">
    <h1 class="text-2xl font-bold text-gray-900 mb-6">Join a Class</h1>
    <UiAppCard>
      <ClassJoinClassForm />
    </UiAppCard>
  </div>
</template>
