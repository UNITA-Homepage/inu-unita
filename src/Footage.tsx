import { Link, useLocation } from 'react-router-dom'
import { PlayIcon } from '@phosphor-icons/react/dist/csr/Play'
import { CardRail } from './CardRail'
import { More } from './Pages'
import { ArchiveHeading } from './BackLink'
import { footage } from './content'

function Clips({ archive = false }: { archive?: boolean }) {
  const { key } = useLocation()
  const clips = footage.map(clip => (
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
  ))
  return archive ? <ul className="clips clip-grid">{clips}</ul>
    : <CardRail className="clips clip-rail" label="영상">{clips}</CardRail>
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
    <section className="archive page-width" aria-labelledby="archive-title">
      <ArchiveHeading section="Footage" title="전체 영상" />
      <Clips archive />
    </section>
  )
}
