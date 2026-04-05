<script setup lang="ts">
const props = defineProps<{
  classId: string
  assignmentId: string
}>()

const emit = defineEmits<{
  submitted: []
}>()

const { currentUser } = useAuth()
const { submitWork } = useSubmissions()
const { uploadMultipleFiles, progress, uploading } = useStorage()

const textContent = ref('')
const files = ref<File[]>([])
const loading = ref(false)
const error = ref('')
const success = ref(false)

const onFileChange = (e: Event) => {
  const input = e.target as HTMLInputElement
  if (input.files) {
    files.value = Array.from(input.files)
  }
}

const handleSubmit = async () => {
  if (!currentUser.value) return
  if (!textContent.value && files.value.length === 0) {
    error.value = 'Please provide a written answer or upload files'
    return
  }

  loading.value = true
  error.value = ''

  try {
    let fileURLs: string[] = []
    if (files.value.length > 0) {
      fileURLs = await uploadMultipleFiles(
        files.value,
        `classes/${props.classId}/submissions/${currentUser.value.uid}`
      )
    }

    await submitWork(props.classId, props.assignmentId, {
      studentId: currentUser.value.uid,
      studentName: currentUser.value.displayName,
      textContent: textContent.value,
      fileURLs,
    })
    success.value = true
    emit('submitted')
  } catch (e: any) {
    error.value = e.message || 'Failed to submit'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <div v-if="success" class="p-4 rounded-lg bg-green-50 border border-green-200 text-green-700">
      <p class="font-medium">Submitted successfully!</p>
      <p class="text-sm mt-1">Your work has been turned in.</p>
    </div>

    <form v-else @submit.prevent="handleSubmit" class="space-y-5">
      <div v-if="error" class="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
        {{ error }}
      </div>

      <UiAppTextarea
        v-model="textContent"
        label="Your Answer"
        placeholder="Write your answer here..."
        rows="6"
      />

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Upload Files</label>
        <input
          type="file"
          multiple
          class="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          @change="onFileChange"
        />
        <p v-if="files.length > 0" class="text-xs text-gray-500 mt-1">{{ files.length }} file(s) selected</p>
      </div>

      <div v-if="uploading" class="w-full bg-gray-200 rounded-full h-2">
        <div class="bg-blue-600 h-2 rounded-full transition-all" :style="{ width: progress + '%' }" />
      </div>

      <UiAppButton type="submit" :loading="loading">Turn in</UiAppButton>
    </form>
  </div>
</template>
