<script setup lang="ts">
const props = defineProps<{
  roomName: string
  userName: string
}>()

const jitsiContainer = ref<HTMLDivElement>()
let api: any = null

const loadJitsiScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if ((window as any).JitsiMeetExternalAPI) {
      resolve()
      return
    }
    const script = document.createElement('script')
    script.src = 'https://meet.jit.si/external_api.js'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Jitsi'))
    document.head.appendChild(script)
  })
}

onMounted(async () => {
  try {
    await loadJitsiScript()

    if (!jitsiContainer.value) return

    api = new (window as any).JitsiMeetExternalAPI('meet.jit.si', {
      roomName: props.roomName,
      parentNode: jitsiContainer.value,
      userInfo: {
        displayName: props.userName,
      },
      configOverwrite: {
        startWithAudioMuted: true,
        startWithVideoMuted: true,
        prejoinPageEnabled: false,
      },
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [
          'microphone', 'camera', 'desktop', 'chat',
          'raisehand', 'participants-pane', 'hangup',
          'tileview', 'fullscreen',
        ],
        SHOW_JITSI_WATERMARK: false,
      },
      width: '100%',
      height: '100%',
    })
  } catch (err) {
    console.error('Failed to initialize Jitsi:', err)
  }
})

onUnmounted(() => {
  if (api) {
    api.dispose()
    api = null
  }
})
</script>

<template>
  <div ref="jitsiContainer" class="w-full h-full rounded-xl overflow-hidden bg-gray-900" />
</template>
