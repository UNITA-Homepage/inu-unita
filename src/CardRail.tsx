import { Children, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight'

type RailProps = {
  className: string
  label: string
  byPage?: boolean
  children: ReactNode
}

export function CardRail({ className, label, byPage, children }: RailProps) {
  const rail = useRef<HTMLUListElement>(null)
  // Reserve the controls before the router positions sections below this rail.
  const total = Children.count(children)
  const [{ first, end }, setRange] = useState({ first: 0, end: 1 })
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    const list = rail.current!
    const measure = () => {
      if (!list.clientWidth || total < 2) return
      const stride = list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left
      const visible = Math.min(total, Math.round(list.clientWidth / stride))
      const first = Math.max(0, Math.min(total - visible, Math.round(list.scrollLeft / stride)))
      const end = first + visible
      setRange(prev => prev.first === first && prev.end === end ? prev : { first, end })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    list.addEventListener('scroll', measure, { passive: true })
    return () => {
      observer.disconnect()
      list.removeEventListener('scroll', measure)
    }
  }, [total])

  function advance(step: number) {
    const list = rail.current!
    const size = byPage ? end - first : 1
    const page = step > 0 ? Math.floor(first / size) : Math.ceil(first / size)
    const index = Math.max(0, Math.min(total - 1, (page + step) * size))
    const left = list.children[index].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left
    list.scrollTo({ left, behavior: reduce ? 'instant' : 'smooth' })
  }

  return (
    <>
      <ul ref={rail} className={'card-rail ' + className} aria-label={label}>{children}</ul>
      {total > end - first && (
        <div className="gallery-controls rail-controls">
          {byPage && (
            <span aria-live="polite" aria-atomic="true">
              {first + 1 === end ? end : (first + 1) + '–' + end} <span>/ {total}</span>
            </span>
          )}
          <button type="button" disabled={first === 0} aria-label={'이전 ' + label + ' 보기'} onClick={() => advance(-1)}>
            <ArrowLeftIcon aria-hidden />
          </button>
          <button type="button" disabled={end >= total} aria-label={'다음 ' + label + ' 보기'} onClick={() => advance(1)}>
            <ArrowRightIcon aria-hidden />
          </button>
        </div>
      )}
    </>
  )
}
