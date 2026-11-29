import { create } from 'zustand'

const completedInSession = new Set<string>()
const storageKey = (userId: string) => `cork_onboarding_v2:${userId}`

export function shouldShowOnboarding(userId: string): boolean {
  if (completedInSession.has(userId)) return false

  try {
    return localStorage.getItem(storageKey(userId)) !== '1'
  } catch {
    return true
  }
}

interface OnboardingState {
  activeUserId: string | null
  start: (userId: string) => void
  complete: (userId: string) => void
}

export const useOnboardingStore = create<OnboardingState>()((set) => ({
  activeUserId: null,
  start: (userId) => set({ activeUserId: userId }),
  complete: (userId) => {
    completedInSession.add(userId)
    try {
      localStorage.setItem(storageKey(userId), '1')
    } catch {
      // The session cache still remembers the dismissal.
    }
    set({ activeUserId: null })
  },
}))
