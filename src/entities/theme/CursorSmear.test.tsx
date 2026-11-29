import { fireEvent, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { CursorSmear } from './CursorSmear'
import { useThemeStore } from './store'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  useThemeStore.setState(useThemeStore.getInitialState())
})

it('paints a short binary packet even when a fast movement leaves only one sample', () => {
  useThemeStore.setState({ theme: 'acid', feedTrail: 'world' })
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('pointer: fine'), addEventListener: vi.fn(), removeEventListener: vi.fn(),
  }))
  const paint = vi.fn()
  const context = { setTransform: vi.fn(), clearRect: vi.fn(), save: vi.fn(), restore: vi.fn(), fillText: paint }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D)
  const frames: FrameRequestCallback[] = []
  vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => frames.push(frame))
  const clock = vi.spyOn(performance, 'now').mockReturnValue(100)
  const { unmount } = render(<CursorSmear />)
  fireEvent.mouseMove(document, { clientX: 18, clientY: 20 })
  clock.mockReturnValue(120)
  fireEvent.mouseMove(document, { clientX: 148, clientY: 20 })
  frames.shift()!(125)
  expect(paint.mock.calls.map(([word]) => word)).toEqual([expect.stringMatching(/^[01]{2,3}$/)])
  frames.shift()!(300)
  expect(frames).toHaveLength(0)
  unmount()
})
