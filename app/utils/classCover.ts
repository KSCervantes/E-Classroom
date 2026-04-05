import type { CSSProperties } from 'vue'

export interface ClassCoverTheme {
  id: string
  name: string
  fallbackClass: string
  backgroundColor: string
  backgroundImage: string
}

export const CLASS_COVER_THEMES: ClassCoverTheme[] = [
  {
    id: 'sunset-studio',
    name: 'Sunset',
    fallbackClass: 'bg-orange-500',
    backgroundColor: '#ff8a65',
    backgroundImage: [
      'radial-gradient(circle at 92% 18%, rgba(255, 205, 86, 0.96) 0 7%, rgba(255, 205, 86, 0.25) 8% 12%, transparent 13%)',
      'radial-gradient(circle at 78% 28%, rgba(255, 255, 255, 0.34) 0 5%, transparent 6%)',
      'radial-gradient(circle at 80% 84%, rgba(24, 44, 58, 0.16) 0 13%, transparent 14%)',
      'linear-gradient(145deg, transparent 0 68%, rgba(36, 54, 68, 0.18) 68% 100%)',
      'linear-gradient(120deg, #ff8a65 0 56%, #a6b7c1 56% 100%)',
    ].join(', '),
  },
  {
    id: 'ocean-notes',
    name: 'Ocean',
    fallbackClass: 'bg-blue-600',
    backgroundColor: '#4f8cff',
    backgroundImage: [
      'radial-gradient(circle at 84% 22%, rgba(255, 255, 255, 0.36) 0 7%, transparent 8%)',
      'radial-gradient(circle at 24% 84%, rgba(255, 255, 255, 0.12) 0 18%, transparent 19%)',
      'linear-gradient(155deg, transparent 0 66%, rgba(22, 47, 102, 0.18) 66% 100%)',
      'linear-gradient(135deg, #4f8cff 0 54%, #d8e6ff 54% 100%)',
    ].join(', '),
  },
  {
    id: 'mint-board',
    name: 'Mint',
    fallbackClass: 'bg-green-600',
    backgroundColor: '#43b581',
    backgroundImage: [
      'radial-gradient(circle at 82% 28%, rgba(255, 255, 255, 0.28) 0 6%, transparent 7%)',
      'radial-gradient(circle at 68% 84%, rgba(24, 82, 54, 0.18) 0 14%, transparent 15%)',
      'linear-gradient(145deg, transparent 0 72%, rgba(17, 82, 63, 0.18) 72% 100%)',
      'linear-gradient(125deg, #43b581 0 58%, #dff3ea 58% 100%)',
    ].join(', '),
  },
  {
    id: 'violet-lab',
    name: 'Violet',
    fallbackClass: 'bg-purple-600',
    backgroundColor: '#8b5cf6',
    backgroundImage: [
      'radial-gradient(circle at 88% 24%, rgba(255, 255, 255, 0.28) 0 7%, transparent 8%)',
      'radial-gradient(circle at 72% 82%, rgba(54, 31, 104, 0.16) 0 13%, transparent 14%)',
      'linear-gradient(145deg, transparent 0 70%, rgba(39, 25, 84, 0.18) 70% 100%)',
      'linear-gradient(126deg, #8b5cf6 0 55%, #e4dcfb 55% 100%)',
    ].join(', '),
  },
  {
    id: 'berry-ink',
    name: 'Berry',
    fallbackClass: 'bg-pink-600',
    backgroundColor: '#ec4899',
    backgroundImage: [
      'radial-gradient(circle at 84% 20%, rgba(255, 255, 255, 0.34) 0 6%, transparent 7%)',
      'radial-gradient(circle at 82% 78%, rgba(99, 12, 73, 0.16) 0 14%, transparent 15%)',
      'linear-gradient(150deg, transparent 0 66%, rgba(111, 20, 77, 0.16) 66% 100%)',
      'linear-gradient(125deg, #ec4899 0 56%, #fde0ef 56% 100%)',
    ].join(', '),
  },
  {
    id: 'teal-wave',
    name: 'Teal',
    fallbackClass: 'bg-teal-600',
    backgroundColor: '#14b8a6',
    backgroundImage: [
      'radial-gradient(circle at 82% 24%, rgba(255, 255, 255, 0.3) 0 7%, transparent 8%)',
      'radial-gradient(circle at 20% 90%, rgba(255, 255, 255, 0.1) 0 18%, transparent 19%)',
      'linear-gradient(160deg, transparent 0 68%, rgba(18, 76, 87, 0.18) 68% 100%)',
      'linear-gradient(130deg, #14b8a6 0 54%, #d7f4f0 54% 100%)',
    ].join(', '),
  },
  {
    id: 'indigo-archive',
    name: 'Indigo',
    fallbackClass: 'bg-indigo-600',
    backgroundColor: '#6366f1',
    backgroundImage: [
      'radial-gradient(circle at 88% 22%, rgba(255, 255, 255, 0.28) 0 7%, transparent 8%)',
      'radial-gradient(circle at 74% 82%, rgba(28, 36, 102, 0.16) 0 14%, transparent 15%)',
      'linear-gradient(150deg, transparent 0 70%, rgba(30, 39, 95, 0.18) 70% 100%)',
      'linear-gradient(126deg, #6366f1 0 56%, #dde1ff 56% 100%)',
    ].join(', '),
  },
  {
    id: 'slate-desk',
    name: 'Slate',
    fallbackClass: 'bg-red-500',
    backgroundColor: '#64748b',
    backgroundImage: [
      'radial-gradient(circle at 90% 18%, rgba(248, 180, 58, 0.88) 0 7%, rgba(248, 180, 58, 0.18) 8% 12%, transparent 13%)',
      'radial-gradient(circle at 76% 28%, rgba(255, 255, 255, 0.24) 0 6%, transparent 7%)',
      'radial-gradient(circle at 84% 80%, rgba(15, 23, 42, 0.18) 0 14%, transparent 15%)',
      'linear-gradient(150deg, transparent 0 70%, rgba(15, 23, 42, 0.16) 70% 100%)',
      'linear-gradient(125deg, #64748b 0 56%, #d9e0e6 56% 100%)',
    ].join(', '),
  },
]

