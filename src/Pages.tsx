import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/csr/ArrowLeft'
import { ArrowRightIcon } from '@phosphor-icons/react/dist/csr/ArrowRight'
import { Gallery } from './Gallery'
import { BackLink, useReturnToOrigin, type Origin } from './BackLink'
import { Reviews } from './Reviews'
import {
  applyUrl, DateLabel, featuredProjects, featuredStories, people, projectPath, projects, stories, teams,
  type Project, type Story,
} from './content'

function Resource({ url, label, origin }: { url: string; label: string; origin?: Origin }) {
  const external = url.startsWith('https://')
  const onReturn = useReturnToOrigin(url)
  // Keep /project#id and /project/id distinct while the home page stays mounted.
  const id = origin && !external ? `related:${origin.url}:${url}` : undefined
  return (
    <Link to={url} id={id} onClick={onReturn} state={external ? undefined : { origin }}
      className="resource" target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
      {label}
      {external && <span className="sr-only">(새 창)</span>}
      <ArrowUpRightIcon aria-hidden />
    </Link>
  )
}

export function More({ section }: { section: 'Members' | 'Project' | 'News' | 'Footage' }) {
  const url = '/' + section.toLowerCase()
  return (
    <Link className="more-link" to={url + '/all'} aria-label={section + ' More'}
      state={{ origin: { url, label: section } }}>
      More <ArrowUpRightIcon aria-hidden />
    </Link>
  )
}

function ProjectImage({ project }: { project: Project }) {
  if (project.gallery?.length) return <Gallery photos={[project, ...project.gallery]} label={project.title} />
  return <img src={'/images/' + project.image + '.webp'} alt={project.alt} width="1536" height="1024" loading="lazy" />
}

function ProjectInfo({ project, detail = false }: { project: Project; detail?: boolean }) {
  return (
    <>
      <ul className="project-highlights">
        {project.highlights.map(item => <li key={item}>{item}</li>)}
      </ul>
      {!!project.links?.length && <div className="flex flex-wrap gap-x-7 gap-y-1">
        {project.links.map(link => <Resource key={link.url} {...link}
          origin={detail ? { url: '/project/' + project.id, label: '프로젝트 상세' } : { url: '/project#' + project.id, label: 'Project' }} />)}
      </div>}
    </>
  )
}

const featuredTeams = featuredProjects.filter((project, index) =>
  featuredProjects.findIndex(item => item.team === project.team) === index
)
const number = (value: number) => String(value).padStart(2, '0')

