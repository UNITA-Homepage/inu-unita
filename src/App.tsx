import { Activity, useLayoutEffect, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import { ListIcon } from '@phosphor-icons/react/dist/csr/List'
import { XIcon } from '@phosphor-icons/react/dist/csr/X'
import { Home } from './Home'
import { Members, MembersArchive } from './Members'
import { Footage, FootageArchive } from './Footage'
import { Video } from './Video'
import { featuredProjects, projects, projectPath, sections } from './content'
import { Archive } from './Archive'
import { Apply, Article, News, NotFound, People, ProjectDetail, Projects } from './Pages'
import { Seo } from './Seo'

// The URL tracks the last menu selection, not the section reached by scrolling.
// Restore before the header and project rail measure their active sections.
function PagePosition({ section }: { section?: string }) {
  const location = useLocation()
  const action = useNavigationType()
  const positions = useRef(new Map<string, { top: number; focus?: HTMLAnchorElement | string }>())

  useLayoutEffect(() => {
    const { hash, key, state } = location
    const anchor = hash === '#simulation' ? 'ride-on' : hash.slice(1)
    const root = document.getElementById(section?.toLowerCase() ?? 'main')!
    const item = anchor && root.querySelector<HTMLElement>('#' + CSS.escape(anchor))
    const target = item && item.getClientRects().length ? item : root
    const saved = positions.current.get(action === 'POP' ? key : state?.videoFrom)
    if (saved) {
      window.scrollTo({ top: saved.top, behavior: 'instant' })
      const focus = typeof saved.focus === 'string' ? document.getElementById(saved.focus) : saved.focus
      const active = focus?.getClientRects().length ? focus : target
      active.focus({ preventScroll: true })
    } else {
      target.scrollIntoView({ behavior: 'instant' })
      target.focus({ preventScroll: true })
    }

    // Web fonts can rewrap earlier stories after a direct section link has landed.
    // Correct that initial offset only while the reader hasn't started interacting.
    const landing = new AbortController()
    if (!saved && section && section !== 'Home') {
      const cancel = () => landing.abort()
      for (const type of ['pointerdown', 'wheel', 'keydown', 'touchstart']) {
        window.addEventListener(type, cancel, { passive: true, signal: landing.signal })
      }
      document.fonts.ready.then(() => {
        if (!landing.signal.aborted && document.activeElement === target) target.scrollIntoView({ behavior: 'instant' })
        cancel()
      })
    }
    const position = { top: window.scrollY, focus: saved?.focus }
    // A newly mounted route has no history to restore until it scrolls or follows a link.
    const rememberScroll = () => {
      position.top = window.scrollY
      positions.current.set(key, position)
    }
    const rememberLink = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      if (!link || link.target === '_blank' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      rememberScroll()
      // Landing stays mounted. Do not retain detached article nodes in history.
      position.focus = section ? link : link.id || undefined
    }
    window.addEventListener('scroll', rememberScroll, { passive: true })
    document.addEventListener('click', rememberLink, true)
    return () => {
      landing.abort()
      window.removeEventListener('scroll', rememberScroll)
      document.removeEventListener('click', rememberLink, true)
    }
  }, [location, action, section])

  return null
}

function Navigation({ section }: { section?: string }) {
  const [active, setActive] = useState(section ?? '')
  const menu = useRef<HTMLDialogElement>(null)
  const [overlay, setOverlay] = useState(section === 'Home')
  const location = useLocation()
  const action = useNavigationType()
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    const dialog = menu.current!
    const desktop = window.matchMedia('(min-width: 821px)')
    const close = () => dialog.close()
    desktop.addEventListener('change', close)
    return () => {
      close()
      desktop.removeEventListener('change', close)
    }
  }, [location])

  useLayoutEffect(() => {
    if (!section) {
      setOverlay(false)
      setActive(sections.find(name => location.pathname.startsWith('/' + name.toLowerCase() + '/')) ?? '')
      return
    }
    const nodes = sections.map(name => document.getElementById(name.toLowerCase()))
    // A restored link may sit just below the scroll marker, e.g. Project More.
    // Highlight its section until the reader starts scrolling again.
    const restoredTop = window.scrollY
    const focused = document.activeElement
    // On tall screens the last two sections can share the bottom scroll position.
    const restoredLink = action === 'POP' && focused?.matches('a')
    let restored = sections.find((_, index) =>
      nodes[index] === focused || (restoredLink && nodes[index]?.contains(focused)))
    let width = window.innerWidth
    let aligned: HTMLElement | null = null
    const update = () => {
      // Keep a section aligned on rotation. Leave mid-section reading positions alone.
      if (width !== window.innerWidth) {
        width = window.innerWidth
        aligned?.scrollIntoView({ behavior: 'instant' })
      }
      const marker = window.innerHeight * .37
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      let section = 'Home'
      aligned = null
      nodes.forEach((node, i) => {
        if (!node) return
        const top = node.getBoundingClientRect().top
        if (top <= marker) section = sections[i]
        if (top >= 0 && top < marker && Math.abs(top - parseFloat(getComputedStyle(node).scrollMarginTop)) < 2) {
          aligned = node
        }
      })
      if (Math.abs(window.scrollY - restoredTop) > 1) restored = undefined
      setActive(restored ?? (atBottom ? sections[sections.length - 1] : section))
      setOverlay(window.scrollY < 48)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [location, action, section])

  const links = (mobile = false) => sections.map(name => (
    <Link key={name} to={name === 'Home' ? '/' : '/' + name.toLowerCase()}
      onClick={mobile ? () => menu.current?.close() : undefined}
      replace={!section} aria-current={active === name ? 'location' : undefined}>
      {name}
      {!mobile && active === name && <motion.span layoutId="section-indicator" className="indicator"
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 390, damping: 34 }} />}
    </Link>
  ))
  return (
    <motion.header layoutRoot className={overlay ? 'masthead overlay' : 'masthead'}>
      <Link to="/" replace={!section} aria-label="UNITA 홈" className="brand">
        <img src="/images/logo.webp" alt="UNITA" width="1838" height="424" />
      </Link>
      <nav className="desktop-nav" aria-label="주 메뉴">{links()}</nav>
      <button type="button" className="menu-trigger" aria-label="메뉴 열기" aria-haspopup="dialog"
        onClick={() => menu.current?.showModal()}>
        {active} <ListIcon aria-hidden />
      </button>
      <dialog className="mobile-menu" ref={menu} aria-label="메뉴"
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
        <div className="menu-bar">
          <img src="/images/logo.webp" alt="UNITA" width="130" height="30" />
          <button type="button" aria-label="메뉴 닫기" onClick={() => menu.current?.close()}><XIcon aria-hidden /></button>
        </div>
        <nav aria-label="주 메뉴">{links(true)}</nav>
      </dialog>
    </motion.header>
  )
}

