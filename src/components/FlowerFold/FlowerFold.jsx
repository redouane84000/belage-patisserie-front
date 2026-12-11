import { useId, useState } from 'react'
import { Ico } from '../refonte/IconSprite'
import './FlowerFold.css'

export default function FlowerFold({ title, children, className = '' }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  return (
    <section className={`lp-fold${open ? ' is-open' : ''}${className ? ` ${className}` : ''}`}>
      <h2 className="lp-fold__heading">
        <button
          type="button"
          className="lp-fold__btn"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="lp-fold__title">{title}</span>
          <span className="lp-fold__side">
            <span className="lp-fold__hint">{open ? 'Replier' : 'Consulter'}</span>
            <Ico name="i-down" />
          </span>
        </button>
      </h2>
      <div className="lp-fold__panel" id={panelId} inert={!open}>
        <div className="lp-fold__clip">
          <div className="lp-fold__inner">{children}</div>
        </div>
      </div>
    </section>
  )
}
