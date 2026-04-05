<script setup lang="ts">
import { getFirebaseErrorMessage } from '~/utils/firebaseError'
import type { Assignment, AssignmentKind } from '~/types'
import { ASSIGNMENT_KIND_CONFIGS, getAssignmentKindConfig } from '~/utils/assignmentKinds'

const props = withDefaults(defineProps<{
  classId: string
  redirectOnSuccess?: boolean
  cancelTo?: string
  presetKind?: AssignmentKind | null
}>(), {
  redirectOnSuccess: true,
  presetKind: null,
})

const emit = defineEmits<{
  created: [assignment: Assignment]
  cancel: []
}>()

const { currentUser } = useAuth()
const { createAssignment } = useAssignments()
const { uploadMultipleFiles } = useStorage()

const selectedKind = ref<AssignmentKind>(props.presetKind || 'assignment')
const title = ref('')
const description = ref('')
const dueDate = ref('')
const maxPoints = ref(100)
const files = ref<File[]>([])
const loading = ref(false)
const error = ref('')

const resolvedCancelTo = computed(() => (
  props.cancelTo || `/teacher/classes/${props.classId}`
))

const selectedKindConfig = computed(() => getAssignmentKindConfig(selectedKind.value))
const showKindSelector = computed(() => !props.presetKind)
const requiresDueDate = computed(() => selectedKindConfig.value.requiresDueDate)
const requiresPoints = computed(() => selectedKindConfig.value.requiresPoints)
const supportsAttachments = computed(() => selectedKindConfig.value.supportsAttachments)
const descriptionLabel = computed(() => selectedKind.value === 'question' ? 'Question details' : 'Instructions')
const descriptionPlaceholder = computed(() => {
  switch (selectedKind.value) {
    case 'question':
      return 'Write the question prompt...'
    case 'material':
      return 'Describe the material...'
    case 'topic':
      return 'Add a short topic description...'
    default:
      return 'Describe the assignment...'
  }
})

watch(() => props.presetKind, (value) => {
  if (value) {
    selectedKind.value = value
  }
})

const resetForm = () => {
  selectedKind.value = props.presetKind || 'assignment'
  title.value = ''
  description.value = ''
  dueDate.value = ''
  maxPoints.value = 100
  files.value = []
  error.value = ''
}

const onFileChange = (e: Event) => {
  const input = e.target as HTMLInputElement
  if (input.files) {
    files.value = Array.from(input.files)
  }
}

const handleCancel = () => {
  emit('cancel')
}

const handleCreate = async () => {
  if (!currentUser.value) return
  loading.value = true
  error.value = ''

  try {
    let attachmentURLs: string[] = []
    if (files.value.length > 0) {
      attachmentURLs = await uploadMultipleFiles(
        files.value,
        `classes/${props.classId}/assignments`
      )
    }

    const assignment = await createAssignment(props.classId, {
      title: title.value,
      description: description.value,
      type: selectedKindConfig.value.storedType,
      kind: selectedKind.value,
      dueDate: requiresDueDate.value ? new Date(dueDate.value) : null,
      maxPoints: requiresPoints.value ? maxPoints.value : null,
      attachmentURLs,
      createdBy: currentUser.value.uid,
    })

    emit('created', assignment)

    if (props.redirectOnSuccess) {
      await navigateTo(`/teacher/classes/${props.classId}`)
      return
    }

    resetForm()
  } catch (e: any) {
    error.value = getFirebaseErrorMessage(e, 'Failed to create assignment')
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

    <div v-if="showKindSelector">
      <label class="block text-sm font-medium text-gray-700 mb-1">Create</label>
      <select
        v-model="selectedKind"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
      >
        <option
          v-for="kindOption in ASSIGNMENT_KIND_CONFIGS"
          :key="kindOption.kind"
          :value="kindOption.kind"
        >
          {{ kindOption.label }}
        </option>
      </select>
    </div>

    <UiAppInput v-model="title" label="Title" placeholder="e.g., Chapter 5 Homework" required />
    <UiAppTextarea
      v-model="description"
      :label="descriptionLabel"
      :placeholder="descriptionPlaceholder"
      rows="4"
      :required="selectedKind !== 'topic'"
    />

    <div v-if="requiresDueDate || requiresPoints" class="grid grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Due Date <span class="text-red-500">*</span></label>
        <input
          v-model="dueDate"
          type="datetime-local"
          :required="requiresDueDate"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
        />
      </div>
      <UiAppInput
        v-if="requiresPoints"
        v-model.number="maxPoints"
        label="Max Points"
        type="number"
        placeholder="100"
        required
      />
    </div>

    <div v-if="supportsAttachments">
      <label class="block text-sm font-medium text-gray-700 mb-1">Attachments</label>
      <input
        type="file"
        multiple
        class="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        @change="onFileChange"
      />
      <p v-if="files.length > 0" class="text-xs text-gray-500 mt-1">{{ files.length }} file(s) selected</p>
    </div>

    <div class="flex items-center gap-3">
      <UiAppButton type="submit" :loading="loading">Create {{ selectedKindConfig.label.toLowerCase() }}</UiAppButton>
      <NuxtLink v-if="redirectOnSuccess" :to="resolvedCancelTo">
        <UiAppButton variant="ghost">Cancel</UiAppButton>
      </NuxtLink>
      <UiAppButton v-else variant="ghost" @click="handleCancel">Cancel</UiAppButton>
    </div>
  </form>
</template>