function Landing() {
  const location = useLocation()
  const reduce = useReducedMotion()

  // Animate only elements that enter through ordinary scrolling. Links and
  // history jumps land on already visible content, including on first load.
  useLayoutEffect(() => {
    if (reduce) return
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        const element = target as HTMLElement
        element.dataset.seen = ''
        const start = element.dataset.enter === 'left' ? { opacity: 0, transform: 'translateX(72px)' }
          : element.dataset.enter === 'crop' ? { clipPath: 'inset(0 0 22% 0)' }
          : { opacity: 0, transform: 'translateY(36px)' }
        element.animate([start, {}], {
          duration: 650, delay: Number(element.dataset.delay ?? 0),
          easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards',
        })
      }
    })
    const nodes = document.querySelectorAll<HTMLElement>('[data-enter]')
    for (const node of nodes) {
      if (node.hasAttribute('data-seen')) continue
      if (node.getBoundingClientRect().top < window.innerHeight) node.dataset.seen = ''
      else observer.observe(node)
    }
    return () => {
      observer.disconnect()
      for (const node of nodes) node.getAnimations().forEach(animation => animation.cancel())
    }
  }, [location, reduce])

  return (
    <>
      <div id="home" tabIndex={-1}><Home /></div>
      <People />
      <Members />
      <Projects />
      <News />
      <Footage />
      <Apply />
    </>
  )
}

export function App() {
  const { pathname, hash } = useLocation()
  const id = hash === '#simulation' ? 'ride-on' : hash.slice(1)
  const archived = pathname === '/project' && projects.some(project => project.id === id)
    && !featuredProjects.some(project => project.id === id)
  const menu = sections.find(name => '/' + name.toLowerCase() === pathname)
  const section = archived ? undefined : pathname === '/' ? 'Home' : menu
  return (
    <>
      <Seo />
      {/* Count route changes, including replaced articles, without counting filters or dialog state. */}
      {import.meta.env.PROD && <Analytics route={pathname} path={pathname} />}
      <a className="skip" href="#main">본문으로 건너뛰기</a>
      <PagePosition section={section} />
      <Navigation section={section} />
      <main id="main" tabIndex={-1}>
        <Activity mode={section ? 'visible' : 'hidden'}>
          <Landing />
        </Activity>
        {!section && <Routes>
          <Route path="/members/all" element={<MembersArchive />} />
          <Route path="/footage/all" element={<FootageArchive />} />
          <Route path="/news/all" element={<Archive section="news" />} />
          <Route path="/news/all/page/:page" element={<Archive section="news" />} />
          <Route path="/news/:slug" element={<Article />} />
          <Route path="/project/all" element={<Archive section="project" />} />
          <Route path="/project/all/page/:page" element={<Archive section="project" />} />
          <Route path="/project" element={<Navigate to={'/project/' + id} replace />} />
          <Route path="/project/:id" element={<ProjectDetail />} />
          <Route path="/project/manipulation" element={<Navigate to={projectPath('pouring')} replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>}
      </main>
      <Video />
      <footer className="page-width">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link to="/" aria-label="맨 위로"><img src="/images/logo.webp" alt="UNITA" width="130" height="30" /></Link>
          <p>인천대 자율주행 동아리 UNITA</p>
        </div>
        <nav className="footer-nav" aria-label="하단 메뉴">
          {sections.map(name => (
            <Link key={name} to={name === 'Home' ? '/' : '/' + name.toLowerCase()} replace={!section}>{name}</Link>
          ))}
        </nav>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-sm">
          <p lang="en">© 2026 UNITA. All rights reserved.</p>
          <a className="site-credit" href="https://github.com/coldmans" target="_blank" rel="noopener noreferrer">
            <span lang="en">Designed &amp; Developed by</span> <strong>장진형</strong>
            <ArrowUpRightIcon aria-hidden />
            <span className="sr-only">GitHub 프로필 (새 창)</span>
          </a>
        </div>
      </footer>
    </>
  )
}
