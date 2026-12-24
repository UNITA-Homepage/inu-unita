import { useLocation } from 'react-router-dom'
import { archivePath, pageSizes, projects, sampleMembers, sections, stories } from './content'

export const origin = 'https://inu-unita.vercel.app'
const club = '인천대학교 자율주행 및 로보틱스 동아리 UNITA'
const home = {
  title: 'UNITA | 인천대 자율주행 동아리',
  description: club + ' 공식 홈페이지. ROS 2 기반 자율주행차와 로봇팔 프로젝트, RoboRacer 대회 영상, 부원 후기와 모집 소식을 확인하세요.',
}

type Page = {
  title: string
  description: string
  photo?: { image: string; alt: string }
  headline?: string
  collection?: boolean
  noindex?: boolean
}

// One landing page with several scroll positions. Only its root belongs in the sitemap.
export const sectionPaths = sections.map(name => '/' + name.toLowerCase())
export const pages = new Map<string, Page>([['/', home]])
for (const section of ['news', 'project'] as const) {
  const news = section === 'news'
  const items = news ? stories : projects
  const size = pageSizes[section]
  const count = Math.max(1, Math.ceil(items.length / size))
  for (let page = 1; page <= count; page++) {
    const label = news ? '대회 및 교육 소식' : '자율주행 및 로봇팔 프로젝트'
    const titles = items.slice((page - 1) * size, page * size).map(item => item.title)
    pages.set(archivePath(section, page), {
      title: label + (page > 1 ? ' ' + page + '페이지' : '') + ' | UNITA',
      description: club + '의 ' + label + '. ' + titles.slice(0, 3).join(', '),
      collection: true,
    })
  }
}
pages.set('/members/all', {
  title: (sampleMembers ? '부원 프로필 예시' : '전체 부원') + ' | UNITA',
  description: club + '의 부원 소개와 관심 분야.',
  collection: true,
  noindex: sampleMembers,
})
pages.set('/footage/all', {
  title: '자율주행 및 로봇 시연 영상 | UNITA',
  description: club + '의 RoboRacer 대회 주행, ERP42 장애물 회피, 로봇팔 제어 영상 모음.',
  collection: true,
})
for (const story of stories) {
  pages.set('/news/' + story.slug, {
    title: story.title + ' | UNITA',
    headline: story.title,
    description: story.paragraphs[0],
    photo: story.photos?.[0],
  })
}
for (const project of projects) {
  pages.set('/project/' + project.id, {
    title: project.title + ' | UNITA',
    description: '인천대학교 UNITA의 ' + project.title + ' 프로젝트. ' + project.highlights.join(', '),
    photo: project,
  })
}

const organization = {
  '@type': 'Organization', '@id': origin + '/#club', name: 'UNITA',
  alternateName: [club, '인천대 자율주행 동아리 UNITA'],
  url: origin + '/', logo: origin + '/images/logo.webp',
}
const website = {
  '@type': 'WebSite', '@id': origin + '/#website', name: 'UNITA',
  alternateName: '인천대학교 UNITA', url: origin + '/', inLanguage: 'ko-KR',
  publisher: { '@id': organization['@id'] },
}

export function Seo() {
  const { pathname } = useLocation()
  const path = sectionPaths.includes(pathname) ? '/' : pathname
  const page = pages.get(path)
  if (!page) return (
    <>
      <title data-seo="">페이지를 찾을 수 없습니다 | UNITA</title>
      <meta data-seo="" name="robots" content="noindex" />
    </>
  )

  const { title, description, headline, photo } = page
  const url = origin + path
  const image = origin + '/images/' + (photo?.image ?? 'track') + '.webp'
  const structured = {
    '@context': 'https://schema.org',
    '@graph': [organization, website, {
      '@type': headline ? 'Article' : page.collection ? 'CollectionPage' : 'WebPage',
      name: title, url, description, inLanguage: 'ko-KR',
      isPartOf: { '@id': website['@id'] },
      publisher: { '@id': organization['@id'] },
      image: photo ? image : undefined,
      headline,
    }],
  }

  return (
    <>
      <title data-seo="">{title}</title>
      <meta data-seo="" name="description" content={description} />
      {page.noindex && <meta data-seo="" name="robots" content="noindex" />}
      <link data-seo="" rel="canonical" href={url} />
      <meta data-seo="" property="og:site_name" content="UNITA" />
      <meta data-seo="" property="og:locale" content="ko_KR" />
      <meta data-seo="" property="og:type" content={headline ? 'article' : 'website'} />
      <meta data-seo="" property="og:title" content={title} />
      <meta data-seo="" property="og:description" content={description} />
      <meta data-seo="" property="og:url" content={url} />
      <meta data-seo="" property="og:image" content={image} />
      <meta data-seo="" property="og:image:alt" content={photo?.alt ?? 'UNITA 자율주행 차량'} />
      <meta data-seo="" name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(structured).replace(/</g, '\\u003c'),
      }} />
    </>
  )
}
