import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import IconSprite, { Ico } from '../../components/refonte/IconSprite'
import SiteHeader from '../../components/refonte/SiteHeader'
import SiteFooter from '../../components/refonte/SiteFooter'
import MobileTabBar from '../../components/refonte/MobileTabBar'
import BlackFridayBanner from '../../components/BlackFridayHero/BlackFridayBanner'
import { COURSE_ASSETS } from '../../content/courseAssets'
import { CATALOG_COURSES, packOffer, selectionQuote } from '../../content/courseMeta'
import Navbar from '../../components/Navbar/Navbar'
import { Checkout } from './PacksSingle'
import DuoPicker from './DuoPicker'
import { trackInitiateCheckout, trackViewContent } from '../../analytics/metaPixel'
import { CONSENT_EVENT } from '../../analytics/cookieConsent'

const ROW_COPY = {
  'layer-cake': {
    desktop: 'Apprenez à réaliser un layer cake stable, élégant et gourmand.',
    mobile: 'Construire, garnir et lisser un layer cake stable et élégant.',
  },
  'flower-cupcake': {
    desktop: 'Maîtrisez l’art du pochage floral et créez des cupcakes spectaculaires.',
    mobile: 'Pochage floral, harmonie des couleurs et composition d’un bouquet gourmand.',
  },
  'wedding-cake': {
    desktop: 'Réalisez une pièce montée élégante, stable et prête pour le transport.',
    mobile: 'Préparer une pièce élégante, stable et prête pour le transport.',
  },
  'bag-cake': {
    desktop: 'Sculptez et habillez un gâteau en forme de sac Birkin, jusqu’à l’effet cuir glossy.',
    mobile: 'Sac Birkin en gâteau : sculpture, effet croco, anses et finition glossy.',
  },
}

function DuoAudience() {
  useEffect(() => {
    const send = () => {
      const quote = selectionQuote(['layer-cake', 'flower-cupcake'])
      if (!quote) return
      trackViewContent({
        contentIds: ['pack-duo'],
        contentName: 'Pack Duo',
        contentCategory: 'pack',
        value: quote.price,
      })
    }
    send()
    window.addEventListener(CONSENT_EVENT, send)
    return () => window.removeEventListener(CONSENT_EVENT, send)
  }, [])
  return null
}

function CheckoutAudience({ ids, total }) {
  useEffect(() => {
    const send = () => trackInitiateCheckout({ contentIds: ids.split(','), value: total })
    send()
    window.addEventListener(CONSENT_EVENT, send)
    return () => window.removeEventListener(CONSENT_EVENT, send)
  }, [ids, total])
  return null
}

function courseItem(id) {
  const course = CATALOG_COURSES.find((item) => item.id === id)
  return { id: course.id, title: course.title, price: course.price }
}

function selectionOf(value, count) {
  const ids = [...new Set(String(value || '').split(','))]
    .filter((id) => CATALOG_COURSES.some((course) => course.id === id))
  return ids.length === count ? ids : null
}

