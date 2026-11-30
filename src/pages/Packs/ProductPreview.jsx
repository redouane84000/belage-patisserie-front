import { useId, useRef, useState } from 'react'
import { Ico } from '../../components/refonte/IconSprite'

export default function ProductPreview({ title, items }) {
  const dialogRef = useRef(null)
  const titleId = useId()
  const [open, setOpen] = useState(false)

  if (!items?.length) return null
  const several = items.length > 1

  function show() {
    setOpen(true)
    dialogRef.current?.showModal()
  }

  function close() {
    dialogRef.current?.close()
  }

  return (
    <>
      <button
        type="button"
        className={`lp-preview${several ? ' lp-preview--stack' : ''}`}
        onClick={show}
        aria-haspopup="dialog"
      >
        <span className="lp-preview__thumbs" aria-hidden="true">
          {items.map((item) => (
            <img key={item.src} src={item.thumb} alt="" width="240" height="300" decoding="async" />
          ))}
        </span>
        <span className="lp-preview__text">
          <strong>{title}</strong>
          <span>
            <Ico name="i-eye" />
            {several ? 'Voir les photos en grand' : 'Voir la photo en grand'}
          </span>
        </span>
      </button>

      <dialog
        ref={dialogRef}
        className="lp-zoom"
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
      >
        <div className="lp-zoom__panel">
          <p className="lp-zoom__title" id={titleId}>{title}</p>
          <button type="button" className="lp-zoom__close" onClick={close} aria-label="Fermer">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <div className={`lp-zoom__media${several ? ' lp-zoom__media--several' : ''}`}>
            {open && items.map((item) => (
              <figure key={item.src}>
                <img src={item.src} alt={item.alt} />
                {several && <figcaption>{item.label}</figcaption>}
              </figure>
            ))}
          </div>
        </div>
      </dialog>
    </>
  )
}
