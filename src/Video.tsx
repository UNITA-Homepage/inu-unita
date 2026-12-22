import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { XIcon } from '@phosphor-icons/react/dist/csr/X'
import { footage } from './content'

export function Video() {
  const ref = useRef<HTMLDialogElement>(null)
  const { pathname, state, search } = useLocation()
  const navigate = useNavigate()
  const id = new URLSearchParams(search).get('video')
  const highlight = pathname === '/' && id === 'unita-driving'
  const clip = pathname === '/footage' || pathname === '/footage/all'
    ? footage.find(item => item.id === id) : undefined

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [highlight, clip])

  if (!clip && !highlight) return null
  const close = () => state?.videoFrom ? navigate(-1) : navigate(pathname, { replace: true })
  return (
    <dialog
      className={clip?.portrait ? 'player vertical' : 'player'}
      ref={ref}
      aria-labelledby="player-title"
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}
    >
      <div>
        <div className="flex items-center justify-between gap-4">
          <h2 id="player-title">{clip?.title ?? 'UNITA 주행 하이라이트'}</h2>
          <button type="button" aria-label="영상 닫기" onClick={close}>
            <XIcon size={26} aria-hidden />
          </button>
        </div>
        <video key={id} src={clip ? '/video/footage/' + clip.id + '.mp4' : '/video/unita-driving.mp4'}
          poster={clip ? '/images/footage/' + clip.id + '.webp' : '/images/demo.webp'} controls autoPlay playsInline>
          {highlight && <track kind="captions" src="/video/unita-driving.ko.vtt" srcLang="ko" label="한국어" />}
        </video>
      </div>
    </dialog>
  )
}
