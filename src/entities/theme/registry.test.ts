import { describe, expect, it } from 'vitest'
import { THEME_REGISTRY, resolveTheme } from './registry'

describe('CORK themes', () => {
  it('offers the three implemented worlds', () => {
    expect(THEME_REGISTRY.map(({ id }) => id)).toEqual(['obsidian', 'acid', 'blueprint'])
  })

  it.each([
    ['obsidian', 'obsidian'],
    ['acid', 'acid'],
    ['blueprint', 'blueprint'],
    ['dark', 'obsidian'],
    ['system', 'obsidian'],
    ['LIGHT', 'blueprint'],
    ['bubblegum', 'obsidian'],
    ['tribunal-paper', 'obsidian'],
    ['constructor', 'obsidian'],
    [undefined, 'obsidian'],
  ])('resolves stored value %s as %s', (value, theme) => {
    expect(resolveTheme(value)).toBe(theme)
  })
})
