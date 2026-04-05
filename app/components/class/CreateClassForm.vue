<script setup lang="ts">
const { currentUser } = useAuth()
const { createClass } = useClasses()

const name = ref('')
const description = ref('')
const subject = ref('')
const section = ref('')
const loading = ref(false)
const error = ref('')

const handleCreate = async () => {
  if (!currentUser.value) return
  loading.value = true
  error.value = ''

  try {
    const newClass = await createClass({
      name: name.value,
      description: description.value,
      subject: subject.value || undefined,
      section: section.value || undefined,
      teacherId: currentUser.value.uid,
      teacherName: currentUser.value.displayName,
    })
    await navigateTo(`/teacher/classes/${newClass.id}`)
  } catch (e: any) {
    error.value = e.message || 'Failed to create class'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form @submit.prevent="handleCreate" class="space-y-5">
    <div v-if="error" class="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
      {{ error }}
    </div>

    <UiAppInput v-model="name" label="Class Name" placeholder="e.g., Mathematics 101" required />
    <UiAppTextarea v-model="description" label="Description" placeholder="What is this class about?" required />
    <div class="grid grid-cols-2 gap-4">
      <UiAppInput v-model="subject" label="Subject" placeholder="e.g., Math" />
      <UiAppInput v-model="section" label="Section" placeholder="e.g., Section A" />
    </div>

    <div class="flex items-center gap-3">
      <UiAppButton type="submit" :loading="loading">Create Class</UiAppButton>
      <NuxtLink to="/teacher/classes">
        <UiAppButton variant="ghost">Cancel</UiAppButton>
      </NuxtLink>
    </div>
  </form>
</template>
