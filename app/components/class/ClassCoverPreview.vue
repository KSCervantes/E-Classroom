<script setup lang="ts">
import { getClassCoverStyle } from '~/utils/classCover'

const props = withDefaults(defineProps<{
  title: string
  subtitle?: string
  meta?: string
  coverThemeId?: string | null
  coverImageUrl?: string | null
  coverColor?: string | null
  variant?: 'card' | 'hero' | 'modal'
}>(), {
  subtitle: '',
  meta: '',
  coverThemeId: null,
  coverImageUrl: null,
  coverColor: null,
  variant: 'hero',
})

const coverStyle = computed(() =>
  getClassCoverStyle({
    coverThemeId: props.coverThemeId,
    coverImageURL: props.coverImageUrl,
    coverColor: props.coverColor,
  })
)

const containerClass = computed(() => {
  switch (props.variant) {
    case 'card':
      return 'h-28 rounded-t-xl p-4'
    case 'modal':
      return 'h-40 rounded-2xl p-5'
    default:
      return 'min-h-[13rem] rounded-xl p-6 md:p-8'
  }
})

const titleClass = computed(() => {
  switch (props.variant) {
    case 'card':
      return 'text-lg font-bold leading-tight'
    case 'modal':
      return 'text-2xl font-semibold leading-tight'
    default:
      return 'text-2xl md:text-3xl font-bold leading-tight'
  }
})

const subtitleClass = computed(() => {
  switch (props.variant) {
    case 'card':
      return 'mt-1 text-sm text-white/85'
    case 'modal':
      return 'mt-2 text-sm text-white/85'
    default:
      return 'mt-2 text-base text-white/85'
  }
})

const metaClass = computed(() => {
  switch (props.variant) {
    case 'card':
      return 'mt-1 text-xs text-white/70'
    case 'modal':
      return 'mt-2 text-sm text-white/70'
    default:
      return 'mt-2 text-sm text-white/70'
  }
})
</script>

<template>
  <div
    class="relative overflow-hidden"
    :class="containerClass"
    :style="coverStyle"
  >
    <div class="absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-black/25" />
    <div class="relative z-10 flex h-full flex-col justify-between text-white">
      <div class="flex items-start justify-end">
        <slot name="actions" />
      </div>
      <div class="max-w-[78%]">
        <h3 :class="titleClass">{{ title }}</h3>
        <p v-if="subtitle" :class="subtitleClass">{{ subtitle }}</p>
        <p v-if="meta" :class="metaClass">{{ meta }}</p>
      </div>
    </div>
  </div>
</template>
