import { beforeEach, describe, expect, it } from 'vitest'
import { useThemeStore } from './store'

describe('useThemeStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useThemeStore.setState({ theme: 'obsidian' })
  })

  it('defaults to obsidian', () => {
    expect(useThemeStore.getState().theme).toBe('obsidian')
  })

  it('setTheme changes to acid', () => {
    useThemeStore.getState().setTheme('acid')
    expect(useThemeStore.getState().theme).toBe('acid')
  })

  it('persists to localStorage with cork_theme key', () => {
    useThemeStore.getState().setTheme('acid')
    const raw = localStorage.getItem('cork_theme')
    expect(raw).toBeTruthy()
    expect(raw).toContain('"acid"')
  })

  it('upgrades an old layout while retaining the theme and disabled trail', async () => {
    localStorage.setItem('cork_theme', JSON.stringify({
      version: 2, state: { theme: 'acid', feedTrail: 'off', feedCardLayout: 'avatar-side' },
    }))
    await useThemeStore.persist.rehydrate()
    expect(useThemeStore.getState()).toMatchObject({ theme: 'acid', feedTrail: 'off', ambientMotion: true })
    expect(localStorage.getItem('cork_theme')).not.toContain('avatar-side')
  })

  it('repairs a persisted v3 theme that never shipped', async () => {
    localStorage.setItem('cork_theme', JSON.stringify({
      version: 3, state: { theme: 'bubblegum', feedTrail: 'ribbon', ambientMotion: false },
    }))
    await useThemeStore.persist.rehydrate()
    expect(useThemeStore.getState()).toMatchObject({ theme: 'obsidian', feedTrail: 'ribbon', ambientMotion: false })
  })
})
