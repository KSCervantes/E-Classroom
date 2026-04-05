<script setup lang="ts">
import type { Class } from '~/types'
import { CLASS_COVER_THEMES, getClassCoverSwatchStyle, getClassCoverTheme } from '~/utils/classCover'

const props = defineProps<{
  modelValue: boolean
  classData: Class | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  saved: [value: Pick<Class, 'coverColor' | 'coverThemeId' | 'coverImageURL' | 'coverImagePath'>]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const cropCanvas = ref<HTMLCanvasElement | null>(null)
const selectedThemeId = ref(CLASS_COVER_THEMES[0].id)
const selectedFile = ref<File | null>(null)
const previewImageUrl = ref<string | null>(null)
const previewImageElement = ref<HTMLImageElement | null>(null)
const removeCurrentImage = ref(false)
const error = ref('')
const saving = ref(false)
const cropZoom = ref(1)
const cropPositionX = ref(0)
const cropPositionY = ref(0)
const draggingCrop = ref(false)
const cropDragState = ref<{
  clientX: number
  clientY: number
  positionX: number
  positionY: number
} | null>(null)

const CROP_OUTPUT_WIDTH = 1600
const CROP_OUTPUT_HEIGHT = 400

const { uploadFile, deleteFileByPath, progress, uploading } = useStorage()
const { updateClassAppearance } = useClasses()

const closeModal = () => {
  emit('update:modelValue', false)
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

const getCropBounds = () => {
  if (!previewImageElement.value) {
    return {
      drawWidth: 0,
      drawHeight: 0,
      maxOffsetX: 0,
      maxOffsetY: 0,
    }
  }

  const image = previewImageElement.value
  const baseScale = Math.max(
    CROP_OUTPUT_WIDTH / image.naturalWidth,
    CROP_OUTPUT_HEIGHT / image.naturalHeight
  )

  const drawWidth = image.naturalWidth * baseScale * cropZoom.value
  const drawHeight = image.naturalHeight * baseScale * cropZoom.value

  return {
    drawWidth,
    drawHeight,
    maxOffsetX: Math.max(0, (drawWidth - CROP_OUTPUT_WIDTH) / 2),
    maxOffsetY: Math.max(0, (drawHeight - CROP_OUTPUT_HEIGHT) / 2),
  }
}

const normalizeCropPosition = () => {
  const bounds = getCropBounds()

  if (bounds.maxOffsetX === 0) {
    cropPositionX.value = 0
  } else {
    cropPositionX.value = clamp(cropPositionX.value, -100, 100)
  }

  if (bounds.maxOffsetY === 0) {
    cropPositionY.value = 0
  } else {
    cropPositionY.value = clamp(cropPositionY.value, -100, 100)
  }
}

const drawCropToCanvas = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const theme = getClassCoverTheme(selectedThemeId.value, props.classData?.coverColor)

  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = theme.backgroundColor
  ctx.fillRect(0, 0, width, height)

  if (!previewImageElement.value) {
    return
  }

  const image = previewImageElement.value
  const baseScale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
  const drawWidth = image.naturalWidth * baseScale * cropZoom.value
  const drawHeight = image.naturalHeight * baseScale * cropZoom.value
  const maxOffsetX = Math.max(0, (drawWidth - width) / 2)
  const maxOffsetY = Math.max(0, (drawHeight - height) / 2)
  const offsetX = maxOffsetX * (cropPositionX.value / 100)
  const offsetY = maxOffsetY * (cropPositionY.value / 100)
  const left = (width - drawWidth) / 2 + offsetX
  const top = (height - drawHeight) / 2 + offsetY

  ctx.drawImage(image, left, top, drawWidth, drawHeight)
}

const renderCropPreview = () => {
  if (!cropCanvas.value) return

  const context = cropCanvas.value.getContext('2d')
  if (!context) return

  drawCropToCanvas(context, CROP_OUTPUT_WIDTH, CROP_OUTPUT_HEIGHT)
}

const loadPreviewImageElement = async (url: string) =>
  await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Failed to load the selected image.'))
    image.src = url
  })

const resetCropControls = () => {
  cropZoom.value = 1
  cropPositionX.value = 0
  cropPositionY.value = 0
  previewImageElement.value = null
}

const cleanupPreview = () => {
  if (previewImageUrl.value?.startsWith('blob:')) {
    URL.revokeObjectURL(previewImageUrl.value)
  }
  previewImageUrl.value = null
}

const syncState = () => {
  if (!props.classData) return
  selectedThemeId.value = getClassCoverTheme(props.classData.coverThemeId, props.classData.coverColor).id
  selectedFile.value = null
  removeCurrentImage.value = false
  error.value = ''
  resetCropControls()
  cleanupPreview()
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      syncState()
    } else {
      cleanupPreview()
    }
  }
)

watch(
  () => props.classData?.id,
  () => {
    if (props.modelValue) {
      syncState()
    }
  }
)

onBeforeUnmount(() => {
  cleanupPreview()
})

