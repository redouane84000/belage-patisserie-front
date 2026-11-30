import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './SmartphoneVideoShowcase.css'

const SLOTS = ['left', 'center', 'right']
const LAYERS = [1, 2, 3, 4]

// Which phones may start on their own: every phone, the central one only
// (3G), or none (reduced motion, data saver, 2G). A tap always plays all.
function autoplayScope() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'none'
  const connection = navigator.connection
  if (connection?.saveData || /2g/.test(connection?.effectiveType || '')) return 'none'
  if (connection?.effectiveType === '3g') return 'center'
  return 'all'
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  )
}

/**
 * Trois smartphones en volume (CSS 3D) qui diffusent des extraits verticaux.
 * clips : [gauche, centre, droite] — { src, poster, caption, to? }.
 * Les vidéos ne se chargent qu'à l'approche de la section, après le chargement
 * de la page, et s'arrêtent hors écran ou onglet masqué.
 */
export default function SmartphoneVideoShowcase({ clips, label, tone = 'dark', eager = false, className = '' }) {
  const rootRef = useRef(null)
  const videos = useRef([])
  const [scope, setScope] = useState(autoplayScope)
  const [paused, setPaused] = useState(false)
  const [near, setNear] = useState(false)
  const [inView, setInView] = useState(false)
  const [entered, setEntered] = useState(false)
  const [pageLoaded, setPageLoaded] = useState(() => document.readyState === 'complete')

  useEffect(() => {
    if (pageLoaded) return undefined
    const done = () => setPageLoaded(true)
    window.addEventListener('load', done, { once: true })
    return () => window.removeEventListener('load', done)
  }, [pageLoaded])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    let intersecting = false
    const sync = () => setInView(intersecting && !document.hidden)
    const nearby = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setNear(true)
      nearby.disconnect()
    }, { rootMargin: '600px 0px' })
    const watch = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting
      if (intersecting) setEntered(true)
      sync()
    }, { threshold: 0.2 })
    nearby.observe(root)
    watch.observe(root)
    document.addEventListener('visibilitychange', sync)
    return () => {
      nearby.disconnect()
      watch.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  const armed = near && pageLoaded
  const active = !paused && scope !== 'none'
  const running = armed && inView && active
  const plays = (index) => scope === 'all' || (scope === 'center' && index === 1)

  useEffect(() => {
    videos.current.forEach((video, index) => {
      if (!video) return
      const wanted = running && (scope === 'all' || (scope === 'center' && index === 1))
      if (!wanted) {
        video.pause()
        return
      }
      video.muted = true
      video.play()?.catch((error) => {
        if (error?.name === 'NotAllowedError') setPaused(true)
      })
    })
  }, [running, scope])

  function playAll() {
    setScope('all')
    setPaused(false)
    videos.current.forEach((video) => {
      if (!video?.getAttribute('src')) return
      video.muted = true
      video.play()?.catch(() => {})
    })
  }

  const classes = ['svs', `svs--${tone}`, entered && 'is-in', inView && 'is-visible', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={rootRef} className={classes} role="group" aria-label={label}>
      <div className="svs__stage">
        {clips.slice(0, 3).map((clip, index) => {
          const idle = paused || !plays(index)
          return (
            <figure key={`${clip.src}-${index}`} className={`svs__item svs__item--${SLOTS[index]}${idle ? ' is-idle' : ''}`}>
              <div className="svs__ground">
                <div className="svs__float">
                  <div className="svs__phone">
                    {LAYERS.map((layer) => (
                      <span key={layer} className="svs__layer" style={{ '--k': layer / (LAYERS.length + 1) }} aria-hidden="true" />
                    ))}
                    <span className="svs__side svs__side--l" aria-hidden="true">
                      <span className="svs__key" style={{ top: '13%', height: '6%' }} />
                      <span className="svs__key" style={{ top: '23%', height: '11%' }} />
                      <span className="svs__key" style={{ top: '37%', height: '11%' }} />
                    </span>
                    <span className="svs__side svs__side--r" aria-hidden="true">
                      <span className="svs__key" style={{ top: '27%', height: '16%' }} />
                    </span>
                    <span className="svs__side svs__side--t" aria-hidden="true" />
                    <span className="svs__side svs__side--b" aria-hidden="true" />
                    <div className="svs__body">
                      <span className="svs__btn svs__btn--l" style={{ top: '13%', height: '6%' }} aria-hidden="true" />
                      <span className="svs__btn svs__btn--l" style={{ top: '23%', height: '11%' }} aria-hidden="true" />
                      <span className="svs__btn svs__btn--l" style={{ top: '37%', height: '11%' }} aria-hidden="true" />
                      <span className="svs__btn svs__btn--r" style={{ top: '27%', height: '16%' }} aria-hidden="true" />
                      <div className="svs__bezel">
                        <div className="svs__screen" onClick={() => (idle ? playAll() : setPaused(true))}>
                          <video
                            ref={(element) => {
                              videos.current[index] = element
                            }}
                            className="svs__video"
                            src={armed ? clip.src : undefined}
                            poster={eager || near ? clip.poster : undefined}
                            preload={armed && active && plays(index) ? 'auto' : 'none'}
                            width="480"
                            height="854"
                            muted
                            loop
                            playsInline
                            aria-hidden="true"
                            tabIndex={-1}
                          />
                          <span className="svs__sheen" aria-hidden="true" />
                          <span className="svs__glare" aria-hidden="true" />
                          <span className="svs__play" aria-hidden="true" />
                        </div>
                        <span className="svs__island" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                </div>
                <span className="svs__floor" aria-hidden="true" />
              </div>
              {clip.caption && (
                <figcaption className="svs__caption">
                  {clip.to ? (
                    <Link to={clip.to}>
                      {clip.caption}
                      <Arrow />
                    </Link>
                  ) : clip.caption}
                </figcaption>
              )}
            </figure>
          )
        })}
      </div>
      <button
        type="button"
        className="svs__toggle"
        onClick={() => (active ? setPaused(true) : playAll())}
        aria-label={active ? 'Mettre les vidéos en pause' : 'Lire les vidéos'}
      >
        <span className={`svs__toggle-icon${active ? ' is-pause' : ''}`} aria-hidden="true" />
        {active ? 'Pause' : 'Lecture'}
      </button>
    </div>
  )
}
