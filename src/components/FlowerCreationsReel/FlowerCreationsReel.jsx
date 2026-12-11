import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Ico } from '../refonte/IconSprite'
import { FLOWER_CREATIONS_REEL } from '../../content/flowerCreationsReel'
import './FlowerCreationsReel.css'

function smooth() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

function nearestIndex(track) {
  const slides = [...track.children]
  const left = track.scrollLeft
  let index = 0
  let best = Infinity
  slides.forEach((slide, item) => {
    const distance = Math.abs(slide.offsetLeft - left)
    if (distance < best) {
      best = distance
      index = item
    }
  })
  return index
}

export default function FlowerCreationsReel({ items = FLOWER_CREATIONS_REEL }) {
  const trackRef = useRef(null)
  const zoomTrackRef = useRef(null)
  const dialogRef = useRef(null)
  const titleId = useId()
  const openAt = useRef(0)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const [moved, setMoved] = useState(false)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return undefined
    const onScroll = () => {
      setActive(nearestIndex(track))
      if (track.scrollLeft > 12) setMoved(true)
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => track.removeEventListener('scroll', onScroll)
  }, [])

  useLayoutEffect(() => {
    const track = zoomTrackRef.current
    if (!open || !track) return undefined
    const slide = track.children[openAt.current]
    if (slide) track.scrollLeft = slide.offsetLeft
    return undefined
  }, [open])

  function go(index) {
    const track = trackRef.current
    const slide = track?.children[index]
    if (!track || !slide) return
    track.scrollTo({ left: slide.offsetLeft, behavior: smooth() })
  }

  function show(index) {
    openAt.current = index
    setOpen(true)
    dialogRef.current?.showModal()
  }

  function close() {
    dialogRef.current?.close()
  }

  return (
    <section className="lp-reel only-m" aria-labelledby={titleId}>
      <div className="lp-reel__head">
        <p className="kicker">Nos créations</p>
        <h2 className="lp-reel__title" id={titleId}>L’art du pochage floral</h2>
        <p className="lp-reel__lead">Découvrez l’univers floral de BEL’ÂGE.</p>
      </div>

      <div className="lp-reel__track" ref={trackRef}>
        {items.map((item, index) => (
          <button
            key={item.src}
            type="button"
            className="lp-reel__slide"
            onClick={() => show(index)}
            aria-label={`${item.alt}. Agrandir la photo`}
          >
            <img
              src={item.src}
              alt=""
              width={item.width}
              height={item.height}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
          </button>
        ))}
      </div>

      <div className="lp-reel__dots" role="tablist" aria-label="Photographies des créations">
        {items.map((item, index) => (
          <button
            key={item.src}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-label={`Photo ${index + 1} sur ${items.length}`}
            onClick={() => go(index)}
          />
        ))}
      </div>

      {!moved && (
        <p className="lp-reel__hint">
          Glissez pour découvrir
          <Ico name="i-arrow" />
        </p>
      )}

      <dialog
        ref={dialogRef}
        className="lp-reel__zoom"
        aria-label="Création Bel Âge en grand"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
      >
        <button type="button" className="lp-reel__close" onClick={close} aria-label="Fermer">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="lp-reel__zoom-track" ref={zoomTrackRef}>
          {open && items.map((item) => (
            <figure key={item.src}>
              <img src={item.src} alt={item.alt} width={item.width} height={item.height} />
            </figure>
          ))}
        </div>
      </dialog>
    </section>
  )
}
