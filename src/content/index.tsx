import news from './news.json'
import projectData from './projects.json'
import site from './site.json'

export { default as people } from './people.json'

type Photo = { image: string; alt: string }

export type Project = Photo & {
  id: string
  team: string
  title: string
  gallery?: Photo[]
  highlights: string[]
  links?: { label: string; url: string }[]
}

export type Story = {
  slug: string
  category: string
  date: string
  title: string
  paragraphs: string[]
  photos?: Photo[]
  source?: string
  sourceLabel?: string
  related?: string
}

export const projects: Project[] = projectData
export const teams: Record<string, string> = site.teams
export const stories: Story[] = [...news].sort((a, b) => b.date.localeCompare(a.date))

// Home selections are independent of archive order and article chronology.
export const featuredProjects = site.featuredProjects
  .map(id => projects.find(project => project.id === id))
  .filter((project): project is Project => Boolean(project))

const pins: string[] = site.pinnedNews
const pinned = pins.map(slug => stories.find(story => story.slug === slug))
  .filter((story): story is Story => Boolean(story))
export const featuredStories = [...pinned, ...stories.filter(story => !pins.includes(story.slug))].slice(0, site.newsLimit)

export function projectPath(id: string) {
  return featuredProjects.some(project => project.id === id) ? '/project#' + id : '/project/' + id
}

const form = site.applyUrl?.trim() ?? ''
export const applyUrl = form.startsWith('https://') ? form : ''

export function DateLabel({ date }: { date: string }) {
  return <time dateTime={date}>{date.replaceAll('-', '.')}</time>
}

export { default as footage } from './footage.json'