export function Projects() {
  const location = useLocation()
  const [team, setTeam] = useState(featuredTeams[0]?.team)
  const steps = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const rows = Array.from(steps.current!.querySelectorAll('article'))
    if (!rows.length) return
    const update = () => {
      const marker = (window.innerHeight + parseFloat(getComputedStyle(rows[0]).scrollMarginTop)) / 2
      const next = rows.findIndex(row => row.getBoundingClientRect().top > marker)
      setTeam(featuredProjects[next < 0 ? rows.length - 1 : Math.max(0, next - 1)].team)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [location])

  return (
    <section className="page-width projects" id="project" tabIndex={-1} aria-labelledby="project-title">
      <div className="project-heading">
        <h2 id="project-title">Project</h2>
        {featuredTeams.length > 1 && <nav aria-label="프로젝트 팀">
          {featuredTeams.map(project => (
            <Link key={project.team} to={'/project#' + project.id}
              aria-current={team === project.team ? 'location' : undefined}>{teams[project.team]}</Link>
          ))}
        </nav>}
        <More section="Project" />
      </div>
      <div ref={steps}>
        {featuredProjects.map((project, index) => (
          <article key={project.id} id={project.id} tabIndex={-1} className="project-row">
            <div className="inline-image" data-enter=""><ProjectImage project={project} /></div>
            <div data-enter="">
              <div className="step-index" aria-hidden="true">{number(index + 1)} <span>/ {number(featuredProjects.length)}</span></div>
              <h3>
                <Link to={'/project/' + project.id} state={{ origin: { url: '/project', label: 'Project' } }}>
                  {project.title} <ArrowUpRightIcon aria-hidden />
                </Link>
              </h3>
              <ProjectInfo project={project} />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function ProjectDetail() {
  const { id } = useParams()
  const project = projects.find(item => item.id === id)
  if (!project) return <NotFound />

  return (
    <article className="page-width article project-detail">
      <BackLink section="Project" />
      <h1>{project.title}</h1>
      <ProjectImage project={project} />
      <ProjectInfo project={project} detail />
      <BackLink section="Project" list />
    </article>
  )
}

export function StoryList({ items, archive = false }: { items: Story[]; archive?: boolean }) {
  const location = useLocation()
  const listUrl = archive ? location.pathname + location.search : '/news'
  const Heading = archive ? 'h2' : 'h3'
  return (
    <ul className="stories">
      {items.map(story => (
        <li key={story.slug}>
          <Link id={(archive ? 'archive-' : 'story-') + story.slug}
            to={'/news/' + story.slug} state={{ origin: { url: listUrl, label: archive ? '전체 뉴스' : 'News' } }}>
            <DateLabel date={story.date} />
            <span>{story.category}</span>
            <Heading>{story.title}</Heading>
            <ArrowUpRightIcon aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function News() {
  return (
    <section id="news" tabIndex={-1} aria-labelledby="news-title" className="news">
      <div className="page-width inner">
        <div className="news-heading">
          <h2 id="news-title">News</h2>
          <More section="News" />
        </div>
        <StoryList items={featuredStories} />
      </div>
    </section>
  )
}

export function Apply() {
  return (
    <section id="apply" tabIndex={-1} aria-labelledby="apply-title">
      <div className="page-width apply-content">
        <h2 id="apply-title">Apply</h2>
        {applyUrl ? (
          <a href={applyUrl} target="_blank" rel="noopener noreferrer">
            네이버 폼으로 지원하기 <span className="sr-only">(새 창)</span><ArrowUpRightIcon aria-hidden />
          </a>
        ) : <p>현재는 모집 기간이 아닙니다.</p>}
      </div>
    </section>
  )
}

export function Article() {
  const { slug } = useParams()
  const { state } = useLocation()
  const index = stories.findIndex(item => item.slug === slug)
  const story = stories[index]
  const older = stories[index + 1]
  const newer = stories[index - 1]
  if (!story) return <NotFound />
  const related = projects.find(project => project.id === story.related)

  return (
    <article className="page-width article">
      <BackLink section="News" />
      <h1>{story.title}</h1>
      <DateLabel date={story.date} />
      <div className="prose">
        {story.paragraphs.map(text => <p key={text}>{text}</p>)}
      </div>
      {story.photos && <Gallery key={slug} photos={story.photos} label={story.title} />}
      {(story.source || related) && (
        <div className="links flex flex-wrap gap-x-8 gap-y-2">
          {story.source && story.sourceLabel && <Resource label={story.sourceLabel} url={story.source} />}
          {related && <Resource label={related.title}
            url={state?.origin?.url === '/project/' + related.id ? state.origin.url : projectPath(related.id)}
            origin={{ url: '/news/' + story.slug, label: '뉴스 기사' }} />}
        </div>
      )}
      <nav className="article-pager" aria-label="기사 탐색">
        {older && (
          <Link id="story-older" to={'/news/' + older.slug} replace={!!state?.origin} state={state}>
            <span><ArrowLeftIcon aria-hidden /> 이전 기사</span>
            {older.title}
          </Link>
        )}
        {newer && (
          <Link className="newer" id="story-newer" to={'/news/' + newer.slug} replace={!!state?.origin} state={state}>
            <span>다음 기사 <ArrowRightIcon aria-hidden /></span>
            {newer.title}
          </Link>
        )}
      </nav>
      <BackLink section="News" list />
    </article>
  )
}

export function People() {
  const { advisor, groups, photos, destinations, reviews } = people
  return (
    <section id="people" tabIndex={-1} aria-labelledby="people-title" className="page-width inner">
      <div className="people-heading">
        <h2 id="people-title" data-enter="">People</h2>
        <div className="destinations">
          <h3>진로 사례</h3>
          <ul>
            {destinations.map((place, index) =>
              <li key={place.image} data-enter="left" data-delay={100 * index}>
                <img src={'/images/' + place.image} alt={place.name} title={place.name} />
              </li>
            )}
          </ul>
        </div>
      </div>
      <Reviews reviews={reviews} />
      <div className="people-grid">
        <div className="team-image" data-enter="crop">
          <Gallery photos={photos} label="동아리 활동" />
        </div>
        <div className="roster">
          <section data-enter="">
            <h3>지도교수</h3>
            <p>{advisor.name} 교수</p>
            <Resource url={advisor.profile} label={advisor.lab} />
          </section>
          {groups.map((group, index) => (
            <section key={group.title} data-enter="" data-delay={60 * (index + 1)}>
              <h3><Resource label={group.title} url={group.link} origin={{ url: '/people', label: 'People' }} /></h3>
              <ul>
                {group.names.map(name => <li key={name}>{name}</li>)}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  )
}

export function NotFound() {
  return (
    <div className="page-width article">
      <h1>페이지를 찾을 수 없습니다.</h1>
      <Link className="resource" to="/">홈으로 돌아가기 <ArrowUpRightIcon aria-hidden /></Link>
    </div>
  )
}
