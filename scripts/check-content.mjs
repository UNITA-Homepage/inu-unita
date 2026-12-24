import { existsSync, readFileSync } from 'node:fs'

const read = name => JSON.parse(readFileSync('src/content/' + name + '.json', 'utf8'))
const site = read('site')
const projects = read('projects')
const news = read('news')
const people = read('people')
const members = read('members')
const footage = read('footage')

function check(condition, message) {
  if (!condition) throw new Error(message)
}

function ids(items, field, file, reserved) {
  const used = new Set()
  for (const item of items) {
    const key = item[field]
    check(typeof key === 'string' && /^[a-z0-9-]+$/.test(key) && !reserved.includes(key),
      file + '에서 사용할 수 없는 ' + field + ' 값 ' + key)
    check(!used.has(key), file + '에서 중복된 ' + field + ' 값 ' + key)
    used.add(key)
  }
  return used
}

const sections = ['main', 'home', 'people', 'members', 'project', 'news', 'footage', 'apply']
const projectIds = ids(projects, 'id', 'projects.json', ['all', 'simulation', 'manipulation', ...sections])
const slugs = ids(news, 'slug', 'news.json', ['all'])
check(slugs.size, '홈의 최근 소식에 표시할 뉴스가 필요합니다.')
check(site.featuredProjects.length, 'site.json의 featuredProjects에 프로젝트를 선택하세요.')
check(Number.isInteger(site.newsLimit) && site.newsLimit > 0, 'newsLimit은 1 이상의 정수여야 합니다.')
check(site.pinnedNews.length <= site.newsLimit, 'pinnedNews 개수가 newsLimit을 넘습니다.')
for (const [name, allowed] of [['featuredProjects', projectIds], ['pinnedNews', slugs]]) {
  const items = site[name]
  check(new Set(items).size === items.length, 'site.json의 ' + name + '에 중복 항목이 있습니다.')
  for (const key of items) check(allowed.has(key), name + '에 등록한 항목을 찾을 수 없습니다. ' + key)
}

function https(value) {
  return URL.canParse(value) && new URL(value).protocol === 'https:'
}
const form = site.applyUrl?.trim()
check(!form || https(form), 'site.json의 applyUrl에는 https로 시작하는 설문 주소를 넣거나 비워 두세요.')

function photo(item, owner) {
  check(item.alt?.trim(), owner + ' 사진의 alt를 입력하세요.')
  check(existsSync('public/images/' + item.image + '.webp'), owner + ' 사진을 찾을 수 없습니다. ' + item.image)
}

function link(url, owner) {
  const valid = https(url) || (url.startsWith('/news/') && slugs.has(url.slice(6)))
  check(valid, owner + '에 연결한 주소를 확인하세요. ' + url)
}

for (const p of projects) {
  check(p.title?.trim() && p.highlights?.length, p.id + '의 제목과 작업 목록이 필요합니다.')
  check(site.teams[p.team], p.id + '의 팀을 site.json의 teams에서 찾을 수 없습니다.')
  for (const item of [p, ...(p.gallery ?? [])]) photo(item, p.id)
  for (const item of p.links ?? []) link(item.url, p.id)
}

for (const story of news) {
  const { slug, date, related, source, sourceLabel } = story
  check(story.title?.trim() && story.category?.trim() && story.paragraphs?.length, slug + '의 제목, 분류, 본문을 확인하세요.')
  const day = date.length === 7 ? date + '-01' : date
  check(/^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day))
    && new Date(day).toISOString().startsWith(day), slug + '의 날짜를 확인하세요. ' + date)
  check(!related || projectIds.has(related), slug + '의 관련 프로젝트를 찾을 수 없습니다. ' + related)
  check((!source && !sourceLabel) || (https(source) && sourceLabel?.trim()), slug + '의 출처 주소와 이름을 확인하세요.')
  for (const item of story.photos ?? []) photo(item, slug)
}

ids(people.reviews, 'id', 'people.json', [...sections, ...projectIds])
check(typeof members.sample === 'boolean' && members.groups?.length, 'members.json의 sample과 groups를 확인하세요.')
ids(members.groups, 'id', 'members.json', ['all'])
for (const group of members.groups) {
  check(group.title?.trim() && group.profiles?.length, group.id + '의 그룹 이름과 부원 명단을 확인하세요.')
}
const profiles = members.groups.flatMap(group => group.profiles)
ids(profiles, 'id', 'members.json', [])
for (const member of profiles) {
  const { id, name, department, interests, portrait } = member
  check(name?.trim() && department?.trim(), id + '의 이름과 학과를 입력하세요.')
  check(Array.isArray(interests) && interests.length && interests.every(topic => topic.trim())
    && new Set(interests).size === interests.length, id + '의 관심 분야를 확인하세요.')
  check(members.sample || !id.startsWith('sample-'), '공개 전에 예시 프로필을 삭제하세요. ' + id)
  if (portrait) check(existsSync('public/images/members/' + portrait), id + ' 부원 사진을 찾을 수 없습니다.')
}
ids(footage, 'id', 'footage.json', ['unita-driving'])
for (const clip of footage) {
  check(clip.title?.trim() && Number.isInteger(clip.seconds) && clip.seconds > 0, clip.id + '의 영상 제목과 재생 시간을 확인하세요.')
  check(existsSync('public/video/footage/' + clip.id + '.mp4'), clip.id + ' 영상을 찾을 수 없습니다.')
  check(existsSync('public/images/footage/' + clip.id + '.webp'), clip.id + ' 영상 표지를 찾을 수 없습니다.')
}
for (const place of people.destinations) {
  check(existsSync('public/images/' + place.image), place.name + ' 로고를 찾을 수 없습니다.')
}
for (const review of people.reviews) {
  check(existsSync('public/images/people/' + review.portrait), review.id + ' 인물 사진을 찾을 수 없습니다.')
}
for (const group of people.groups) link(group.link, group.title)
for (const item of people.photos) photo(item, 'People')
console.log('콘텐츠 검사 통과 | Members ' + profiles.length + '명, Project ' + projects.length + '개, News ' + news.length + '건, Footage ' + footage.length + '편')