export const DEFAULT_CLASS_COVER_THEME_ID = CLASS_COVER_THEMES[0].id

const LEGACY_CLASS_THEME_MAP: Record<string, string> = {
  'bg-blue-600': 'ocean-notes',
  'bg-green-600': 'mint-board',
  'bg-purple-600': 'violet-lab',
  'bg-red-500': 'slate-desk',
  'bg-teal-600': 'teal-wave',
  'bg-indigo-600': 'indigo-archive',
  'bg-orange-500': 'sunset-studio',
  'bg-pink-600': 'berry-ink',
}

export const getClassCoverTheme = (themeId?: string | null, legacyClass?: string | null) => {
  if (themeId) {
    const theme = CLASS_COVER_THEMES.find((item) => item.id === themeId)
    if (theme) return theme
  }

  if (legacyClass) {
    const mappedThemeId = LEGACY_CLASS_THEME_MAP[legacyClass]
    const mappedTheme = CLASS_COVER_THEMES.find((item) => item.id === mappedThemeId)
    if (mappedTheme) return mappedTheme
  }

  return CLASS_COVER_THEMES[0]
}

export const getClassCoverStyle = (input: {
  coverThemeId?: string | null
  coverImageURL?: string | null
  coverColor?: string | null
}): CSSProperties => {
  const theme = getClassCoverTheme(input.coverThemeId, input.coverColor)

  if (input.coverImageURL) {
    return {
      backgroundColor: theme.backgroundColor,
      backgroundImage: `linear-gradient(135deg, rgba(15, 23, 42, 0.14), rgba(15, 23, 42, 0.32)), url("${input.coverImageURL}")`,
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundSize: 'cover',
    }
  }

  return {
    backgroundColor: theme.backgroundColor,
    backgroundImage: theme.backgroundImage,
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundSize: 'cover',
  }
}

export const getClassCoverSwatchStyle = (theme: ClassCoverTheme): CSSProperties => ({
  backgroundColor: theme.backgroundColor,
  backgroundImage: theme.backgroundImage,
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat',
  backgroundSize: 'cover',
})
