import { useState } from 'react'
import { ChevronLeft, Check } from 'lucide-react'
import { COURSE_ASSETS } from '../../content/courseAssets'
import { selectionQuote } from '../../content/courseMeta'
import './DuoPicker.css'

export default function DuoPicker({ courses, limit = 2, title = 'Pack Duo', onBack, onContinue }) {
  const [selected, setSelected] = useState([])
  const quote = selected.length === limit ? selectionQuote(selected) : null

  function toggle(id) {
    setSelected((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id)
      if (current.length < limit) return [...current, id]
      return [...current.slice(1), id]
    })
  }

  return (
    <main className="training-store">
      <section className="training-checkout training-checkout--premium duo-picker">
        <button className="training-back" type="button" onClick={onBack}>
          <ChevronLeft size={17} /> Retour aux formations
        </button>
        <ol className="training-steps">
          <li className="is-current">Formations</li>
          <li>Informations</li>
          <li>Paiement</li>
        </ol>
        <div className="duo-picker__panel">
          <p>{title}{quote?.blackFriday ? ' · Fin d’année' : ''}</p>
          <h1>{limit === 2 ? 'Choisissez vos deux formations' : 'Choisissez vos trois formations'}</h1>
          <span>{limit === 2 ? 'Les deux formations choisies partent ensemble. Vous pouvez en remplacer une d’un seul appui.' : 'Les trois formations choisies partent ensemble. Vous pouvez en remplacer une d’un seul appui.'}</span>
          <div className="duo-picker__grid">
            {courses.map((course) => {
              const on = selected.includes(course.id)
              return (
                <button
                  key={course.id}
                  type="button"
                  className={on ? 'is-selected' : ''}
                  aria-pressed={on}
                  onClick={() => toggle(course.id)}
                >
                  <span className="duo-picker__photo">
                    <img src={COURSE_ASSETS[course.id].product} alt="" />
                    {on && <i aria-hidden="true"><Check size={16} /></i>}
                  </span>
                  <strong>{course.title}</strong>
                  <em>{course.priceLabel}</em>
                </button>
              )
            })}
          </div>
          <div className="duo-picker__bar">
            <p>
              {quote
                ? quote.priceLabel
                : `Sélectionnez ${limit} formations`}
            </p>
            <button type="button" disabled={!quote} onClick={() => onContinue(quote.courseIds)}>
              Continuer
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
