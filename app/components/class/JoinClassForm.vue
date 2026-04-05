<script setup lang="ts">
const { currentUser } = useAuth()
const { joinClass } = useClasses()

const classCode = ref('')
const loading = ref(false)
const error = ref('')

const handleJoin = async () => {
  if (!currentUser.value) return
  loading.value = true
  error.value = ''

  try {
    const cls = await joinClass(classCode.value.toUpperCase(), currentUser.value.uid, currentUser.value.displayName)
    if (!cls) {
      error.value = 'No class found with that code. Please check and try again.'
      return
    }
    await navigateTo(`/student/classes/${cls.id}`)
  } catch (e: any) {
    error.value = e.message || 'Failed to join class'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form @submit.prevent="handleJoin" class="space-y-5">
    <div v-if="error" class="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
      {{ error }}
    </div>

    <UiAppInput
      v-model="classCode"
      label="Class Code"
      placeholder="Enter the 6-character class code"
      required
    />
    <p class="text-sm text-gray-500">Ask your teacher for the class code and enter it here to join the class.</p>

    <div class="flex items-center gap-3">
      <UiAppButton type="submit" :loading="loading">Join Class</UiAppButton>
      <NuxtLink to="/student/classes">
        <UiAppButton variant="ghost">Cancel</UiAppButton>
      </NuxtLink>
    </div>
  </form>
</template>
