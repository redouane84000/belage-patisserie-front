import { Link } from 'react-router-dom'
import IconSprite, { Ico } from '../../components/refonte/IconSprite'
import SiteHeader from '../../components/refonte/SiteHeader'
import SiteFooter from '../../components/refonte/SiteFooter'
import MobileTabBar from '../../components/refonte/MobileTabBar'
import BlackFridayBanner from '../../components/BlackFridayHero/BlackFridayBanner'
import SmartphoneVideoShowcase from '../../components/SmartphoneVideoShowcase/SmartphoneVideoShowcase'
import { COURSE_ASSETS } from '../../content/courseAssets'
import { CATALOG_COURSES, packOffer, selectionQuote } from '../../content/courseMeta'
import { promoVideos } from '../../content/promoVideos'
import { UPCOMING_COURSES } from '../../content/upcomingCourses'
import './home-reels.css'

const SHOWCASE_ORDER = ['flower-cupcake', 'layer-cake', 'wedding-cake', 'bag-cake']

const CARD_COPY = {
  'layer-cake': 'Apprenez à réaliser un layer cake stable, élégant et gourmand.',
  'flower-cupcake': 'Maîtrisez l’art du pochage floral et créez des cupcakes spectaculaires.',
  'wedding-cake': 'Réalisez une pièce montée élégante, stable et prête pour le transport.',
  'bag-cake': 'Sculptez un sac Birkin en gâteau, de l’intérieur jusqu’à l’effet cuir glossy.',
}

