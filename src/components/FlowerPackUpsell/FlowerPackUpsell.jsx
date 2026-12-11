import { Link } from 'react-router-dom'
import { COURSE_ASSETS } from '../../content/courseAssets'
import { CATALOG_COURSES, euro, selectionQuote } from '../../content/courseMeta'
import './FlowerPackUpsell.css'

const FLOWER_ID = 'flower-cupcake'

const OFFERS = [
  {
    title: 'Pack Duo',
    size: 2,
    to: '/packs?acheter=duo',
    imageIds: ['flower-cupcake', 'layer-cake'],
  },
  {
    title: 'Pack Trio',
    size: 3,
    to: '/formations/pack-trio',
    imageIds: ['flower-cupcake', 'layer-cake', 'wedding-cake'],
  },
]

function combinations(size) {
  const others = CATALOG_COURSES.map((course) => course.id).filter((id) => id !== FLOWER_ID)
  const need = size - 1
  const sets = []
  const walk = (start, picked) => {
    if (picked.length === need) {
      sets.push([FLOWER_ID, ...picked])
      return
    }
    for (let index = start; index < others.length; index += 1) {
      walk(index + 1, [...picked, others[index]])
    }
  }
  if (need >= 0 && need <= others.length) walk(0, [])
  return sets
}

const cents = (value) => Math.round(Number(value) * 100)

function moneyRange(minCents, maxCents) {
  const min = euro(minCents / 100)
  const max = euro(maxCents / 100)
  return minCents === maxCents ? min : `${min} – ${max}`
}

function packCard(offer) {
  const sets = combinations(offer.size)
  const quote = sets.length ? selectionQuote(sets[0]) : null
  if (!quote) return null
  const priceById = Object.fromEntries(CATALOG_COURSES.map((course) => [course.id, cents(course.price)]))
  const unitTotals = sets.map((ids) => ids.reduce((sum, id) => sum + (priceById[id] || 0), 0))
  const minUnit = Math.min(...unitTotals)
  const maxUnit = Math.max(...unitTotals)
  const packCents = cents(quote.price)
  const minSave = minUnit - packCents
  const maxSave = maxUnit - packCents
  const promo = Boolean(quote.blackFriday)
  return {
    ...offer,
    images: offer.imageIds.map((id) => COURSE_ASSETS[id].thumb || COURSE_ASSETS[id].product),
    countLabel: `${offer.size} formations au choix`,
    priceLabel: quote.priceLabel,
    crossedLabel: promo && minSave > 0 ? moneyRange(minUnit, maxUnit) : null,
    savingLabel: minSave > 0
      ? (minSave === maxSave
        ? `${euro(minSave / 100)} de moins qu’à l’unité`
        : `De ${euro(minSave / 100)} à ${euro(maxSave / 100)} de moins qu’à l’unité`)
      : null,
  }
}

export default function FlowerPackUpsell() {
  const cards = OFFERS.map(packCard).filter(Boolean)
  if (!cards.length) return null
  return (
    <section className="lp-upsell only-m" aria-labelledby="lp-upsell-title">
      <h2 id="lp-upsell-title">Envie d’aller plus loin ?</h2>
      <p className="lp-upsell__sub">Découvrez nos packs de formations et développez votre savoir-faire à un prix plus avantageux.</p>
      <p className="lp-upsell__fit">
        Flower Cupcake peut faire partie du Pack Duo comme du Pack Trio. Vous la choisissez parmi les {CATALOG_COURSES.length} formations.
      </p>
      <div className="lp-upsell__grid">
        {cards.map((card) => (
          <article className="lp-upsell__card" key={card.title}>
            <ul className="lp-upsell__shots">
              {card.images.map((src) => (
                <li key={src}>
                  <img src={src} alt="" width="88" height="110" />
                </li>
              ))}
            </ul>
            <h3>{card.title}</h3>
            <p className="lp-upsell__count">{card.countLabel}</p>
            <p className="lp-upsell__price">{card.priceLabel}</p>
            {card.crossedLabel && (
              <p className="lp-upsell__was">
                <span className="lp-upsell__sr">Prix à l’unité, selon les formations choisies : </span>
                <s>{card.crossedLabel}</s>
              </p>
            )}
            {card.savingLabel && <p className="lp-upsell__save">{card.savingLabel}</p>}
            <Link className="lp-upsell__btn" to={card.to}>Découvrir le pack</Link>
          </article>
        ))}
      </div>
    </section>
  )
}
