import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import IconSprite, { Ico } from '../../components/refonte/IconSprite'
import SiteHeader from '../../components/refonte/SiteHeader'
import SiteFooter from '../../components/refonte/SiteFooter'
import MobileTabBar from '../../components/refonte/MobileTabBar'
import SmartphoneVideoShowcase from '../../components/SmartphoneVideoShowcase/SmartphoneVideoShowcase'
import { productLanding } from '../../content/productLandings'
import { trackAddToCart, trackViewContent } from '../../analytics/metaPixel'
import { CONSENT_EVENT } from '../../analytics/cookieConsent'
import { promoVideos } from '../../content/promoVideos'
import { BEL_AGE_SOCIAL } from '../../data/resources'
import ProductPreview from './ProductPreview'
import CreationsGallery from './CreationsGallery'
import './product-landing.css'

export default function TrainingProduct() {
  const { slug } = useParams()
  const page = productLanding(slug)
  const [open, setOpen] = useState(0)
  const [added, setAdded] = useState(false)
  const [ctaPassed, setCtaPassed] = useState(false)
  const ctaRef = useRef(null)

  useEffect(() => {
    const cta = ctaRef.current
    if (!cta) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      setCtaPassed(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    })
    observer.observe(cta)
    return () => observer.disconnect()
  }, [slug])

  useEffect(() => {
    const send = () => {
      const current = productLanding(slug)
      if (!current || current.price == null) return
      trackViewContent({
        contentIds: [current.id || slug],
        contentName: current.title,
        contentCategory: current.kind === 'upcoming' ? 'formation-a-venir' : current.kind === 'pack' ? 'pack' : 'formation',
        value: current.price,
      })
    }
    send()
    window.addEventListener(CONSENT_EVENT, send)
    return () => window.removeEventListener(CONSENT_EVENT, send)
  }, [slug])

  if (!page) return <Navigate to="/packs" replace />

  const upcoming = page.kind === 'upcoming'
  const clips = promoVideos(page.kind === 'pack' ? 'pack-complet' : page.slug)
  const taughtShots = page.kind === 'course' && page.gallery?.length
    ? page.gallery.slice(0, 1)
    : page.gallery

  function addToCart() {
    if (page.kind !== 'course') return
    const current = JSON.parse(localStorage.getItem('belage-training-cart') || '[]')
    localStorage.setItem('belage-training-cart', JSON.stringify([...new Set([...current, page.id])]))
    trackAddToCart({ id: page.id, name: page.title, value: page.price })
    setAdded(true)
  }

  return (
    <div className={`bl lp${upcoming ? '' : ' lp--buy'}`}>
      <IconSprite />
      <SiteHeader variant="bar" />

      <main>
        <section className={`lp-hero${clips ? ' lp-hero--phones' : ''}`} aria-labelledby="lp-title">
          <div className="lp-hero__copy">
            <nav className="lp-crumbs" aria-label="Fil d’Ariane">
              <Link to="/">Accueil</Link>
              <span>/</span>
              <Link to="/packs">Nos formations</Link>
              <span>/</span>
              <span>{page.title}</span>
            </nav>
            <p className="lp-eyebrow">{page.eyebrow}</p>
            <h1 id="lp-title">{page.title}</h1>
            <p className="lp-lead">{page.lead}</p>
            <ul className="lp-meta">
              {upcoming ? (
                <>
                  <li className="is-soon"><Ico name="i-clock" />Bientôt disponible</li>
                  <li><Ico name="i-cap" />Formation en ligne</li>
                </>
              ) : (
                <>
                  <li><Ico name="i-clock" />{page.duration}</li>
                  <li><Ico name="i-chapters" />{page.chapterLabel}</li>
                </>
              )}
            </ul>
            <p className="lp-price">
              <strong>{page.priceLabel}</strong>
              {upcoming && <em>à l’ouverture</em>}
            </p>
            <div className="lp-cta" ref={ctaRef}>
              {upcoming ? (
                <>
                  <Link className="btn btn--champ" to="/packs">
                    Voir les autres formations <Ico name="i-arrow" className="arr" />
                  </Link>
                  <a className="btn btn--login" href={BEL_AGE_SOCIAL.instagram} target="_blank" rel="noreferrer">
                    <Ico name="i-instagram" />Suivre sur Instagram
                  </a>
                </>
              ) : (
                <>
                  <Link className="btn btn--champ" to={page.checkout}>
                    Acheter la formation <Ico name="i-arrow" className="arr" />
                  </Link>
                  {page.kind === 'course' && (
                    <button className="btn btn--login" type="button" onClick={addToCart}>
                      {added ? 'Ajouté au panier' : 'Ajouter au panier'}
                    </button>
                  )}
                </>
              )}
            </div>
            <p className="lp-secure">
              {upcoming
                ? 'Pas encore en vente : l’achat ouvrira quand les vidéos du cours seront en ligne.'
                : 'Paiement sécurisé avec Stripe · Accès dans votre espace après validation'}
            </p>
            {page.preview && <ProductPreview key={slug} {...page.preview} />}
          </div>
          {clips ? (
            <SmartphoneVideoShowcase
              key={slug}
              className="lp-hero__phones"
              clips={clips}
              label={`Extraits vidéo : ${page.title}`}
              eager
            />
          ) : (
            <figure className="lp-hero__photo ph">
              <img src={page.photo || page.gallery[0]?.src} alt={page.alt || page.gallery[0]?.alt || page.title} width="1440" height="1920" />
            </figure>
          )}
        </section>

        {upcoming && (
          <section className="lp-sec" aria-labelledby="lp-soon">
            <div className="lp-wrap lp-wrap--narrow">
              <p className="kicker">{page.eyebrow}</p>
              <h2 className="h2" id="lp-soon">Bientôt disponible</h2>
              <p className="lp-soon">
                Le programme, la durée et le nombre de chapitres seront publiés à l’ouverture de la formation.
                Elle ne peut pas encore être achetée.
              </p>
            </div>
          </section>
        )}

        {page.outcomes?.length > 0 && (
          <section className="lp-sec" aria-labelledby="lp-learn">
            <div className="lp-wrap">
              <p className="kicker">La formation</p>
              <h2 className="h2" id="lp-learn">Ce que vous allez travailler</h2>
              <div className="lp-outcomes">
                {page.outcomes.map((item) => (
                  <article key={item}>
                    <Ico name="i-check" />
                    <p>{item}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {page.kind === 'course' && page.modules?.length > 0 && (
          <section className="lp-sec lp-sec--ivory" aria-labelledby="lp-program">
            <div className="lp-wrap">
              <p className="kicker">Programme</p>
              <h2 className="h2" id="lp-program">{page.chapterCount} {page.chapterUnit}</h2>
              <div className="lp-program">
                {page.modules.map((module, index) => {
                  const expanded = open === index
                  return (
                    <article key={module.title} className={expanded ? 'is-open' : undefined}>
                      <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? -1 : index)}>
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        <strong>{module.title}</strong>
                        {module.duration && <small>{module.duration}</small>}
                        <Ico name="i-down" />
                      </button>
                      {expanded && (
                        <div className="lp-module">
                          <p>{module.description}</p>
                          {module.ingredients?.length > 0 && (
                            <>
                              <h3>Ingrédients</h3>
                              <ul>{module.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
                            </>
                          )}
                          {module.materials?.length > 0 && (
                            <>
                              <h3>Matériel</h3>
                              <ul>{module.materials.map((item) => <li key={item}>{item}</li>)}</ul>
                            </>
                          )}
                          {module.tips?.length > 0 && (
                            <>
                              <h3>Conseils</h3>
                              <ul>{module.tips.map((item) => <li key={item}>{item}</li>)}</ul>
                            </>
                          )}
                          {module.commonMistakes?.length > 0 && (
                            <>
                              <h3>À éviter</h3>
                              <ul>{module.commonMistakes.map((item) => <li key={item}>{item}</li>)}</ul>
                            </>
                          )}
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {page.kind === 'pack' && (
          <section className="lp-sec lp-sec--ivory" aria-labelledby="lp-included">
            <div className="lp-wrap">
              <p className="kicker">Inclus</p>
              <h2 className="h2" id="lp-included">{page.includedHeading || 'Les quatre formations'}</h2>
              <div className="lp-pack-grid">
                {page.courses.map((course) => (
                  <article key={course.id}>
                    <h3>{course.title}</h3>
                    <p>{course.shortDescription}</p>
                    <ul>
                      <li>{course.chapterLabel}</li>
                      <li>{course.duration}</li>
                      <li>{course.priceLabel} à l’unité</li>
                    </ul>
                    <Link to={`/formations/${course.slug}`}>Voir la formation</Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {taughtShots?.length > 0 && (
          <section className="lp-sec" aria-labelledby="lp-gallery">
            <div className="lp-wrap">
              <p className="kicker">Réalisations</p>
              <h2 className="h2" id="lp-gallery">
                {upcoming ? 'Le gâteau que vous apprendrez à réaliser' : 'Le rendu enseigné'}
              </h2>
              <div className={`lp-gallery lp-gallery--${taughtShots.length}`}>
                {taughtShots.map((item) => (
                  <figure className="ph" key={item.src}>
                    <img src={item.src} alt={item.alt} loading="lazy" />
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {page.creations && <CreationsGallery key={slug} {...page.creations} />}

        {page.why?.length > 0 && (
          <section className="lp-sec lp-sec--ivory" aria-labelledby="lp-why">
            <div className="lp-wrap">
              <p className="kicker">Pourquoi cette formation</p>
              <h2 className="h2" id="lp-why">Ce que le programme permet</h2>
              <div className="lp-why">
                {page.why.map((item) => (
                  <article key={item.title}>
                    <Ico name={item.icon} />
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="lp-offer" aria-labelledby="lp-offer">
          <figure className="ph">
            <img src={page.photo || page.gallery[0]?.src} alt="" loading="lazy" />
          </figure>
          <div>
            <p className="lp-eyebrow">{page.eyebrow}</p>
            <h2 id="lp-offer">{page.title}</h2>
            <p>{page.shortDescription || page.lead}</p>
            <p className="lp-price">
              <strong>{page.priceLabel}</strong>
              {upcoming && <em>à l’ouverture</em>}
            </p>
            {upcoming ? (
              <Link className="btn btn--champ" to="/packs">
                Voir les formations <Ico name="i-arrow" className="arr" />
              </Link>
            ) : (
              <Link className="btn btn--champ" to={page.checkout}>
                Acheter maintenant <Ico name="i-arrow" className="arr" />
              </Link>
            )}
          </div>
        </section>

        <section className="lp-sec" aria-labelledby="lp-faq">
          <div className="lp-wrap lp-wrap--narrow">
            <p className="kicker">Questions</p>
            <h2 className="h2" id="lp-faq">Avant de commencer</h2>
            <div className="lp-faq">
              {page.faq.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      {!upcoming && (
        <>
          <div className="lp-sticky only-d">
            <span>{page.title} · {page.priceLabel}</span>
            <Link className="btn btn--bx" to={page.checkout}>Acheter</Link>
          </div>
          <div className={`lp-buybar only-m${ctaPassed ? ' is-shown' : ''}`} inert={!ctaPassed}>
            <p>
              <strong>{page.priceLabel}</strong>
              <span>{page.title}</span>
            </p>
            <Link className="btn btn--champ" to={page.checkout}>Acheter</Link>
          </div>
        </>
      )}

      <SiteFooter />
      <MobileTabBar active="formations" />
    </div>
  )
}
