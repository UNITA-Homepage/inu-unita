import { useRef, type TouchEvent } from 'react'

// Only horizontal, single-finger gestures change slides. Leave vertical scrolling
// and pinch-to-zoom to the browser.
export function useSwipe(change: (step: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    onTouchStart({ touches }: TouchEvent) {
      const touch = touches[0]
      start.current = touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
    },
    onTouchCancel() { start.current = null },
    onTouchEnd({ changedTouches }: TouchEvent) {
      if (!start.current) return
      const dx = changedTouches[0].clientX - start.current.x
      const dy = changedTouches[0].clientY - start.current.y
      start.current = null
      if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.5) change(dx < 0 ? 1 : -1)
    },
  }
}