watch(
  [previewImageElement, cropZoom, cropPositionX, cropPositionY, selectedThemeId],
  async () => {
    normalizeCropPosition()
    await nextTick()
    renderCropPreview()
  }
)

const previewCoverImageUrl = computed(() => {
  if (removeCurrentImage.value) {
    return null
  }

  return previewImageUrl.value || props.classData?.coverImageURL || null
})

const previewSubtitle = computed(() =>
  props.classData
    ? [props.classData.subject, props.classData.section].filter(Boolean).join(' · ')
    : ''
)

const choosePhoto = () => {
  fileInput.value?.click()
}

const clearPhoto = () => {
  selectedFile.value = null
  resetCropControls()
  cleanupPreview()
  removeCurrentImage.value = Boolean(props.classData?.coverImageURL)
}

const handleFileChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return

  if (!file.type.startsWith('image/')) {
    error.value = 'Select an image file.'
    input.value = ''
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    error.value = 'Image must be 5 MB or smaller.'
    input.value = ''
    return
  }

  error.value = ''
  try {
    selectedFile.value = file
    removeCurrentImage.value = false
    cleanupPreview()
    previewImageUrl.value = URL.createObjectURL(file)
    resetCropControls()
    previewImageElement.value = await loadPreviewImageElement(previewImageUrl.value)
  } catch (e: any) {
    cleanupPreview()
    selectedFile.value = null
    previewImageElement.value = null
    error.value = e?.message || 'Failed to load the selected image.'
  } finally {
    input.value = ''
  }
}

const cropBounds = computed(() => getCropBounds())

const handleCropPointerDown = (event: PointerEvent) => {
  if (!previewImageElement.value || !cropCanvas.value) return

  draggingCrop.value = true
  cropCanvas.value.setPointerCapture(event.pointerId)
  cropDragState.value = {
    clientX: event.clientX,
    clientY: event.clientY,
    positionX: cropPositionX.value,
    positionY: cropPositionY.value,
  }
}

const handleCropPointerMove = (event: PointerEvent) => {
  if (!draggingCrop.value || !cropCanvas.value) return

  const start = cropDragState.value
  if (!start) return

  const rect = cropCanvas.value.getBoundingClientRect()
  const bounds = cropBounds.value
  const deltaX = (event.clientX - start.clientX) * (CROP_OUTPUT_WIDTH / rect.width)
  const deltaY = (event.clientY - start.clientY) * (CROP_OUTPUT_HEIGHT / rect.height)

  if (bounds.maxOffsetX > 0) {
    const nextOffsetX = (start.positionX / 100) * bounds.maxOffsetX + deltaX
    cropPositionX.value = clamp((nextOffsetX / bounds.maxOffsetX) * 100, -100, 100)
  } else {
    cropPositionX.value = 0
  }

  if (bounds.maxOffsetY > 0) {
    const nextOffsetY = (start.positionY / 100) * bounds.maxOffsetY + deltaY
    cropPositionY.value = clamp((nextOffsetY / bounds.maxOffsetY) * 100, -100, 100)
  } else {
    cropPositionY.value = 0
  }
}

const stopCropDrag = (event?: PointerEvent) => {
  draggingCrop.value = false
  cropDragState.value = null

  if (event && cropCanvas.value?.hasPointerCapture(event.pointerId)) {
    cropCanvas.value.releasePointerCapture(event.pointerId)
  }
}

const createCroppedUploadFile = async () => {
  if (!selectedFile.value || !previewImageElement.value) {
    return selectedFile.value
  }

  const canvas = document.createElement('canvas')
  canvas.width = CROP_OUTPUT_WIDTH
  canvas.height = CROP_OUTPUT_HEIGHT

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Failed to process the selected image.')
  }

  drawCropToCanvas(context, CROP_OUTPUT_WIDTH, CROP_OUTPUT_HEIGHT)

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.92)
  )

  if (!blob) {
    throw new Error('Failed to process the selected image.')
  }

  const baseName = selectedFile.value.name.replace(/\.[^.]+$/, '') || 'cover'
  return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' })
}

