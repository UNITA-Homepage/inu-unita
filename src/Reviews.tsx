import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight'
import { PauseIcon } from '@phosphor-icons/react/dist/csr/Pause'
import { PlayIcon } from '@phosphor-icons/react/dist/csr/Play'
import { useSwipe } from './useSwipe'

type MemberReview = {
  id: string
  author?: string
  portrait: string
  portraitScale?: number
  portraitOrigin?: string
  cohort?: string
  affiliation?: string
  quote?: string
}

const interval = 10_000
const offset = 'translateX(calc(-1 * var(--stride)))'
const number = (n: number) => String(n).padStart(2, '0')

export function Reviews({ reviews }: { reviews: MemberReview[] }) {
  const { hash } = useLocation()
  const linked = reviews.findIndex(review => review.id === hash.slice(1))
  const [cursor, setCursor] = useState({ index: Math.max(0, linked), direction: 0 })
  const lastLink = useRef(linked)
  const lastCursor = useRef(cursor)
  const { index, direction } = cursor
  const [compact, setCompact] = useState(false)
  const reduce = useReducedMotion()
  const [paused, setPaused] = useState(Boolean(reduce))
  const pauseButton = useRef<HTMLButtonElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const visible = compact ? 1 : 2
  const count = reviews.length
  const canMove = count > visible

  useLayoutEffect(() => {
    if (linked !== lastLink.current && linked >= 0) setCursor({ index: linked, direction: 0 })
    lastLink.current = linked
  }, [linked])

  useLayoutEffect(() => {
    const mobile = window.matchMedia('(max-width: 760px)')
    const update = () => setCompact(mobile.matches)
    update()
    mobile.addEventListener('change', update)
    return () => mobile.removeEventListener('change', update)
  }, [])

  const move = useCallback((delta: number) => {
    if (!canMove) return
    setCursor(current => ({ index: (current.index + delta + count) % count, direction: delta }))
  }, [canMove, count])
  const swipe = useSwipe(move)

  useEffect(() => {
    const button = pauseButton.current
    if (!button || paused) return
    let timer: number
    let visible = false
    const schedule = () => {
      window.clearTimeout(timer)
      if (visible && !document.hidden) timer = window.setTimeout(() => move(1), interval)
    }
    // Give readers a full interval with the pause button clear of the fixed header.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .99
      schedule()
    }, { threshold: .99, rootMargin: '-120px 0px 0px' })
    observer.observe(button)
    document.addEventListener('visibilitychange', schedule)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [paused, index, move])

  // Keep the departing card next to the incoming pair, including at the wrap.
  // The single grid row reserves the height of the longest review.
  const leading = canMove && direction > 0 ? 1 : 0
  useLayoutEffect(() => {
    // Activity reconnects effects when returning from an article.
    if (lastCursor.current === cursor) return
    lastCursor.current = cursor
    if (!canMove || !direction || reduce) return
    const animation = track.current!.animate(
      { transform: direction > 0 ? ['translateX(0)', offset] : [offset, 'translateX(0)'] },
      { duration: 520, easing: 'cubic-bezier(.22, 1, .36, 1)' },
    )
    return () => animation.cancel()
  }, [cursor, direction, canMove, reduce])

  if (!count) return null
  return (
    <section className="reviews" aria-label="활동 후기" data-enter=""
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') move(-1)
        if (event.key === 'ArrowRight') move(1)
      }}>
      <div className="review-window" {...swipe}>
        <div ref={track} className="review-track" style={{ transform: leading ? offset : undefined }}>
          {reviews.map((_, slot) => {
            const review = reviews[(index + slot - leading + count) % count]
            const shown = slot >= leading && slot < leading + visible
            return (
              <article key={review.id} id={review.id} inert={!shown} aria-hidden={!shown} tabIndex={shown ? -1 : undefined}>
                <figure>
                  <div className="portrait">
                    <img src={'/images/people/' + review.portrait} alt="" loading="lazy" width="420" height="540"
                      style={{ scale: review.portraitScale, transformOrigin: review.portraitOrigin }} />
                  </div>
                  {review.quote && <blockquote>“{review.quote}”</blockquote>}
                  <figcaption>
                    {review.author && <strong>{review.author}</strong>}
                    {review.cohort && <span>{review.cohort}</span>}
                    {review.affiliation && <p>{review.affiliation}</p>}
                  </figcaption>
                </figure>
              </article>
            )
          })}
        </div>
      </div>
      {canMove && (
        <div className="gallery-controls review-controls">
          <span aria-live={paused ? 'polite' : 'off'} aria-atomic="true">
            {number(index + 1)} <span>/ {number(count)}</span>
            <span className="sr-only">{reviews[index].author ?? reviews[index].affiliation}</span>
          </span>
          <button type="button" aria-label="이전 후기" onClick={() => move(-1)}><ArrowLeftIcon aria-hidden /></button>
          <button ref={pauseButton} type="button" className="review-play" aria-label={paused ? '후기 자동 재생' : '후기 자동 재생 일시정지'}
            onClick={() => setPaused(value => !value)}>
            {paused ? <PlayIcon weight="fill" aria-hidden /> : <PauseIcon weight="fill" aria-hidden />}
          </button>
          <button type="button" aria-label="다음 후기" onClick={() => move(1)}><ArrowRightIcon aria-hidden /></button>
        </div>
      )}
    </section>
  )
}
