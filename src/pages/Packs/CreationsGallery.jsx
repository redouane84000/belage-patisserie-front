import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Ico } from '../../components/refonte/IconSprite'

function scrollBehavior() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

export default function CreationsGallery({ title, accent, lead, note, items }) {
  const trackRef = useRef(null)
  const progressRef = useRef(null)
  const dialogRef = useRef(null)
  const sliderRef = useRef(null)
  const titleId = useId()
  const [edges, setEdges] = useState({ start: true, end: true })
  const [open, setOpen] = useState(false)
  const [start, setStart] = useState(0)
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return undefined
    const update = () => {
      const { scrollLeft, scrollWidth, clientWidth } = track
      const atStart = scrollLeft <= 4
      const atEnd = scrollLeft + clientWidth >= scrollWidth - 4
      progressRef.current?.style.setProperty('--seen', String(Math.min(1, (scrollLeft + clientWidth) / scrollWidth)))
      setEdges((prev) => (prev.start === atStart && prev.end === atEnd ? prev : { start: atStart, end: atEnd }))
    }
    const observer = new ResizeObserver(update)
    observer.observe(track)
    track.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      track.removeEventListener('scroll', update)
    }
  }, [])

  useLayoutEffect(() => {
    const slider = sliderRef.current
    if (open && slider) slider.scrollLeft = start * slider.clientWidth
  }, [open, start])

  if (!items?.length) return null
  const several = items.length > 1
  const scrollable = !(edges.start && edges.end)

  function slideTrack(direction) {
    const track = trackRef.current
    track?.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: scrollBehavior() })
  }

  function show(index) {
    setStart(index)
    setCurrent(index)
    setOpen(true)
    dialogRef.current?.showModal()
  }

  function close() {
    dialogRef.current?.close()
  }

  function go(index) {
    const slider = sliderRef.current
    if (!slider || index < 0 || index >= items.length) return
    slider.scrollTo({ left: index * slider.clientWidth, behavior: scrollBehavior() })
  }

  function onDialogKeyDown(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    go(current + (event.key === 'ArrowRight' ? 1 : -1))
  }

  return (
    <section className={`lp-sec lp-creations${scrollable ? ' is-scrollable' : ''}`} aria-labelledby="lp-creations">
      <div className="lp-wrap lp-creations__head">
        <p className="kicker">Nos créations</p>
        <h2 className="h2" id="lp-creations">
          {title} <em>{accent}</em>
        </h2>
        <p className="lp-creations__lead">
          {lead}{' '}
          <span className="only-m">Touchez {several ? 'une' : 'la'} photo pour l’agrandir.</span>
          <span className="only-d">Cliquez sur {several ? 'une' : 'la'} photo pour l’agrandir.</span>
        </p>
      </div>

      <ul className={`lp-creations__track${several ? '' : ' is-single'}`} ref={trackRef}>
        {items.map((item, index) => (
          <li key={item.src}>
            <button
              type="button"
              className="lp-creation"
              onClick={() => show(index)}
              aria-label={`${item.caption} : agrandir la photo`}
            >
              <span className="lp-creation__frame">
                <img src={item.src} alt="" width={item.width} height={item.height} loading="lazy" decoding="async" />
              </span>
              <span className="lp-creation__caption">
                {item.tag && <small>{item.tag}</small>}
                {item.caption}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="lp-creations__foot">
        <button
          type="button"
          className="lp-creations__arrow lp-creations__arrow--prev"
          onClick={() => slideTrack(-1)}
          disabled={edges.start}
          aria-label="Photos précédentes"
        >
          <Ico name="i-chev" />
        </button>
        <span className="lp-creations__progress" ref={progressRef} aria-hidden="true"><i /></span>
        <button
          type="button"
          className="lp-creations__arrow"
          onClick={() => slideTrack(1)}
          disabled={edges.end}
          aria-label="Photos suivantes"
        >
          <Ico name="i-chev" />
        </button>
      </div>

      <p className="lp-wrap lp-creations__note">{note}</p>

      <dialog
        ref={dialogRef}
        className="lp-zoom lp-zoom--slider"
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onKeyDown={several ? onDialogKeyDown : undefined}
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
      >
        <div className="lp-zoom__panel">
          <p className="lp-zoom__title" id={titleId}>Nos créations</p>
          <button type="button" className="lp-zoom__close" onClick={close} aria-label="Fermer">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          {open && (
            <div
              className="lp-slider"
              ref={sliderRef}
              onScroll={(event) => setCurrent(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
            >
              {items.map((item) => (
                <figure key={item.src}>
                  <img src={item.src} alt={item.alt} width={item.width} height={item.height} />
                  <figcaption>
                    {item.tag && <small>{item.tag}</small>}
                    {item.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
          {several && (
            <div className="lp-slider__bar">
              <button
                type="button"
                className="lp-slider__btn lp-slider__btn--prev"
                onClick={() => go(current - 1)}
                disabled={current === 0}
                aria-label="Photo précédente"
              >
                <Ico name="i-chev" />
              </button>
              <span aria-live="polite">{current + 1} / {items.length}</span>
              <button
                type="button"
                className="lp-slider__btn"
                onClick={() => go(current + 1)}
                disabled={current === items.length - 1}
                aria-label="Photo suivante"
              >
                <Ico name="i-chev" />
              </button>
            </div>
          )}
        </div>
      </dialog>
    </section>
  )
}
