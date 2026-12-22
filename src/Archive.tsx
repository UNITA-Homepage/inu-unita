import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight'
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import { projects, stories, teams, type Project } from './content'
import { StoryList } from './Pages'
import { ArchiveReturn } from './BackLink'

function ProjectGrid({ items }: { items: Project[] }) {
  const { search } = useLocation()
  return (
    <ul className="project-grid">
      {items.map(project => (
        <li key={project.id}>
          <Link id={'project-card-' + project.id} to={'/project/' + project.id}
            state={{ origin: { url: '/project/all' + search, label: '전체 프로젝트' } }}>
            <div className="project-thumb">
              <img alt={project.alt} src={'/images/' + project.image + '.webp'} loading="lazy" />
            </div>
            <span>{teams[project.team]}</span>
            <h2>{project.title} <ArrowUpRightIcon aria-hidden /></h2>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function Archive({ section }: { section: 'project' | 'news' }) {
  const [query] = useSearchParams()
  const isProject = section === 'project'
  const title = isProject ? 'Project' : 'News'
  const filterKey = isProject ? 'team' : 'category'
  const filters = [...new Set(isProject ? projects.map(p => p.team) : stories.map(s => s.category))]
  const selected = query.get(filterKey) ?? ''
  const filter = filters.includes(selected) ? selected : ''
  const matchingProjects = projects.filter(item => !filter || item.team === filter)
  const matchingNews = stories.filter(item => !filter || item.category === filter)
  const pageSize = isProject ? 6 : 8
  const total = isProject ? matchingProjects.length : matchingNews.length
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(query.get('page'))) || 1))
  const start = (page - 1) * pageSize

  function url(value: string, targetPage = 1) {
    const params = new URLSearchParams()
    if (value) params.set(filterKey, value)
    if (targetPage > 1) params.set('page', String(targetPage))
    return '/' + section + '/all' + (params.size ? '?' + params : '')
  }

  return (
    <section className={'archive ' + (isProject ? 'project-archive' : 'news')} aria-labelledby="archive-title">
      <div className="page-width">
        <ArchiveReturn section={title} />
        <h1 id="archive-title">{isProject ? '전체 프로젝트' : '전체 뉴스'}</h1>
        <nav className="archive-filter" aria-label={isProject ? '프로젝트 팀별 보기' : '뉴스 분류별 보기'}>
          {['', ...filters].map(value => (
            <Link key={value} id={'filter-' + (value || 'all')} to={url(value)} aria-current={filter === value ? 'page' : undefined}>
              {value ? (isProject ? teams[value] : value) : '전체'}
            </Link>
          ))}
        </nav>
        {isProject
          ? <ProjectGrid items={matchingProjects.slice(start, start + pageSize)} />
          : <StoryList items={matchingNews.slice(start, start + pageSize)} archive />}
        {pages > 1 && (
          <nav className="pagination" aria-label="목록 페이지">
            {page > 1 && <Link id="page-prev" to={url(filter, page - 1)}><ArrowLeftIcon aria-hidden /> 이전</Link>}
            <span>{page} / {pages}</span>
            {page < pages && <Link id="page-next" to={url(filter, page + 1)}>다음 <ArrowRightIcon aria-hidden /></Link>}
          </nav>
        )}
      </div>
    </section>
  )
}