const saveAppearance = async () => {
  if (!props.classData) return

  saving.value = true
  error.value = ''

  try {
    let coverImageURL = removeCurrentImage.value ? null : props.classData.coverImageURL ?? null
    let coverImagePath = removeCurrentImage.value ? null : props.classData.coverImagePath ?? null
    let oldCoverPathToDelete = removeCurrentImage.value ? props.classData.coverImagePath ?? null : null

    if (selectedFile.value) {
      const croppedFile = await createCroppedUploadFile()
      const filePath = `classes/${props.classData.id}/cover/${Date.now()}-${selectedFile.value.name}`
      coverImageURL = await uploadFile(croppedFile!, filePath)
      coverImagePath = filePath
      if (props.classData.coverImagePath && props.classData.coverImagePath !== filePath) {
        oldCoverPathToDelete = props.classData.coverImagePath
      }
    }

    const selectedTheme = getClassCoverTheme(selectedThemeId.value, props.classData.coverColor)
    const appearance = {
      coverColor: selectedTheme.fallbackClass,
      coverThemeId: selectedTheme.id,
      coverImageURL,
      coverImagePath,
    }

    await updateClassAppearance(props.classData.id, appearance)

    if (oldCoverPathToDelete && oldCoverPathToDelete !== coverImagePath) {
      await deleteFileByPath(oldCoverPathToDelete).catch(() => {})
    }

    emit('saved', appearance)
    closeModal()
  } catch (e: any) {
    error.value = e?.message || 'Failed to save appearance.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UiAppModal
    :model-value="modelValue"
    title="Customize appearance"
    size="xl"
    @update:modelValue="emit('update:modelValue', $event)"
  >
    <div v-if="classData" class="space-y-6">
      <ClassCoverPreview
        v-if="!selectedFile || !previewImageElement"
        :title="classData.name"
        :subtitle="previewSubtitle"
        :meta="classData.description"
        :cover-theme-id="selectedThemeId"
        :cover-image-url="previewCoverImageUrl"
        :cover-color="classData.coverColor"
        variant="modal"
      />

      <div v-if="selectedFile && previewImageElement" class="space-y-4">
        <div>
          <p class="text-sm font-medium text-gray-900">Crop and position</p>
          <p class="text-xs text-gray-500">Drag the photo to reposition it and use zoom to fit the banner.</p>
        </div>

        <div class="overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
          <canvas
            ref="cropCanvas"
            :width="CROP_OUTPUT_WIDTH"
            :height="CROP_OUTPUT_HEIGHT"
            class="block w-full aspect-[4/1] touch-none"
            :class="draggingCrop ? 'cursor-grabbing' : 'cursor-grab'"
            @pointerdown="handleCropPointerDown"
            @pointermove="handleCropPointerMove"
            @pointerup="stopCropDrag"
            @pointerleave="stopCropDrag"
            @pointercancel="stopCropDrag"
          />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label class="block">
            <span class="text-xs font-medium text-gray-700">Zoom</span>
            <input
              v-model.number="cropZoom"
              type="range"
              min="1"
              max="3"
              step="0.01"
              class="mt-2 w-full"
            />
          </label>

          <label class="block">
            <span class="text-xs font-medium text-gray-700">Horizontal</span>
            <input
              v-model.number="cropPositionX"
              type="range"
              min="-100"
              max="100"
              step="1"
              class="mt-2 w-full"
              :disabled="cropBounds.maxOffsetX === 0"
            />
          </label>

          <label class="block">
            <span class="text-xs font-medium text-gray-700">Vertical</span>
            <input
              v-model.number="cropPositionY"
              type="range"
              min="-100"
              max="100"
              step="1"
              class="mt-2 w-full"
              :disabled="cropBounds.maxOffsetY === 0"
            />
          </label>
        </div>
      </div>

      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        class="hidden"
        @change="handleFileChange"
      />

      <div class="space-y-3">
        <div class="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <p class="text-sm font-medium text-gray-900">Header image</p>
            <p class="text-xs text-gray-500">Upload a photo to use as your class banner.</p>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <UiAppButton variant="secondary" @click="choosePhoto">
              Upload photo
            </UiAppButton>
            <UiAppButton
              v-if="previewCoverImageUrl"
              variant="ghost"
              @click="clearPhoto"
            >
              Use theme only
            </UiAppButton>
          </div>
        </div>

        <div v-if="uploading" class="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <div class="bg-blue-600 h-full transition-all" :style="{ width: `${progress}%` }" />
        </div>
      </div>

      <div class="space-y-3">
        <div>
          <p class="text-sm font-medium text-gray-900">Theme color</p>
          <p class="text-xs text-gray-500">Pick a base theme for the banner and fallback color.</p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            v-for="theme in CLASS_COVER_THEMES"
            :key="theme.id"
            type="button"
            class="rounded-2xl border p-3 text-left transition-all"
            :class="selectedThemeId === theme.id ? 'border-blue-500 bg-blue-50 shadow-sm' : 'border-gray-200 hover:border-gray-300'"
            @click="selectedThemeId = theme.id"
          >
            <div class="flex items-center gap-3">
              <span
                class="w-11 h-11 rounded-full border border-white/80 shadow-inner shadow-white/25"
                :style="getClassCoverSwatchStyle(theme)"
              />
              <div>
                <p class="text-sm font-medium text-gray-900">{{ theme.name }}</p>
                <p class="text-xs text-gray-500">{{ selectedThemeId === theme.id ? 'Selected' : 'Theme' }}</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      <div v-if="error" class="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
        {{ error }}
      </div>

      <div class="flex justify-end gap-3">
        <UiAppButton variant="ghost" @click="closeModal">Cancel</UiAppButton>
        <UiAppButton :loading="saving" @click="saveAppearance">Save changes</UiAppButton>
      </div>
    </div>
  </UiAppModal>
</template>
