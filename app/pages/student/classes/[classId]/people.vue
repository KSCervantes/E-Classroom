<script setup lang="ts">
import type { Class, User } from '~/types'
import { canJoinScheduledMeeting } from '~/utils/meetingSchedule'

definePageMeta({ layout: 'student', middleware: ['auth', 'student-only'] })

const route = useRoute()
const classId = route.params.classId as string
const { getClass } = useClasses()
const { getUserProfile } = useUser()
const { meetingActive, subscribeMeetingStatus, cleanup: meetingCleanup } = useMeeting()
const { meetings: scheduledMeetings, subscribeToMeetings, cleanup: scheduleCleanup } = useScheduledMeetings()

const classData = ref<Class | null>(null)
const teacher = ref<User | null>(null)
const loading = ref(true)

onMounted(async () => {
  subscribeMeetingStatus(classId)
  subscribeToMeetings(classId)

  const loadedClass = await getClass(classId)
  classData.value = loadedClass

  if (loadedClass?.teacherId) {
    teacher.value = await getUserProfile(loadedClass.teacherId)
  }

  loading.value = false
})

onUnmounted(() => {
  meetingCleanup()
  scheduleCleanup()
})

const joinableScheduledMeeting = computed(() => (
  scheduledMeetings.value.find((meeting) => canJoinScheduledMeeting(meeting)) || null
))

const classSubtitle = computed(() =>
  classData.value ? [classData.value.subject, classData.value.section].filter(Boolean).join(' · ') : ''
)
</script>

<template>
  <div v-if="loading" class="flex justify-center py-12">
    <UiAppLoadingSpinner />
  </div>
  <div v-else-if="classData">
    <ClassStudentTopNav
      :class-id="classId"
      active-tab="people"
      :meeting-active="meetingActive"
      :joinable-meeting="Boolean(joinableScheduledMeeting)"
    />

    <ClassCoverPreview
      :title="classData.name"
      :subtitle="classSubtitle"
      :meta="classData.teacherName"
      :cover-theme-id="classData.coverThemeId"
      :cover-image-url="classData.coverImageURL"
      :cover-color="classData.coverColor"
      class="mb-6"
    />

    <div class="max-w-3xl space-y-8">
      <section>
        <div class="flex items-center justify-between pb-3 border-b-2 border-blue-600">
          <h2 class="text-2xl font-medium text-blue-600">Teachers</h2>
        </div>
        <div class="py-4">
          <div class="flex items-center gap-4">
            <UiAppAvatar :name="teacher?.displayName || classData.teacherName" size="lg" />
            <div>
              <p class="text-sm font-medium text-gray-900">{{ teacher?.displayName || classData.teacherName }}</p>
              <p v-if="teacher?.email" class="text-xs text-gray-500">{{ teacher.email }}</p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div class="flex items-center justify-between pb-3 border-b-2 border-blue-600">
          <div class="flex items-center gap-3">
            <h2 class="text-2xl font-medium text-blue-600">Students</h2>
            <span v-if="classData.studentIds?.length" class="text-sm text-gray-500">
              ({{ classData.studentIds.length }} student{{ classData.studentIds.length === 1 ? '' : 's' }})
            </span>
          </div>
        </div>

        <ClassRoster
          v-if="classData.studentIds?.length"
          :student-ids="classData.studentIds"
          :class-id="classId"
        />

        <div v-else class="py-10 text-sm text-gray-500">
          No students have joined this class yet.
        </div>
      </section>
    </div>
  </div>
</template>
