import { Link } from 'react-router-dom'
import { Ico } from '../refonte/IconSprite'
import { COURSE_ASSETS } from '../../content/courseAssets'
import { packOffer, selectionQuote } from '../../content/courseMeta'
import './pack-offers.css'

const shot = (id) => COURSE_ASSETS[id].thumb || COURSE_ASSETS[id].cardDesktop

const CARDS = [
  {
    to: '/packs?acheter=duo',
    kicker: 'Deux formations au choix',
    title: 'Pack Duo',
    quote: () => selectionQuote(['layer-cake', 'flower-cupcake']),
    images: [shot('flower-cupcake'), shot('layer-cake')],
    layout: 'fan',
  },
  {
    to: '/formations/pack-trio',
    kicker: 'Trois formations au choix',
    title: 'Pack Trio',
    quote: () => selectionQuote(['layer-cake', 'flower-cupcake', 'wedding-cake']),
    images: [shot('flower-cupcake'), shot('wedding-cake'), shot('bag-cake')],
    layout: 'fan',
  },
  {
    to: '/formations/pack-complet',
    kicker: 'Les 4 formations',
    title: 'Pack Intégral',
    quote: () => packOffer(),
    images: [shot('layer-cake'), shot('flower-cupcake'), shot('wedding-cake'), shot('bag-cake')],
    layout: 'quad',
  },
]

export default function PackOffers() {
  return (
    <div className="pack-offers">
      {CARDS.map((card) => {
        const quote = card.quote()
        if (!quote) return null
        return (
          <Link className={`offer-pack${card.layout === 'quad' ? ' offer-pack--complet' : ''}`} to={card.to} key={card.title}>
            <span className={`offer-pack__thumbs${card.layout === 'quad' ? ' offer-pack__thumbs--quad' : ''}`} aria-hidden="true">
              {card.images.map((src) => (
                <img src={src} alt="" width="120" height="150" key={src} />
              ))}
            </span>
            <span className="offer-pack__text">
              <span className="offer-pack__kicker">{card.kicker}</span>
              <span className="offer-pack__title">{card.title}</span>
              <span className="offer-pack__price">{quote.priceLabel}</span>
            </span>
            <Ico name="i-arrow" className="offer-pack__go" />
          </Link>
        )
      })}
    </div>
  )
}

export function YearEndNote() {
  const offer = packOffer()
  if (!offer.blackFriday) return null
  return (
    <aside className="year-end">
      <p className="year-end__title">Offres de fin d’année</p>
      <p className="year-end__sub">Profitez de nos offres exclusives sur toutes nos formations jusqu’au 31 décembre.</p>
      <Link className="year-end__cta" to="/formations/pack-complet">
        Pack Intégral — 4 formations — {offer.priceLabel}
      </Link>
    </aside>
  )
}