export default function Packs() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [customer, setCustomer] = useState({ firstName: '', lastName: '', email: '', phone: '' })
  const offer = packOffer()
  const buy = params.get('acheter')
  const buyingPack = buy === 'trio'
  const buyingDuo = buy === 'duo'
  const buyingTrio = buy === 'trois'
  const buyingCourse = CATALOG_COURSES.find((course) => course.id === buy)
  const duoIds = buyingDuo ? selectionOf(params.get('formations'), 2) : null
  const trioIds = buyingTrio ? selectionOf(params.get('formations'), 3) : null
  const picking = (buyingDuo && !duoIds) || (buyingTrio && !trioIds)

  if (picking) {
    const limit = buyingTrio ? 3 : 2
    return (
      <div className="packs-page">
        <Navbar />
        <DuoAudience />
        <DuoPicker
          courses={CATALOG_COURSES}
          limit={limit}
          title={buyingTrio ? 'Pack Trio' : 'Pack Duo'}
          onBack={() => navigate('/packs')}
          onContinue={(ids) => navigate(`/packs?acheter=${buyingTrio ? 'trois' : 'duo'}&formations=${ids.join(',')}`)}
        />
      </div>
    )
  }

  if (buyingPack || buyingCourse || duoIds || trioIds) {
    const ids = trioIds || duoIds || (buyingPack ? offer.ids : [buyingCourse.id])
    const quote = selectionQuote(ids)
    const items = quote.courseIds.map(courseItem)
    return (
      <div className="packs-page">
        <Navbar />
        <CheckoutAudience ids={quote.courseIds.join(',')} total={quote.price} />
        <Checkout
          items={items}
          total={quote.price}
          offerNote={quote.blackFriday ? 'Offre de fin d’année, valable jusqu’au 31 décembre 2026.' : undefined}
          customer={customer}
          setCustomer={setCustomer}
          onBack={() => navigate(
            trioIds ? '/packs?acheter=trois'
              : duoIds ? '/packs?acheter=duo'
                : buyingCourse ? `/formations/${buyingCourse.slug}`
                  : '/packs',
          )}
        />
      </div>
    )
  }

  return (
    <div className={`bl page-f${offer.blackFriday ? ' has-bf' : ''}`}>
      <IconSprite />
      <SiteHeader variant="bar" />

      <BlackFridayBanner />
      <main className="f-main">
        <figure className="silk-tr only-d" aria-hidden="true">
          <img src={COURSE_ASSETS.decor.silk} alt="" width="412" height="416" />
        </figure>
        <div className="f-wrap">
          <nav className="crumbs" aria-label="Fil d’Ariane">
            <Link to="/">Accueil</Link><span>/</span><span>Nos formations</span>
          </nav>
          <h1 className="f-title">Nos formations</h1>
          <p className="f-sub">Des formations complètes pour développer votre talent <br className="only-d" />et créer des pâtisseries d’exception.</p>

          <div className="rows">
            {CATALOG_COURSES.map((course) => {
              const assets = COURSE_ASSETS[course.id]
              const copy = ROW_COPY[course.id]
              return (
                <article className="row" data-course={course.id} key={course.id}>
                  <figure className="ph">
                    <img src={assets.rowDesktop} alt={assets.alt} width="720" height="880" loading={course.id === 'layer-cake' ? 'eager' : 'lazy'} decoding="async" />
                  </figure>
                  <div className="row-body">
                    <h3 className={course.id === 'layer-cake' ? undefined : 'bx'}>{course.title}</h3>
                    <p className="desc">
                      <span className="only-d">{copy.desktop}</span>
                      <span className="only-m">{copy.mobile}</span>
                    </p>
                    <ul className="stack">
                      <li><Ico name="i-chapters" className={course.id === 'layer-cake' ? 'bx' : ''} />{course.chapterLabel}</li>
                      <li><Ico name="i-clock" className="bx" />{course.duration}</li>
                    </ul>
                    <div className="row-foot">
                      <p className="price">{course.priceLabel}</p>
                      <Link className="btn btn--bx only-d" to={`/formations/${course.slug}`}>
                        Voir la formation <Ico name="i-arrow" className="arr" />
                      </Link>
                      <Link className="round-btn only-m" to={`/formations/${course.slug}`} aria-label={`Voir la formation ${course.title}`}>
                        <span><Ico name="i-arrow" /></span>
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          <section className="pack2 only-d" aria-labelledby="pack-title">
            <h3 id="pack-title">{offer.title}</h3>
            <span className="rule" aria-hidden="true" />
            <figure className="tile t1 ph">
              <img src={COURSE_ASSETS.pack.tiles[0]} alt="Layer cake" width="721" height="879" loading="lazy" />
            </figure>
            <span className="petal" aria-hidden="true" />
            <figure className="tile t2 ph">
              <img src={COURSE_ASSETS.pack.tiles[1]} alt="Wedding cake" width="1440" height="1920" loading="lazy" />
            </figure>
            <figure className="tile t3 ph">
              <img src={COURSE_ASSETS.pack.tiles[2]} alt="Bouquet de cupcakes floraux" width="1320" height="1531" loading="lazy" />
            </figure>
            <ul className="list">
              {CATALOG_COURSES.map((course) => (
                <li key={course.id}><Ico name="i-check" />{course.title}</li>
              ))}
            </ul>
            <p className="p2price"><strong>{offer.priceLabel}</strong></p>
            <Link className="btn btn--champ" to="/formations/pack-complet">
              Découvrir le pack <Ico name="i-arrow" className="arr" />
            </Link>
          </section>

          <Link className="mpack only-m" to="/formations/pack-complet" aria-label={`${offer.title}, les 4 formations, ${offer.priceLabel}`}>
            <figure className="ph">
              <img src={COURSE_ASSETS.pack.mobile} alt="" width="296" height="308" loading="lazy" />
            </figure>
            <div className="mpack-body">
              <h3>Pack Intégral</h3>
              <p className="sub">Les 4 formations</p>
              <hr />
              <p className="mprice">
                <strong>{offer.priceLabel}</strong>
                <Ico name="i-chev" className="chev" />
              </p>
            </div>
          </Link>
        </div>
        <figure className="roses-bl only-d" aria-hidden="true">
          <img src={COURSE_ASSETS.decor.roses} alt="" width="408" height="288" loading="lazy" />
        </figure>
      </main>

      <SiteFooter />
      <MobileTabBar active="formations" />
    </div>
  )
}
