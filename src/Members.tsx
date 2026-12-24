import { useState } from 'react'
import { MagnifyingGlassIcon } from '@phosphor-icons/react/dist/csr/MagnifyingGlass'
import { ArchiveHeading } from './BackLink'
import { CardRail } from './CardRail'
import { More } from './Pages'
import { memberGroups, sampleMembers, type Member } from './content'

function Profile({ member }: { member: Member }) {
  return (
    <li className="member-profile">
      <div className="member-portrait">
        {member.portrait ? (
          <div className="member-photo">
            <img src={'/images/members/' + member.portrait} alt="" width="360" height="480"
              loading="lazy" style={{
                objectPosition: member.portraitPosition,
                scale: member.portraitScale,
                transformOrigin: member.portraitOrigin,
              }} />
          </div>
        ) : <span className="member-mark" aria-hidden />}
      </div>
      <div>
        <strong>{member.name}</strong>
        {member.role && <p>{member.role}</p>}
        {member.affiliation && <p>{member.affiliation}</p>}
        <dl>
          <dt>학과</dt>
          <dd>{member.department}</dd>
          <dt>관심 분야</dt>
          <dd>{member.interests.map((topic, i) => (
            <span key={topic}>{topic}{i < member.interests.length - 1 && ', '}</span>
          ))}</dd>
        </dl>
      </div>
    </li>
  )
}

function GroupFilter({ active, onChange, includeAll }: {
  active: string
  onChange: (group: string) => void
  includeAll?: boolean
}) {
  const options = includeAll ? [{ id: 'all', label: '전체' }, ...memberGroups] : memberGroups
  return (
    <div className="member-filter" role="group" aria-label="부원 분류">
      {options.map(({ id, label }) => (
        <button type="button" key={id} aria-pressed={active === id} onClick={() => onChange(id)}>
          {label}
        </button>
      ))}
    </div>
  )
}

export function Members() {
  const [active, setActive] = useState(memberGroups[0].id)
  const group = memberGroups.find(group => group.id === active)!
  return (
    <section id="members" tabIndex={-1} aria-labelledby="members-title">
      <div className="page-width" data-nosnippet={sampleMembers ? '' : undefined}>
        <div className="news-heading">
          <h2 id="members-title" data-enter="">Members</h2>
          {sampleMembers && <p className="sample-label">예시 프로필</p>}
          <More section="Members" />
        </div>
        <div data-enter="">
          <GroupFilter active={active} onChange={setActive} />
          <CardRail key={group.id} className="profiles" label="부원" byPage>
            {group.profiles.map(member => <Profile key={member.id} member={member} />)}
          </CardRail>
        </div>
      </div>
    </section>
  )
}

const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, '')

export function MembersArchive() {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('all')
  const term = normalize(query)
  const results = memberGroups
    .filter(group => active === 'all' || group.id === active)
    .map(group => ({
      ...group,
      profiles: group.profiles.filter(member =>
        [member.name, member.department, member.affiliation, member.role, ...member.interests]
          .some(value => value && normalize(value).includes(term))),
    }))
    .filter(group => group.profiles.length)
  const count = results.reduce((sum, group) => sum + group.profiles.length, 0)

  return (
    <section className="archive page-width" aria-labelledby="archive-title">
      <ArchiveHeading section="Members" title="전체 부원" />
      <div className="member-toolbar">
        <GroupFilter active={active} onChange={setActive} includeAll />
        <label>
          <MagnifyingGlassIcon aria-hidden />
          <input type="search" placeholder="이름, 학과, 관심 분야" aria-label="이름, 학과, 관심 분야로 부원 검색"
            value={query} onChange={event => setQuery(event.target.value)} />
        </label>
      </div>
      <p className="sr-only" role="status">{sampleMembers && '예시 프로필 '}{count}명</p>
      {results.map(group => (
        <section className="member-group" key={group.id} aria-labelledby={'group-' + group.id}>
          <h2 id={'group-' + group.id}>{group.title} <span>{group.profiles.length}명</span></h2>
          <ul className="profiles member-grid">
            {group.profiles.map(member => <Profile key={member.id} member={member} />)}
          </ul>
        </section>
      ))}
      {!count && (
        <div className="member-empty">
          <p>검색 결과가 없습니다.</p>
          <button type="button" className="resource" onClick={() => { setQuery(''); setActive('all') }}>전체 보기</button>
        </div>
      )}
    </section>
  )
}
