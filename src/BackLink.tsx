import type { MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowLeft'

export type Origin = { url: string; label: string }

// Reuse the previous entry if a related article or project links straight
// back to its source. Modified clicks still get the link's ordinary URL.
export function useReturnToOrigin(url: string) {
  const { state } = useLocation()
  const navigate = useNavigate()
  if (state?.origin?.url !== url) return
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    navigate(-1)
  }
}

type ArchiveSection = 'Members' | 'Project' | 'News' | 'Footage'

export function ArchiveHeading({ section, title }: { section: ArchiveSection; title: string }) {
  const url = '/' + section.toLowerCase()
  const onReturn = useReturnToOrigin(url)
  return (
    <div className="archive-heading">
      <Link to={url} onClick={onReturn} replace className="resource" aria-label={section + '로 돌아가기'}>
        <ArrowLeftIcon aria-hidden /> <span>{section}</span>
      </Link>
      <h1 id="archive-title">{title}</h1>
    </div>
  )
}

export function BackLink({ section, list = false }: { section: 'News' | 'Project'; list?: boolean }) {
  const { state } = useLocation()
  const root = '/' + section.toLowerCase()
  const origin: Origin | undefined = state?.origin
  const path = origin?.url.split('?')[0]
  const fromList = path === root || path === root + '/all' || path?.startsWith(root + '/all/page/')
  const back = !list || fromList ? origin : undefined
  const url = back?.url ?? root + '/all'
  const onReturn = useReturnToOrigin(url)
  const label = list ? (section === 'News' ? '뉴스 목록' : '프로젝트 목록') : back?.label ?? section

  return (
    <Link to={url} onClick={onReturn} replace className={list ? 'article-list' : 'resource'}
      aria-label={list ? undefined : label === 'Home' ? '홈으로 돌아가기' : label + '로 돌아가기'}>
      {!list && <ArrowLeftIcon aria-hidden />} {label}
    </Link>
  )
}
