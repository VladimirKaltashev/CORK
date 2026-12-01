import { fireEvent, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { CursorSmear } from './CursorSmear'
import { useThemeStore } from './store'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  useThemeStore.setState(useThemeStore.getInitialState())
})

it('paints a spaced group of bits near the moving pointer and clears it after stopping', () => {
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
  const painted = paint.mock.calls as [string, number, number][]
  expect(painted.length).toBeGreaterThanOrEqual(5)
  expect(painted.length).toBeLessThanOrEqual(9)
  painted.forEach(([digit, x, y], index) => {
    expect(digit).toMatch(/^[01]$/)
    expect(x).toBeGreaterThanOrEqual(148 - 81)
    expect(x).toBeLessThanOrEqual(148 - 11)
    expect(y).toBe(20)
    if (index > 0) expect(x - painted[index - 1][1]).toBeCloseTo(9)
  })
  const paintedCount = painted.length
  frames.shift()!(350)
  expect(paint).toHaveBeenCalledTimes(paintedCount)
  expect(frames).toHaveLength(0)

  clock.mockReturnValue(360)
  fireEvent.mouseMove(document, { clientX: 148, clientY: 21 })
  for (let step = 1; step <= 30; step++) {
    const now = 360 + step * 20
    clock.mockReturnValue(now)
    fireEvent.mouseMove(document, { clientX: 148 + step * 2, clientY: 21 })
    frames.shift()?.(now + 1)
  }
  paint.mockClear()
  frames.shift()!(965)
  expect(paint.mock.calls.length).toBeGreaterThanOrEqual(4)
  frames.shift()!(1200)
  expect(frames).toHaveLength(0)
  unmount()
})
