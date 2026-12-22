import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, useScroll, useInView, useAnimationFrame, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { PauseIcon } from '@phosphor-icons/react/dist/csr/Pause'
import { PlayIcon } from '@phosphor-icons/react/dist/csr/Play'
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import { DateLabel, featuredStories } from './content'

const cycleMs = 24000

function Background({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  const range = useRef<HTMLInputElement>(null)
  const inView = useInView(range)
  const position = useMotionValue(0)
  const opacity = useTransform(position, [0, 0.45, 0.5, 0.95, 1], [0, 0, 1, 1, 0])

  useAnimationFrame((_, delta) => {
    if (!inView || paused || document.hidden) return
    const value = (position.get() + delta / cycleMs) % 1
    position.set(value)
    if (range.current) range.current.value = String(Math.round(value * 100))
  })

  return (
    <>
      <picture className="scene">
        <source media="(max-aspect-ratio: 10/11)" srcSet="/images/track-mobile.webp" />
        <img src="/images/track.webp" alt="" fetchPriority="high" />
      </picture>
      <motion.picture style={{ opacity }} className="scene">
        <source media="(max-aspect-ratio: 10/11)" srcSet="/images/bend-mobile.webp" />
        <img src="/images/bend.webp" alt="" fetchPriority="low" />
      </motion.picture>
      <div className="timeline">
        <button type="button" onClick={onToggle}
          aria-label={paused ? '배경 슬라이드와 뉴스 재생' : '배경 슬라이드와 뉴스 일시정지'}>
          {paused ? <PlayIcon weight="fill" aria-hidden /> : <PauseIcon weight="fill" aria-hidden />}
        </button>
        <div className="scrubber">
          <motion.div style={{ scaleX: position }} />
          <input ref={range} type="range" min="0" max="100" defaultValue="0"
            aria-label="배경 슬라이드 진행 위치"
            onChange={event => position.set(event.currentTarget.valueAsNumber / 100)} />
        </div>
      </div>
    </>
  )
}

function NewsStrip({ paused }: { paused: boolean }) {
  const strip = useRef<HTMLElement>(null)
  const inView = useInView(strip)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [index, setIndex] = useState(0)
  const current = featuredStories[index] ?? featuredStories[0]

  useEffect(() => {
    if (paused || !inView || hovered || focused || featuredStories.length < 2) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex(value => (value + 1) % featuredStories.length)
    }, 2000)
    return () => window.clearInterval(timer)
  }, [paused, inView, hovered, focused])

  if (!current) return null
  return (
    <section className="news-strip" aria-label="최근 소식" ref={strip}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
      <h2><Link to="/news">News</Link></h2>
      <Link className="latest" to={'/news/' + current.slug} state={{ origin: { url: '/', label: 'Home' } }}>
        <span className="headline" key={current.slug}>
          <DateLabel date={current.date} />
          <span>{current.title}</span>
        </span>
        <ArrowUpRightIcon aria-hidden />
      </Link>
    </section>
  )
}

export function Home() {
  const { key, pathname, search } = useLocation()
  const watching = pathname === '/' && new URLSearchParams(search).get('video') === 'unita-driving'
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(Boolean(reduced))
  const hero = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const fade = useTransform(scrollYProgress, [0.12, 0.65], [1, 0])
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '46%'])

  return (
    <>
      <section ref={hero} className="hero" aria-label="동아리 소개">
        <div className="hero-copy">
          <motion.div style={reduced ? {} : { y, opacity: fade }}
            initial={reduced ? false : { filter: 'blur(10px)' }}
            animate={{ filter: 'blur(0px)' }} transition={{ duration: .54, ease: 'easeOut' }}>
          <p className="university" lang="en">Incheon National University</p>
          <h1><img src="/images/wordmark.webp" width="1256" height="248" alt="UNITA" /></h1>
          <p className="subtitle">인천대학교 자율주행 &amp; 로보틱스 동아리</p>
          <Link className="watch" aria-haspopup="dialog" to="/?video=unita-driving" state={{ videoFrom: key }}>
            <span><PlayIcon weight="fill" aria-hidden /></span>
            주행 영상 보기
          </Link>
          </motion.div>
        </div>
        <Background paused={paused || watching} onToggle={() => setPaused(value => !value)} />
      </section>
      <NewsStrip paused={paused || watching} />
    </>
  )
}
