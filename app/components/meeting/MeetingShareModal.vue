<script setup lang="ts">
import QRCode from 'qrcode'

const props = defineProps<{
  modelValue: boolean
  classId: string
  className?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const qrDataUrl = ref('')
const copied = ref(false)
let copyTimeout: ReturnType<typeof setTimeout> | null = null

const meetingLink = computed(() => {
  if (typeof window === 'undefined') return ''
  return `${window.location.origin}/student/classes/${props.classId}/meeting`
})

watch(() => props.modelValue, async (open) => {
  if (open && meetingLink.value) {
    try {
      qrDataUrl.value = await QRCode.toDataURL(meetingLink.value, {
        width: 280,
        margin: 2,
        color: { dark: '#1e293b', light: '#ffffff' },
      })
    } catch {
      qrDataUrl.value = ''
    }
  }
}, { immediate: true })

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(meetingLink.value)
    copied.value = true
    if (copyTimeout) clearTimeout(copyTimeout)
    copyTimeout = setTimeout(() => { copied.value = false }, 2000)
  } catch {
    // fallback
    const el = document.createElement('textarea')
    el.value = meetingLink.value
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
    copied.value = true
    if (copyTimeout) clearTimeout(copyTimeout)
    copyTimeout = setTimeout(() => { copied.value = false }, 2000)
  }
}

const close = () => emit('update:modelValue', false)

onUnmounted(() => {
  if (copyTimeout) clearTimeout(copyTimeout)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <!-- Overlay -->
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="close" />

        <!-- Modal -->
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 pt-6 pb-2">
            <div>
              <h2 class="text-lg font-bold text-gray-900">Share Meeting</h2>
              <p v-if="className" class="text-sm text-gray-500">{{ className }}</p>
            </div>
            <button
              @click="close"
              class="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- QR Code -->
          <div class="flex flex-col items-center px-6 py-5">
            <div class="bg-white p-3 rounded-xl border-2 border-gray-100 shadow-sm">
              <img v-if="qrDataUrl" :src="qrDataUrl" alt="Meeting QR Code" class="w-[240px] h-[240px]" />
              <div v-else class="w-[240px] h-[240px] bg-gray-100 rounded-lg flex items-center justify-center">
                <UiAppLoadingSpinner />
              </div>
            </div>
            <p class="text-xs text-gray-400 mt-3">Students can scan this QR code to join the meeting</p>
          </div>

          <!-- Meeting link -->
          <div class="px-6 pb-6">
            <label class="block text-xs font-medium text-gray-500 mb-1.5">Meeting link</label>
            <div class="flex items-center gap-2">
              <div class="flex-1 min-w-0 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate select-all">
                {{ meetingLink }}
              </div>
              <button
                @click="copyLink"
                class="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all"
                :class="copied
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-blue-600 text-white hover:bg-blue-700'"
              >
                <!-- Copy icon -->
                <svg v-if="!copied" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <!-- Check icon -->
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                {{ copied ? 'Copied!' : 'Copy' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-active .relative,
.modal-leave-active .relative {
  transition: transform 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .relative {
  transform: scale(0.95);
}
</style>
