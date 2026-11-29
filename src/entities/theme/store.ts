import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { resolveTheme, DEFAULT_THEME } from './registry'
import type { Theme } from './registry'

export type FeedTrail = 'world' | 'ribbon' | 'off'

interface ThemeState {
  feedTrail: FeedTrail
  setFeedTrail: (trail: FeedTrail) => void
  theme: Theme
  ambientMotion: boolean
  setTheme: (theme: Theme) => void
  setAmbientMotion: (enabled: boolean) => void
}

const migrateTheme = (stored: unknown): Theme => {
  if (typeof stored !== 'string') return DEFAULT_THEME
  return resolveTheme(stored)
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: DEFAULT_THEME,
      feedTrail: 'world',
      setFeedTrail: (feedTrail) => set({ feedTrail }),
      ambientMotion: true,
      setTheme: (theme) => set({ theme }),
      setAmbientMotion: (ambientMotion) => set({ ambientMotion }),
    }),
    {
      name: 'cork_theme',
      migrate: (persistedState: unknown) => {
        const state = persistedState as { theme?: unknown; feedTrail?: FeedTrail; ambientMotion?: boolean } | undefined
        return {
          theme: migrateTheme(state?.theme),
          feedTrail: state?.feedTrail === 'off' || state?.feedTrail === 'ribbon' ? state.feedTrail : 'world',
          ambientMotion: state?.ambientMotion !== false,
        }
      },
      version: 4,
    },
  ),
)

export type { Theme } from './registry'
