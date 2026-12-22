import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight'
import { PlayIcon } from '@phosphor-icons/react/dist/csr/Play'
import { More } from './Pages'
import { ArchiveReturn } from './BackLink'
import { footage } from './content'

function Clips({ archive = false }: { archive?: boolean }) {
  const { key } = useLocation()
  const rail = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ first: true, last: false })
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    if (archive) return
    const list = rail.current!
    const measure = () => {
      const { scrollWidth, scrollLeft, clientWidth } = list
      setEdges({ first: scrollLeft < 1, last: scrollLeft + clientWidth >= scrollWidth - 1 })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    list.addEventListener('scroll', measure, { passive: true })
    return () => {
      observer.disconnect()
      list.removeEventListener('scroll', measure)
    }
  }, [archive])

  function advance(step: number) {
    const list = rail.current!
    const distance = list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left
    list.scrollBy({ left: step * distance, behavior: reduce ? 'instant' : 'smooth' })
  }

  return (
    <>
      <ul ref={rail} className={archive ? 'clips clip-grid' : 'clips clip-rail'}>
        {footage.map(clip => (
          <li key={clip.id}>
            <Link id={(archive ? 'film-' : 'clip-') + clip.id} aria-haspopup="dialog"
              to={(archive ? '/footage/all' : '/footage') + '?video=' + clip.id}
              state={{ videoFrom: key }}>
              <div className="clip-poster">
                <img src={'/images/footage/' + clip.id + '.webp'} alt="" loading="lazy" width="960" height="540" />
                <span className="clip-play"><PlayIcon weight="fill" aria-hidden /></span>
                <time dateTime={'PT' + clip.seconds + 'S'}>
                  {Math.floor(clip.seconds / 60)}:{String(clip.seconds % 60).padStart(2, '0')}
                </time>
              </div>
              <span className="clip-title">{clip.title}</span>
            </Link>
          </li>
        ))}
      </ul>
      {!archive && footage.length > 1 && !(edges.first && edges.last) && (
        <div className="gallery-controls clip-controls">
          <button type="button" disabled={edges.first} aria-label="이전 영상 보기" onClick={() => advance(-1)}>
            <ArrowLeftIcon aria-hidden />
          </button>
          <button type="button" disabled={edges.last} aria-label="다음 영상 보기" onClick={() => advance(1)}>
            <ArrowRightIcon aria-hidden />
          </button>
        </div>
      )}
    </>
  )
}

export function Footage() {
  return (
    <section id="footage" tabIndex={-1} className="page-width inner" aria-labelledby="footage-title">
      <div className="news-heading">
        <h2 id="footage-title">Footage</h2>
        <More section="Footage" />
      </div>
      <Clips />
    </section>
  )
}

export function FootageArchive() {
  return (
    <section className="archive page-width" aria-labelledby="films-title">
      <ArchiveReturn section="Footage" />
      <h1 id="films-title">전체 영상</h1>
      <Clips archive />
    </section>
  )
}
