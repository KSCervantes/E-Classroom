<script setup lang="ts">
import { getFirebaseErrorMessage } from '~/utils/firebaseError'
import type { Assignment, AssignmentKind } from '~/types'
import { getAssignmentKindConfig } from '~/utils/assignmentKinds'

interface TopicOption {
  id: string
  title: string
}

const props = withDefaults(defineProps<{
  modelValue: boolean
  classId: string
  className?: string
  presetKind: AssignmentKind
  existingTopics?: TopicOption[]
}>(), {
  className: '',
  existingTopics: () => [],
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  created: [assignment: Assignment]
}>()

const { currentUser } = useAuth()
const { createAssignment } = useAssignments()
const { uploadMultipleFiles } = useStorage()

const title = ref('')
const description = ref('')
const points = ref(100)
const dueMode = ref<'none' | 'custom'>('none')
const dueDate = ref('')
const selectedTopicId = ref('')
const questionType = ref<'short-answer' | 'multiple-choice'>('short-answer')
const studentsCanReply = ref(true)
const studentsCanEditAnswer = ref(false)
const files = ref<File[]>([])
const linkAttachments = ref<string[]>([])
const publishAt = ref('')
const loading = ref(false)
const error = ref('')
const fileInput = ref<HTMLInputElement | null>(null)
const showActionMenu = ref(false)
const showSchedulePopover = ref(false)
const actionMenuRef = ref<HTMLElement | null>(null)

const kindConfig = computed(() => getAssignmentKindConfig(props.presetKind))
const isTopicComposer = computed(() => props.presetKind === 'topic')
const isQuestionComposer = computed(() => props.presetKind === 'question')
const showsPoints = computed(() => kindConfig.value.requiresPoints)
const showsDue = computed(() => kindConfig.value.requiresDueDate)
const showsTopicPicker = computed(() => props.presetKind !== 'topic')
const showsRubric = computed(() => ['assignment', 'quiz-assignment'].includes(props.presetKind))
const supportsAttachments = computed(() => kindConfig.value.supportsAttachments)
const titleLabel = computed(() => props.presetKind === 'question' ? 'Question' : props.presetKind === 'topic' ? 'Topic' : 'Title')
const descriptionLabel = computed(() => props.presetKind === 'material' ? 'Description' : 'Instructions')
const descriptionPlaceholder = computed(() => {
  switch (props.presetKind) {
    case 'question':
      return 'Instructions (optional)'
    case 'material':
      return 'Description (optional)'
    default:
      return 'Instructions (optional)'
  }
})

const headerTitle = computed(() => (
  props.presetKind === 'topic' ? 'Add topic' : kindConfig.value.label
))

const actionLabel = computed(() => {
  switch (props.presetKind) {
    case 'question':
      return 'Ask'
    case 'material':
      return 'Post'
    case 'topic':
      return 'Add topic'
    default:
      return 'Assign'
  }
})

const scheduleActionLabel = computed(() => {
  switch (props.presetKind) {
    case 'question':
      return 'Schedule question'
    case 'material':
      return 'Schedule post'
    default:
      return 'Schedule'
  }
})

const actionDisabled = computed(() => (
  loading.value ||
  !title.value.trim() ||
  (props.presetKind === 'topic' && title.value.trim().length > 100) ||
  (showsDue.value && dueMode.value === 'custom' && !dueDate.value)
))

const scheduleDisabled = computed(() => (
  actionDisabled.value ||
  !publishAt.value ||
  Number.isNaN(new Date(publishAt.value).getTime()) ||
  new Date(publishAt.value).getTime() <= Date.now()
))

const attachmentItems = computed(() => {
  const uploadedFiles = files.value.map((file) => ({
    key: `file-${file.name}`,
    label: file.name,
    sublabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
    type: 'file' as const,
  }))

  const linkedItems = linkAttachments.value.map((link, index) => ({
    key: `link-${index}`,
    label: link,
    sublabel: 'Link',
    type: 'link' as const,
  }))

  return [...uploadedFiles, ...linkedItems]
})

const composerIconPath = computed(() => {
  switch (props.presetKind) {
    case 'question':
      return 'M12 18h.008v.008H12V18zm-3.75-9a3.75 3.75 0 117.034 1.83c-.445.853-1.08 1.37-1.638 1.794-.625.474-1.146.87-1.146 1.626V15m-6-10.5A2.25 2.25 0 018.75 2.25h6.5A2.25 2.25 0 0117.5 4.5v15a2.25 2.25 0 01-2.25 2.25h-6.5A2.25 2.25 0 016.5 19.5v-15z'
    case 'material':
      return 'M7.5 3.75A2.25 2.25 0 005.25 6v12A2.25 2.25 0 007.5 20.25h9A2.25 2.25 0 0018.75 18V9.31a2.25 2.25 0 00-.659-1.591l-3.06-3.06A2.25 2.25 0 0013.44 4H7.5zm5.25 1.5v3.75h3.75'
    case 'topic':
      return 'M3.75 6.75A2.25 2.25 0 016 4.5h12A2.25 2.25 0 0120.25 6.75v2.5A2.25 2.25 0 0118 11.5H6a2.25 2.25 0 01-2.25-2.25v-2.5zm0 8A2.25 2.25 0 016 12.5h12a2.25 2.25 0 012.25 2.25v2.5A2.25 2.25 0 0118 19.5H6a2.25 2.25 0 01-2.25-2.25v-2.5z'
    default:
      return 'M9 2.25H6.75A2.25 2.25 0 004.5 4.5v15A2.25 2.25 0 006.75 21.75h10.5A2.25 2.25 0 0019.5 19.5v-15a2.25 2.25 0 00-2.25-2.25H15m-6 0A2.25 2.25 0 0011.25 4.5h1.5A2.25 2.25 0 0015 2.25m-6 0A2.25 2.25 0 0111.25 4.5h1.5A2.25 2.25 0 0115 2.25m-6 6h6m-6 4.5h6m-6 4.5h3'
  }
})

watch(
  () => [props.modelValue, props.presetKind] as const,
  ([isOpen]) => {
    if (isOpen) {
      resetForm()
    }
  },
  { immediate: true },
)

watch(
  () => props.modelValue,
  (isOpen) => {
    if (!import.meta.client) return
    document.body.style.overflow = isOpen ? 'hidden' : ''
  },
)

const resetForm = () => {
  title.value = ''
  description.value = ''
  points.value = 100
  dueMode.value = 'none'
  dueDate.value = ''
  publishAt.value = ''
  selectedTopicId.value = ''
  questionType.value = 'short-answer'
  studentsCanReply.value = true
  studentsCanEditAnswer.value = false
  files.value = []
  linkAttachments.value = []
  error.value = ''
  showActionMenu.value = false
  showSchedulePopover.value = false
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const close = () => {
  showActionMenu.value = false
  showSchedulePopover.value = false
  emit('update:modelValue', false)
}

const handleEscape = (event: KeyboardEvent) => {
  if (event.key !== 'Escape' || !props.modelValue || loading.value) return

  if (showSchedulePopover.value) {
    showSchedulePopover.value = false
    return
  }

  if (showActionMenu.value) {
    showActionMenu.value = false
    return
  }

  close()
}

onMounted(() => {
  if (!import.meta.client) return
  window.addEventListener('keydown', handleEscape)
  document.addEventListener('mousedown', handleDocumentClick)
})

onUnmounted(() => {
  if (!import.meta.client) return
  document.body.style.overflow = ''
  window.removeEventListener('keydown', handleEscape)
  document.removeEventListener('mousedown', handleDocumentClick)
})

const handleFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files) {
    files.value = Array.from(input.files)
  }
}