export default function Home() {
  const offer = packOffer()
  const duo = selectionQuote(['layer-cake', 'flower-cupcake'])
  const trio = selectionQuote(['layer-cake', 'flower-cupcake', 'wedding-cake'])
  const courses = SHOWCASE_ORDER.map((id) => CATALOG_COURSES.find((course) => course.id === id)).filter(Boolean)
  return (
    <div className={`bl page-home${offer.blackFriday ? ' has-bf' : ''}`}>
      <IconSprite />
      <SiteHeader variant="bar" />

      <main>
        <section className="reels reels--hero" aria-labelledby="reels-title">
          <div className="wrap reels-head">
            <p className="kicker">En vidéo</p>
            <h1 className="h2" id="reels-title">Nos créations <em>en&nbsp;mouvement</em></h1>
          </div>
          <SmartphoneVideoShowcase
            clips={promoVideos('home')}
            label="Extraits vidéo : Layer Cake, Flower Cupcake et Wedding Cake"
            tone="light"
            eager
          />
        </section>

        <section className="home-offers" id="formations" aria-labelledby="sec-title">
          <div className="wrap">
            <div className="home-offers__head">
              <p className="kicker">Nos formations</p>
              <h2 className="h2" id="sec-title">Des savoir-faire <em>uniques</em></h2>
            </div>

            <div className="home-offers__grid">
              {courses.map((course) => {
                const assets = COURSE_ASSETS[course.id]
                return (
                  <Link className="offer-card" data-course={course.id} to={`/formations/${course.slug}`} key={course.id}>
                    <figure className="ph">
                      <img src={assets.cardDesktop} alt="" width="721" height="879" loading="lazy" decoding="async" />
                    </figure>
                    <span className="offer-card__body">
                      <span className="offer-card__title">{course.title}</span>
                      <span className="offer-card__desc">{CARD_COPY[course.id]}</span>
                      <span className="offer-card__foot">
                        <span className="offer-card__price">{course.priceLabel}</span>
                        <span className="offer-card__go">Voir la formation <Ico name="i-arrow" /></span>
                      </span>
                    </span>
                  </Link>
                )
              })}
              {UPCOMING_COURSES.map((course) => (
                <Link className="offer-card offer-card--soon" to={`/formations/${course.slug}`} key={course.id}>
                  <figure className="ph">
                    <img src={course.photo} alt="" width="788" height="1024" loading="lazy" decoding="async" />
                  </figure>
                  <span className="offer-card__badge">Nouvelle formation à venir</span>
                  <span className="offer-card__body">
                    <span className="offer-card__title">{course.title}</span>
                    <span className="offer-card__desc">{course.lead}</span>
                    <span className="offer-card__foot">
                      <span className="offer-card__go">Découvrir le gâteau <Ico name="i-arrow" /></span>
                    </span>
                  </span>
                </Link>
              ))}
            </div>

            <div className="home-offers__packs">
              {duo && (
                <Link className="offer-pack" to="/packs?acheter=duo">
                  <span className="offer-pack__thumbs" aria-hidden="true">
                    <img src={COURSE_ASSETS['flower-cupcake'].cardDesktop} alt="" width="240" height="300" loading="lazy" decoding="async" />
                    <img src={COURSE_ASSETS['layer-cake'].cardDesktop} alt="" width="240" height="300" loading="lazy" decoding="async" />
                  </span>
                  <span className="offer-pack__text">
                    <span className="offer-pack__kicker">Deux formations au choix</span>
                    <span className="offer-pack__title">{duo.title}</span>
                    <span className="offer-pack__price">{duo.priceLabel}</span>
                  </span>
                  <Ico name="i-arrow" className="offer-pack__go" />
                </Link>
              )}
              <Link className="offer-pack" to="/formations/pack-trio">
                <span className="offer-pack__thumbs" aria-hidden="true">
                  <img src={COURSE_ASSETS['bag-cake'].cardDesktop} alt="" width="240" height="300" loading="lazy" decoding="async" />
                  <img src={COURSE_ASSETS['wedding-cake'].cardDesktop} alt="" width="240" height="300" loading="lazy" decoding="async" />
                  <img src={COURSE_ASSETS['flower-cupcake'].cardDesktop} alt="" width="240" height="300" loading="lazy" decoding="async" />
                </span>
                <span className="offer-pack__text">
                  <span className="offer-pack__kicker">Trois formations au choix</span>
                  <span className="offer-pack__title">{trio.title}</span>
                  <span className="offer-pack__price">{trio.priceLabel}</span>
                </span>
                <Ico name="i-arrow" className="offer-pack__go" />
              </Link>
              <Link className="offer-pack offer-pack--complet" to="/formations/pack-complet">
                <span className="offer-pack__thumbs" aria-hidden="true">
                  <img src={COURSE_ASSETS['wedding-cake'].cardDesktop} alt="" width="240" height="300" loading="lazy" decoding="async" />
                  <img src={COURSE_ASSETS['flower-cupcake'].cardDesktop} alt="" width="240" height="300" loading="lazy" decoding="async" />
                  <img src={COURSE_ASSETS['layer-cake'].cardDesktop} alt="" width="240" height="300" loading="lazy" decoding="async" />
                </span>
                <span className="offer-pack__text">
                  <span className="offer-pack__kicker">Les 4 formations</span>
                  <span className="offer-pack__title">{offer.title}</span>
                  <span className="offer-pack__price">{offer.priceLabel}</span>
                </span>
                <Ico name="i-arrow" className="offer-pack__go" />
              </Link>
            </div>
          </div>
        </section>

        <BlackFridayBanner />
        <section className="hero" aria-labelledby="hero-title">
          <figure className="hero-photo">
            <picture>
              <source
                media="(max-width:767px)"
                type="image/webp"
                srcSet={`${COURSE_ASSETS.home.heroMobileWebp} 576w`}
                sizes="100vw"
              />
              <source
                media="(max-width:767px)"
                srcSet={`${COURSE_ASSETS.home.heroMobile} 576w`}
                sizes="100vw"
              />
              <img
                src={COURSE_ASSETS.home.hero}
                alt="Gâteau floral crème, roses et détails dorés"
                width="1408"
                height="1392"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </figure>
          <span className="petal p1" aria-hidden="true" />
          <span className="petal p2" aria-hidden="true" />
          <span className="petal p3" aria-hidden="true" />

          <div className="hero-in">
            <p className="eyebrow">Formations en <span className="gold">ligne</span></p>
            <h2 className="h1" id="hero-title">
              <span className="only-d">
                <span className="ln"><span className="ivory">Pâtisserie</span></span>
                <span className="ln"><span className="gold">d’exception</span></span>
              </span>
              <span className="only-m m">Maîtrisez l’art de la pâtisserie créative</span>
            </h2>
            <p className="lead">
              <span className="only-d">Apprenez à créer des gâteaux élégants, raffinés et gourmands grâce à des formations complètes, accessibles à votre rythme.</span>
              <span className="only-m">Des formations complètes pour créer des gâteaux élégants, raffinés et gourmands, à votre rythme.</span>
            </p>
            <Link className="btn btn--champ hero-cta" to="/packs">
              Découvrir nos formations <Ico name="i-arrow" className="arr" />
            </Link>
          </div>

          <ul className="feats">
            <li><Ico name="i-pro" /><span>Formations<br />professionnelles</span></li>
            <li><Ico name="i-books" /><span>4 formations<br />complètes</span></li>
            <li><Ico name="i-clock" /><span>À votre<br />rythme</span></li>
          </ul>

          <svg className="wave" viewBox="0 0 1440 96" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 96V58C260 74 560 78 860 62S1290 22 1440 30v66z" fill="#F8EFE9" />
            <path d="M700 70C960 58 1180 30 1440 34" fill="none" stroke="rgba(226,190,140,.55)" strokeWidth="1.4" />
          </svg>
        </section>
      </main>

      <SiteFooter />
      <MobileTabBar active="home" />
    </div>
  )
}
