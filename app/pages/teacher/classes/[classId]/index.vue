<script setup lang="ts">
import type { Class } from '~/types'

definePageMeta({ layout: 'teacher', middleware: ['auth', 'teacher-only'] })

const route = useRoute()
const classId = route.params.classId as string
const { getClass } = useClasses()

const classData = ref<Class | null>(null)
const loading = ref(true)
const showCustomizeModal = ref(false)

onMounted(async () => {
  classData.value = await getClass(classId)
  loading.value = false
})

const classSubtitle = computed(() =>
  classData.value ? [classData.value.subject, classData.value.section].filter(Boolean).join(' · ') : ''
)

const handleAppearanceSaved = (
  appearance: Pick<Class, 'coverColor' | 'coverThemeId' | 'coverImageURL' | 'coverImagePath'>
) => {
  if (!classData.value) return

  classData.value = {
    ...classData.value,
    ...appearance,
  }
}
</script>

<template>
  <div v-if="loading" class="flex justify-center py-12">
    <UiAppLoadingSpinner />
  </div>
  <div v-else-if="classData">
    <!-- Class header -->
    <ClassCoverPreview
      :title="classData.name"
      :subtitle="classSubtitle"
      :meta="classData.description"
      :cover-theme-id="classData.coverThemeId"
      :cover-image-url="classData.coverImageURL"
      :cover-color="classData.coverColor"
      class="mb-6"
    >
      <template #actions>
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm ring-1 ring-black/5 backdrop-blur transition hover:bg-white"
          @click="showCustomizeModal = true"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 3.487a2.25 2.25 0 113.182 3.182L7.5 19.213 3 20.25l1.037-4.5L16.862 3.487z" />
          </svg>
          Customize
        </button>
      </template>
    </ClassCoverPreview>

    <!-- Class code & nav -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      <div class="lg:col-span-2">
        <div class="flex items-center gap-3 flex-wrap">
          <NuxtLink :to="`/teacher/classes/${classId}/classwork`">
            <UiAppButton variant="secondary">Classwork</UiAppButton>
          </NuxtLink>
          <NuxtLink :to="`/teacher/classes/${classId}/roster`">
            <UiAppButton variant="secondary">Roster ({{ classData.studentIds?.length || 0 }})</UiAppButton>
          </NuxtLink>
          <NuxtLink :to="`/teacher/classes/${classId}/chat`">
            <UiAppButton variant="secondary">Chat</UiAppButton>
          </NuxtLink>
          <NuxtLink :to="`/teacher/classes/${classId}/meeting`">
            <UiAppButton variant="secondary">Meeting</UiAppButton>
          </NuxtLink>
        </div>
      </div>
      <div>
        <ClassCodeDisplay :code="classData.classCode" />
      </div>
    </div>

    <ClassCustomizeAppearanceModal
      v-model="showCustomizeModal"
      :class-data="classData"
      @saved="handleAppearanceSaved"
    />
  </div>
</template>