const openFilePicker = () => {
  fileInput.value?.click()
}

const addLinkAttachment = () => {
  const url = window.prompt('Paste a link')
  if (!url) return

  const trimmed = url.trim()
  if (!trimmed) return

  linkAttachments.value.push(trimmed)
}

const removeAttachment = (index: number, type: 'file' | 'link') => {
  if (type === 'file') {
    files.value.splice(index, 1)
    return
  }

  linkAttachments.value.splice(index - files.value.length, 1)
}

const toggleActionMenu = () => {
  showSchedulePopover.value = false
  showActionMenu.value = !showActionMenu.value
}

const handleDocumentClick = (event: MouseEvent) => {
  const target = event.target as Node | null

  if (actionMenuRef.value && target && !actionMenuRef.value.contains(target)) {
    showActionMenu.value = false
    showSchedulePopover.value = false
  }
}

const handleActionOption = async (mode: 'publish' | 'schedule' | 'draft' | 'discard') => {
  if (mode === 'discard') {
    resetForm()
    close()
    return
  }

  if (mode === 'schedule') {
    showSchedulePopover.value = true
    showActionMenu.value = false
    if (!publishAt.value) {
      const defaultPublishAt = new Date(Date.now() + 60 * 60 * 1000)
      publishAt.value = new Date(defaultPublishAt.getTime() - defaultPublishAt.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
    }
    return
  }

  await handleSubmit(mode === 'draft' ? 'draft' : 'published')
}

const handleSubmit = async (mode: 'published' | 'draft' | 'scheduled' = 'published') => {
  if (!currentUser.value) return
  if (!title.value.trim()) {
    error.value = `${titleLabel.value} is required`
    return
  }

  if (props.presetKind === 'topic' && title.value.trim().length > 100) {
    error.value = 'Topic must be 100 characters or fewer'
    return
  }

  if (showsDue.value && dueMode.value === 'custom' && !dueDate.value) {
    error.value = 'Please choose a due date'
    return
  }

  if (mode === 'scheduled') {
    if (!publishAt.value) {
      error.value = 'Please choose when to publish this classwork'
      return
    }

    const publishDate = new Date(publishAt.value)
    if (Number.isNaN(publishDate.getTime()) || publishDate.getTime() <= Date.now()) {
      error.value = 'Scheduled publish time must be in the future'
      return
    }
  }

  loading.value = true
  error.value = ''
  showActionMenu.value = false

  try {
    let attachmentURLs = [...linkAttachments.value]

    if (files.value.length > 0) {
      const uploaded = await uploadMultipleFiles(
        files.value,
        `classes/${props.classId}/assignments`
      )
      attachmentURLs = [...attachmentURLs, ...uploaded]
    }

    const assignment = await createAssignment(props.classId, {
      title: title.value.trim(),
      description: description.value.trim(),
      type: kindConfig.value.storedType,
      kind: props.presetKind,
      status: mode,
      publishAt: mode === 'scheduled' ? new Date(publishAt.value) : null,
      topicId: showsTopicPicker.value && selectedTopicId.value ? selectedTopicId.value : null,
      questionType: isQuestionComposer.value ? questionType.value : null,
      studentsCanReply: isQuestionComposer.value ? studentsCanReply.value : null,
      studentsCanEditAnswer: isQuestionComposer.value ? studentsCanEditAnswer.value : null,
      dueDate: showsDue.value && dueMode.value === 'custom' ? new Date(dueDate.value) : null,
      maxPoints: showsPoints.value ? points.value : null,
      attachmentURLs,
      createdBy: currentUser.value.uid,
    })

    emit('created', assignment)
    close()
  } catch (err) {
    error.value = getFirebaseErrorMessage(err, `Failed to create ${kindConfig.value.label.toLowerCase()}`)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="modelValue">
      <div
        v-if="isTopicComposer"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      >
        <div class="w-full max-w-xl rounded-[2rem] bg-[#edf3ff] p-8 shadow-2xl">
          <h2 class="text-[2rem] font-semibold text-gray-900">Add topic</h2>
          <p class="mt-4 text-[1.05rem] text-gray-600">
            Topics help organize classwork into modules or units.
          </p>

          <div v-if="error" class="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {{ error }}
          </div>

          <div class="mt-6">
            <div class="rounded-xl bg-[#dfe9f8] px-5 pb-3 pt-4">
              <label class="text-sm font-medium text-blue-700">Topic*</label>
              <input
                v-model="title"
                type="text"
                maxlength="100"
                class="mt-2 w-full border-0 border-b border-blue-500 bg-transparent px-0 pb-2 text-xl text-gray-900 outline-none focus:border-blue-600"
                placeholder=""
              />
            </div>
            <div class="mt-2 flex items-center justify-between px-4 text-sm text-gray-600">
              <span>*Required</span>
              <span>{{ title.trim().length }}/100</span>
            </div>
          </div>

          <div class="mt-8 flex justify-end gap-3">
            <button
              type="button"
              class="rounded-lg px-5 py-2.5 text-lg font-medium text-blue-700 transition hover:bg-blue-50"
              @click="close"
            >
              Cancel
            </button>
            <button
              type="button"
              class="rounded-lg px-5 py-2.5 text-lg font-medium text-gray-400 transition disabled:cursor-not-allowed"
              :disabled="actionDisabled"
              :class="!actionDisabled ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-200'"
              @click="handleSubmit"
            >
              {{ loading ? 'Adding...' : 'Add topic' }}
            </button>
          </div>
        </div>
      </div>

      <div
        v-else
        class="fixed inset-0 z-50 bg-white text-gray-900"
      >
        <div class="flex h-[72px] items-center justify-between border-b border-gray-200 px-6">
          <div class="flex items-center gap-5">
            <button
              type="button"
              class="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
              @click="close"
            >
              <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div class="flex items-center gap-4">
              <div class="flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" :d="composerIconPath" />
                </svg>
              </div>
              <h2 class="text-[1.6rem] font-normal">{{ headerTitle }}</h2>
            </div>
          </div>

          <div ref="actionMenuRef" class="relative flex items-center">
            <button
              type="button"
              class="rounded-l-full bg-blue-600 px-7 py-2.5 text-base font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
              :disabled="actionDisabled"
              @click="handleSubmit()"
            >
              {{ loading ? `${actionLabel}...` : actionLabel }}
            </button>
            <button
              type="button"
              class="rounded-r-full border-l border-blue-500 bg-blue-600 px-4 py-2.5 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
              :disabled="actionDisabled"
              title="Save options"
              @click.stop="toggleActionMenu"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div
              v-if="showActionMenu"
              class="absolute right-0 top-[calc(100%+0.75rem)] z-20 w-44 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-2xl"
            >
              <button
                type="button"
                class="block w-full px-5 py-3 text-left text-base text-gray-800 transition hover:bg-gray-50"
                @click="handleActionOption('publish')"
              >
                {{ actionLabel }}
              </button>
              <button
                type="button"
                class="block w-full px-5 py-3 text-left text-base text-gray-800 transition hover:bg-gray-50"
                @click="handleActionOption('schedule')"
              >
                Schedule
              </button>
              <button
                type="button"
                class="block w-full px-5 py-3 text-left text-base text-gray-800 transition hover:bg-gray-50"
                @click="handleActionOption('draft')"
              >
                Save draft
              </button>
              <div class="my-2 border-t border-gray-200" />
              <button
                type="button"
                class="block w-full px-5 py-3 text-left text-base text-gray-800 transition hover:bg-gray-50"
                @click="handleActionOption('discard')"
              >
                Discard draft
              </button>
            </div>

            <div
              v-if="showSchedulePopover"
              class="absolute right-0 top-[calc(100%+0.75rem)] z-20 w-80 rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl"
            >
              <p class="text-base font-medium text-gray-900">{{ scheduleActionLabel }}</p>
              <p class="mt-1 text-sm text-gray-500">Choose when this classwork should become visible to students.</p>
              <input
                v-model="publishAt"
                type="datetime-local"
                class="mt-4 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500"
              />
              <div class="mt-4 flex justify-end gap-3">
                <button
                  type="button"
                  class="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
                  @click="showSchedulePopover = false"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
                  :disabled="scheduleDisabled"
                  @click="handleSubmit('scheduled')"
                >
                  {{ loading ? `${actionLabel}...` : 'Schedule' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="grid h-[calc(100vh-72px)] grid-cols-1 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div class="overflow-y-auto bg-[#f8fbff] px-6 py-6">
            <div class="mx-auto max-w-4xl">
              <div v-if="error" class="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
                {{ error }}
              </div>

              <div class="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div class="grid gap-5" :class="isQuestionComposer ? 'xl:grid-cols-[minmax(0,1fr)_16rem]' : 'grid-cols-1'">
                  <div>
                    <div class="rounded-t-xl bg-[#dfe9f8] px-5 pb-3 pt-4">
                      <label
                        class="text-sm font-medium"
                        :class="isQuestionComposer ? 'text-red-600' : 'text-blue-700'"
                      >
                        {{ titleLabel }}*
                      </label>
                      <input
                        v-model="title"
                        type="text"
                        class="mt-2 w-full border-0 border-b bg-transparent px-0 pb-2 text-[1.3rem] leading-tight text-gray-900 outline-none"
                        :class="isQuestionComposer ? 'border-red-400 focus:border-red-500' : 'border-blue-500 focus:border-blue-600'"
                      />
                    </div>
                    <div class="mt-2 px-4 text-sm text-gray-600">
                      *Required
                    </div>
                  </div>

                  <div
                    v-if="isQuestionComposer"
                    class="rounded-xl bg-[#dfe3df] px-5 pb-3 pt-4"
                  >
                    <label class="text-sm font-medium text-gray-700">Question type</label>
                    <select
                      v-model="questionType"
                      class="mt-2 w-full border-0 bg-transparent px-0 pb-2 text-base text-gray-900 outline-none"
                    >
                      <option value="short-answer">Short answer</option>
                      <option value="multiple-choice">Multiple choice</option>
                    </select>
                  </div>
                </div>

                <div class="mt-5 rounded-xl bg-[#f1f4f8] px-5 pt-4">
                  <label class="text-sm font-medium text-gray-500">{{ descriptionLabel }} (optional)</label>
                  <textarea
                    v-model="description"
                    rows="8"
                    class="mt-2 min-h-[11rem] w-full resize-none border-0 bg-transparent p-0 text-base text-gray-900 outline-none"
                    :placeholder="descriptionPlaceholder"
                  />
                  <div class="flex items-center gap-5 border-t border-gray-300 py-4 text-gray-600">
                    <button type="button" class="text-[1.85rem] font-semibold leading-none">B</button>
                    <button type="button" class="text-[1.85rem] italic leading-none">I</button>
                    <button type="button" class="text-[1.85rem] underline leading-none">U</button>
                    <button type="button" class="text-[1.85rem] leading-none">≣</button>
                    <button type="button" class="text-[1.85rem] leading-none">≋</button>
                  </div>
                </div>
              </div>

              <div
                v-if="supportsAttachments"
                class="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <h3 class="text-[1.35rem] font-normal">Attach</h3>

                <input
                  ref="fileInput"
                  type="file"
                  multiple
                  class="hidden"
                  @change="handleFileChange"
                />

                <div class="mt-8 flex flex-wrap items-start gap-8">
                  <button type="button" class="flex w-16 flex-col items-center gap-2 text-gray-400" disabled>
                    <div class="flex h-14 w-14 items-center justify-center rounded-full border border-gray-200 bg-white">
                      <svg class="h-8 w-8" viewBox="0 0 48 48" fill="none">
                        <path d="M10 34 24 10l14 24H10Z" fill="#34A853" />
                        <path d="M24 10h14L24 34H10L24 10Z" fill="#4285F4" fill-opacity=".9" />
                        <path d="M24 34 38 34 24 10v24Z" fill="#FBBC05" fill-opacity=".9" />
                      </svg>
                    </div>
                    <span class="text-sm">Drive</span>
                  </button>

                  <button type="button" class="flex w-16 flex-col items-center gap-2 text-gray-400" disabled>
                    <div class="flex h-14 w-14 items-center justify-center rounded-full border border-gray-200 bg-white">
                      <svg class="h-8 w-8" viewBox="0 0 48 48" fill="none">
                        <rect x="6" y="12" width="36" height="24" rx="8" fill="#FF0000" />
                        <path d="M21 20v8l8-4-8-4Z" fill="#fff" />
                      </svg>
                    </div>
                    <span class="text-sm">YouTube</span>
                  </button>

                  <button type="button" class="flex w-16 flex-col items-center gap-2 text-gray-400" disabled>
                    <div class="flex h-14 w-14 items-center justify-center rounded-full border border-gray-200 bg-white">
                      <svg class="h-8 w-8" viewBox="0 0 48 48" fill="none">
                        <path d="M22 8h4v32h-4z" fill="#4285F4" />
                        <path d="M8 22h32v4H8z" fill="#FBBC05" />
                        <path d="M22 8h4v18h-4z" fill="#EA4335" />
                        <path d="M22 22h18v4H22z" fill="#34A853" />
                      </svg>
                    </div>
                    <span class="text-sm">Create</span>
                  </button>

                  <button type="button" class="flex w-16 flex-col items-center gap-2 text-gray-700 transition hover:text-blue-700" @click="openFilePicker">
                    <div class="flex h-14 w-14 items-center justify-center rounded-full border border-gray-200 bg-white">
                      <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 16V4m0 0-4 4m4-4 4 4M4 16.5v1.25A2.25 2.25 0 0 0 6.25 20h11.5A2.25 2.25 0 0 0 20 17.75V16.5" />
                      </svg>
                    </div>
                    <span class="text-sm">Upload</span>
                  </button>

                  <button type="button" class="flex w-16 flex-col items-center gap-2 text-gray-700 transition hover:text-blue-700" @click="addLinkAttachment">
                    <div class="flex h-14 w-14 items-center justify-center rounded-full border border-gray-200 bg-white">
                      <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 6.364 6.364l-3.182 3.182a4.5 4.5 0 0 1-6.364-6.364m.001 0L8.69 15.189a4.5 4.5 0 1 1-6.364-6.364l3.182-3.182a4.5 4.5 0 0 1 6.364 6.364" />
                      </svg>
                    </div>
                    <span class="text-sm">Link</span>
                  </button>
                </div>

                <div v-if="attachmentItems.length > 0" class="mt-8 space-y-3">
                  <div
                    v-for="(item, index) in attachmentItems"
                    :key="item.key"
                    class="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3"
                  >
                    <div class="min-w-0">
                      <p class="truncate text-sm font-medium text-gray-900">{{ item.label }}</p>
                      <p class="text-xs text-gray-500">{{ item.sublabel }}</p>
                    </div>
                    <button
                      type="button"
                      class="rounded-lg px-3 py-1.5 text-sm text-red-600 transition hover:bg-red-50"
                      @click="removeAttachment(index, item.type)"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <aside class="overflow-y-auto border-l border-gray-200 bg-white px-6 py-6">
            <div class="mx-auto max-w-sm space-y-7">
              <div>
                <p class="mb-3 text-[1.1rem] font-medium text-gray-900">For</p>
                <div class="rounded-xl bg-[#eef0ee] px-5 py-4 text-[1rem] text-gray-600">
                  {{ className || 'This class' }}
                </div>
              </div>

              <div>
                <p class="mb-3 text-[1.1rem] font-medium text-gray-900">Assign to</p>
                <button type="button" class="flex w-full items-center justify-center gap-3 rounded-full border border-gray-400 px-6 py-3 text-[1rem] text-blue-700">
                  <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-1.997M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0z" />
                  </svg>
                  All students
                </button>
              </div>

              <div v-if="showsPoints">
                <p class="mb-3 text-[1.1rem] font-medium text-gray-900">Points</p>
                <div class="rounded-xl bg-[#eef0ee] px-5 py-4">
                  <input
                    v-model.number="points"
                    type="number"
                    min="0"
                    class="w-full bg-transparent text-[1rem] text-gray-900 outline-none"
                  />
                </div>
              </div>

              <div v-if="showsDue">
                <p class="mb-3 text-[1.1rem] font-medium text-gray-900">Due</p>
                <div class="rounded-xl bg-[#eef0ee] px-5 py-4">
                  <select
                    v-model="dueMode"
                    class="w-full bg-transparent text-[1rem] text-gray-900 outline-none"
                  >
                    <option value="none">No due date</option>
                    <option value="custom">Custom date</option>
                  </select>
                </div>
                <input
                  v-if="dueMode === 'custom'"
                  v-model="dueDate"
                  type="datetime-local"
                  class="mt-3 w-full rounded-xl border border-gray-300 px-4 py-3 text-lg outline-none focus:border-blue-500"
                />
              </div>

              <div v-if="showsTopicPicker">
                <p class="mb-3 text-[1.1rem] font-medium text-gray-900">Topic</p>
                <div class="rounded-xl bg-[#eef0ee] px-5 py-4">
                  <select
                    v-model="selectedTopicId"
                    class="w-full bg-transparent text-[1rem] text-gray-900 outline-none"
                  >
                    <option value="">No topic</option>
                    <option
                      v-for="topic in existingTopics"
                      :key="topic.id"
                      :value="topic.id"
                    >
                      {{ topic.title }}
                    </option>
                  </select>
                </div>
              </div>

              <div v-if="showsRubric">
                <div class="mb-3 flex items-center justify-between">
                  <p class="text-[1.1rem] font-medium text-gray-900">Rubric</p>
                  <button
                    type="button"
                    class="rounded-full p-1 text-gray-400"
                    aria-label="Rubric information"
                    disabled
                  >
                    <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.041.852l-.708 2.834m.626-7.416a.938.938 0 11-1.876 0 .938.938 0 011.876 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                </div>
                <button
                  type="button"
                  class="inline-flex items-center gap-3 rounded-full border border-gray-400 px-5 py-2.5 text-[0.95rem] text-blue-700 transition hover:border-blue-400 hover:bg-blue-50"
                  disabled
                >
                  <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  Rubric
                </button>
              </div>

              <div v-if="isQuestionComposer" class="space-y-5 pt-3">
                <label class="flex items-start gap-4">
                  <input
                    v-model="studentsCanReply"
                    type="checkbox"
                    class="mt-1 h-6 w-6 rounded border-gray-300 text-blue-600"
                  />
                  <span class="text-[0.95rem] text-gray-900">Students can reply to each other</span>
                </label>
                <label class="flex items-start gap-4">
                  <input
                    v-model="studentsCanEditAnswer"
                    type="checkbox"
                    class="mt-1 h-6 w-6 rounded border-gray-300 text-blue-600"
                  />
                  <span class="text-[0.95rem] text-gray-900">Students can edit answer</span>
                </label>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  </Teleport>
</template>
