import { useEffect, useRef } from 'react'
import { useThemeStore } from './store'

interface PointerSample {
  x: number
  y: number
  time: number
}

interface TrailSegment {
  startX: number
  startY: number
  endX: number
  endY: number
  width: number
  time: number
}

interface BinaryMark {
  x: number
  y: number
  digit: '0' | '1'
}

const TRAIL_LIFE = 220
const BINARY_LIFE = 225
const BINARY_SPACING = 9
const BINARY_LENGTH = 81
const BINARY_CURSOR_GAP = 11
const MAX_BINARY_MARKS = BINARY_LENGTH / BINARY_SPACING
const FAST_MOVE_THRESHOLD = 1.3
const MIN_SEGMENT_DISTANCE = 10
const MAX_SEGMENTS = 18

export function CursorSmear() {
  const mode = useThemeStore((s) => s.feedTrail)
  const theme = useThemeStore((s) => s.theme)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const lastInputRef = useRef<PointerSample | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || mode === 'off') return

    const context = canvas.getContext('2d')
    if (!context) return

    const segments: TrailSegment[] = []
    const binaryMarks: BinaryMark[] = []
    const binary = mode === 'world' && theme === 'acid'
    const digits = '011010011'
    let digitIndex = 0
    let binaryRemainder = 0
    let frame = 0
    let width = 0
    let height = 0
    let dpr = 1

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const colors = () => {
      const styles = getComputedStyle(document.documentElement)
      return {
        king: styles.getPropertyValue('--cork-king').trim() || '#b8973e',
        clown: styles.getPropertyValue('--cork-clown').trim() || '#b8543a',
      }
    }

    const paintRibbon = (segment: TrailSegment, ribbonWidth: number) => {
      const dx = segment.endX - segment.startX
      const dy = segment.endY - segment.startY
      const length = Math.hypot(dx, dy)
      if (length < 1) return

      const normalX = -dy / length
      const normalY = dx / length
      const middleX = (segment.startX + segment.endX) / 2
      const middleY = (segment.startY + segment.endY) / 2
      const halfWidth = ribbonWidth / 2

      context.beginPath()
      context.moveTo(segment.startX, segment.startY)
      context.quadraticCurveTo(
        middleX + normalX * halfWidth,
        middleY + normalY * halfWidth,
        segment.endX,
        segment.endY,
      )
      context.quadraticCurveTo(
        middleX - normalX * halfWidth,
        middleY - normalY * halfWidth,
        segment.startX,
        segment.startY,
      )
      context.closePath()
      context.fill()
    }

    // Work along the segment's local x axis; gaps remain visible around turns.
    const paintWorld = (segment: TrailSegment, life: number) => {
      if (theme === 'blueprint') {
        context.save()
        context.globalAlpha = life * 0.55
        context.strokeStyle = '#245fa5'
        context.beginPath()
        context.moveTo(segment.endX - 2, segment.endY)
        context.lineTo(segment.endX + 2, segment.endY)
        context.moveTo(segment.endX, segment.endY - 2)
        context.lineTo(segment.endX, segment.endY + 2)
        context.stroke()
        context.restore()
        return
      }
      const dx = segment.endX - segment.startX
      const dy = segment.endY - segment.startY
      const length = Math.min(58, Math.hypot(dx, dy))
      const spread = Math.min(6, length * 0.16) * life
      context.save()
      context.translate(segment.endX, segment.endY)
      context.rotate(Math.atan2(dy, dx))
      context.globalAlpha = life * 0.88
      context.fillStyle = '#bb1744'
      context.beginPath()
      context.moveTo(-length, 0)
      context.lineTo(-length * 0.32, -spread)
      context.lineTo(0, 0)
      context.lineTo(-length * 0.46, spread * 0.8)
      context.closePath()
      context.fill()
      context.fillStyle = '#ff9ca9'
      context.beginPath()
      context.moveTo(-length * 0.91, 0)
      context.lineTo(-length * 0.32, -spread)
      context.lineTo(-length * 0.42, -1)
      context.fill()
      context.restore()
    }

    const palette = colors()
    const draw = (now: number) => {
      context.clearRect(0, 0, width, height)
      if (binary) {
        const pointer = lastInputRef.current
        if (!pointer || now - pointer.time >= BINARY_LIFE) {
          binaryMarks.length = 0
          frame = 0
          return
        }
        const visible = binaryMarks.flatMap(mark => {
          const distance = Math.hypot(mark.x - pointer.x, mark.y - pointer.y)
          return distance >= BINARY_CURSOR_GAP && distance <= BINARY_LENGTH ? [{ mark, distance }] : []
        })
        if (visible.length >= 3) {
          const life = Math.min(1, 1 - (now - pointer.time) / BINARY_LIFE)
          context.save()
          context.font = '600 11px ui-monospace, monospace'
          context.fillStyle = '#c4f5d4'
          context.shadowColor = '#58da9c75'
          context.shadowBlur = 4
          context.textAlign = 'center'
          context.textBaseline = 'middle'
          for (const { mark, distance } of visible) {
            const tail = 1 - 0.65 * distance / BINARY_LENGTH
            context.globalAlpha = life ** 1.35 * tail
            context.fillText(mark.digit, mark.x, mark.y)
          }
          context.restore()
        }
        frame = binaryMarks.length ? requestAnimationFrame(draw) : 0
        return
      }
      while (segments.length > 0 && now - segments[0].time > TRAIL_LIFE) segments.shift()

      if (mode === 'world') {
        for (const segment of segments) paintWorld(segment, Math.min(1, 1 - (now - segment.time) / TRAIL_LIFE))
        frame = segments.length ? requestAnimationFrame(draw) : 0
        return
      }
      context.globalCompositeOperation = 'lighter'

      for (const segment of segments) {
        const life = Math.max(0, 1 - (now - segment.time) / TRAIL_LIFE)
        const gradient = context.createLinearGradient(
          segment.startX,
          segment.startY,
          segment.endX,
          segment.endY,
        )
        gradient.addColorStop(0, palette.king)
        gradient.addColorStop(1, palette.clown)
        context.fillStyle = gradient
        context.globalAlpha = 0.14 * life
        context.filter = `blur(${Math.max(4, segment.width * 0.7)}px)`
        paintRibbon(segment, segment.width * 1.8 * life)
      }

      context.filter = 'none'
      for (const segment of segments) {
        const life = Math.max(0, 1 - (now - segment.time) / TRAIL_LIFE)
        const gradient = context.createLinearGradient(
          segment.startX,
          segment.startY,
          segment.endX,
          segment.endY,
        )
        gradient.addColorStop(0, palette.king)
        gradient.addColorStop(1, palette.clown)
        context.fillStyle = gradient
        context.globalAlpha = 0.46 * life * life
        paintRibbon(segment, segment.width * Math.max(0.35, life))
      }

      context.globalAlpha = 1
      context.globalCompositeOperation = 'source-over'
      context.filter = 'none'

      if (segments.length > 0) {
        frame = requestAnimationFrame(draw)
      } else {
        frame = 0
      }
    }

    const handleMove = (event: MouseEvent) => {
      const now = performance.now()
      const input = { x: event.clientX, y: event.clientY, time: now }
      const lastInput = lastInputRef.current
      if (!lastInput) {
        lastInputRef.current = input
        return
      }

      const distance = Math.hypot(input.x - lastInput.x, input.y - lastInput.y)
      if (binary) {
        if (distance === 0) return
        lastInputRef.current = input
        // Sample in pixels, so fast sweeps and trackpad motion create the same spacing.
        const first = distance > BINARY_LENGTH ? distance - BINARY_LENGTH : BINARY_SPACING - binaryRemainder
        if (distance > BINARY_LENGTH) binaryMarks.length = 0
        for (let offset = first; offset <= distance; offset += BINARY_SPACING) {
          const t = offset / distance
          binaryMarks.push({
            x: lastInput.x + (input.x - lastInput.x) * t,
            y: lastInput.y + (input.y - lastInput.y) * t,
            digit: digits[digitIndex++ % digits.length] === '1' ? '1' : '0',
          })
        }
        binaryRemainder = (distance - first + BINARY_SPACING) % BINARY_SPACING
        while (binaryMarks.length > MAX_BINARY_MARKS) binaryMarks.shift()
        if (!frame && binaryMarks.length) frame = requestAnimationFrame(draw)
        return
      }
      const speed = distance / Math.max(1, input.time - lastInput.time)
      const worldTrail = mode === 'world'
      // Accumulate short, high-frequency samples so trackpads also leave a trace.
      if (worldTrail && distance < 12 && now - lastInput.time < 45) return
      lastInputRef.current = input
      if (speed < (worldTrail ? 0.25 : FAST_MOVE_THRESHOLD) || distance < (worldTrail ? 4 : MIN_SEGMENT_DISTANCE)) return

      const directionX = (input.x - lastInput.x) / distance
      const directionY = (input.y - lastInput.y) / distance
      const cursorGap = Math.min(distance * 0.38, 18, 8 + speed * 2)
      segments.push({
        startX: lastInput.x + directionX * 2,
        startY: lastInput.y + directionY * 2,
        endX: input.x - directionX * cursorGap,
        endY: input.y - directionY * cursorGap,
        width: Math.min(18, Math.max(8, 4 + speed * 3)),
        time: now,
      })
      while (segments.length > MAX_SEGMENTS) segments.shift()
      if (!frame) frame = requestAnimationFrame(draw)
    }

    const resetPointer = () => {
      lastInputRef.current = null
      binaryRemainder = 0
      binaryMarks.length = 0
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
    const shouldListen = () => !motionQuery.matches && pointerQuery.matches

    const sync = () => {
      if (shouldListen()) {
        resize()
        document.addEventListener('mousemove', handleMove, { passive: true })
        document.addEventListener('mouseleave', resetPointer)
        window.addEventListener('resize', resize)
      } else {
        document.removeEventListener('mousemove', handleMove)
        document.removeEventListener('mouseleave', resetPointer)
        window.removeEventListener('resize', resize)
        resetPointer()
        cancelAnimationFrame(frame)
        frame = 0
        segments.length = 0
        context.clearRect(0, 0, width, height)
      }
    }

    motionQuery.addEventListener('change', sync)
    pointerQuery.addEventListener('change', sync)
    sync()

    return () => {
      motionQuery.removeEventListener('change', sync)
      pointerQuery.removeEventListener('change', sync)
      cancelAnimationFrame(frame)
      document.removeEventListener('mousemove', handleMove)
      document.removeEventListener('mouseleave', resetPointer)
      window.removeEventListener('resize', resize)
      lastInputRef.current = null
      context.clearRect(0, 0, width, height)
    }
  }, [theme, mode])

  return <canvas ref={canvasRef} className="cork-cursor-canvas" aria-hidden="true" />
}
