import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight'
import { useSwipe } from './useSwipe'

type Photo = { image: string; alt: string }

export function Gallery({ photos, label }: { photos: Photo[]; label: string }) {
  const [current, setCurrent] = useState(0)
  const reduce = useReducedMotion()
  const change = (delta: number) => setCurrent(value => (value + delta + photos.length) % photos.length)
  const swipe = useSwipe(change)
  const number = (index: number) => String(index).padStart(2, '0')

  return (
    <div className="gallery" role="group" aria-label={label} aria-roledescription="사진 모음"
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') change(-1)
        if (event.key === 'ArrowRight') change(1)
      }}>
      <div className="gallery-frame" {...swipe}>
        {photos.map((photo, index) => (
          <motion.img key={photo.image} src={'/images/' + photo.image + '.webp'}
            alt={photo.alt} aria-hidden={index !== current}
            loading="lazy" initial={false}
            animate={{ opacity: current === index ? 1 : 0, scale: current === index ? 1 : 1.04 }}
            transition={{ duration: reduce ? 0 : .42, ease: 'easeOut' }} />
        ))}
      </div>
      <div className="gallery-controls">
        <span aria-live="polite" aria-atomic="true">
          {number(current + 1)} <span>/ {number(photos.length)}</span>
          <span className="sr-only">{photos[current].alt}</span>
        </span>
        <button type="button" aria-label={label + ' 이전 사진'} onClick={() => change(-1)}>
          <ArrowLeftIcon aria-hidden />
        </button>
        <button type="button" aria-label={label + ' 다음 사진'} onClick={() => change(1)}>
          <ArrowRightIcon aria-hidden />
        </button>
      </div>
    </div>
  )
}
