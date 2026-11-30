import { Link } from 'react-router-dom'
import IconSprite, { Ico } from '../../components/refonte/IconSprite'
import SiteHeader from '../../components/refonte/SiteHeader'
import SiteFooter from '../../components/refonte/SiteFooter'
import MobileTabBar from '../../components/refonte/MobileTabBar'
import BlackFridayBanner from '../../components/BlackFridayHero/BlackFridayBanner'
import SmartphoneVideoShowcase from '../../components/SmartphoneVideoShowcase/SmartphoneVideoShowcase'
import { COURSE_ASSETS } from '../../content/courseAssets'
import { CATALOG_COURSES, packOffer } from '../../content/courseMeta'
import { promoVideos } from '../../content/promoVideos'
import { UPCOMING_COURSES } from '../../content/upcomingCourses'
import './home-reels.css'

const CARD_COPY = {
  'layer-cake': 'Apprenez à réaliser un layer cake stable, élégant et gourmand.',
  'flower-cupcake': 'Maîtrisez l’art du pochage floral et créez des cupcakes spectaculaires.',
  'wedding-cake': 'Réalisez une pièce montée élégante, stable et prête pour le transport.',
}

export default function Home() {
  const offer = packOffer()
  return (
    <div className={`bl page-home${offer.blackFriday ? ' has-bf' : ''}`}>
      <IconSprite />
      <SiteHeader variant={offer.blackFriday ? 'bar' : 'overlay'} />

      <main>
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
            <h1 className="h1" id="hero-title">
              <span className="only-d">
                <span className="ln"><span className="ivory">Pâtisserie</span></span>
                <span className="ln"><span className="gold">d’exception</span></span>
              </span>
              <span className="only-m m">Maîtrisez l’art de la pâtisserie créative</span>
            </h1>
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
            <li><Ico name="i-books" /><span>3 formations<br />complètes</span></li>
            <li><Ico name="i-clock" /><span>À votre<br />rythme</span></li>
          </ul>

          <svg className="wave" viewBox="0 0 1440 96" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 96V58C260 74 560 78 860 62S1290 22 1440 30v66z" fill="#F8EFE9" />
            <path d="M700 70C960 58 1180 30 1440 34" fill="none" stroke="rgba(226,190,140,.55)" strokeWidth="1.4" />
          </svg>
        </section>

        <section className="reels" aria-labelledby="reels-title">
          <div className="wrap reels-head">
            <p className="kicker">En vidéo</p>
            <h2 className="h2" id="reels-title">Nos créations <em>en&nbsp;mouvement</em></h2>
          </div>
          <SmartphoneVideoShowcase
            clips={promoVideos('home')}
            label="Extraits vidéo : Layer Cake, Flower Cupcake et Wedding Cake"
            tone="light"
          />
          {UPCOMING_COURSES.map((course) => (
            <Link key={course.id} className="reels-new" to={`/formations/${course.slug}`}>
              <img src={course.thumb} alt="" width="240" height="300" loading="lazy" decoding="async" />
              <span className="reels-new__text">
                <em>Nouveau</em>
                <strong>La formation {course.title} arrive bientôt</strong>
                <span>Découvrir le gâteau <Ico name="i-arrow" /></span>
              </span>
            </Link>
          ))}
        </section>

        <section className="sec" id="formations" aria-labelledby="sec-title">
          <div className="wrap">
            <div className="sec-head">
              <div className="reveal">
                <p className="kicker">Nos formations</p>
                <h2 className="h2" id="sec-title">Des savoir-faire <em>uniques</em></h2>
              </div>
              <p className="sec-aside reveal">3 formations pour développer<br />votre créativité et votre expertise.</p>
            </div>

            <div className="cards">
              {CATALOG_COURSES.map((course) => {
                const assets = COURSE_ASSETS[course.id]
                return (
                  <article className="card" data-course={course.id} key={course.id}>
                    <figure className="ph">
                      <img src={assets.cardDesktop} alt={assets.alt} width="721" height="879" loading="lazy" decoding="async" />
                    </figure>
                    <span className="sheen" aria-hidden="true" />
                    <div className="card-body">
                      <h3>{course.title}</h3>
                      <p className="desc">{CARD_COPY[course.id]}</p>
                      <ul className="meta">
                        <li><Ico name="i-clock" className="i-bx" />{course.duration}</li>
                        <li><Ico name="i-chapters" className="i-gold" />{course.chapterLabel}</li>
                      </ul>
                      <div className="card-foot">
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
          </div>

          <div className="pack-zone">
            <div className="pack only-d">
              <figure className="ph">
                <img src={COURSE_ASSETS.pack.banner} alt="Layer cake aux fruits rouges" width="721" height="879" loading="lazy" />
              </figure>
              <span className="petal pp" aria-hidden="true" />
              <figure className="ph decor" aria-hidden="true">
                <img src={COURSE_ASSETS.pack.decor} alt="" width="332" height="512" loading="lazy" />
              </figure>
              <div className="pack-body">
                <h3>{offer.title}</h3>
                <p className="pack-desc">Accédez aux 3 formations et maîtrisez toutes les techniques de la pâtisserie moderne.</p>
                <ul className="meta">
                  <li><Ico name="i-books" />3 formations</li>
                  <li><Ico name="i-clock" />À votre rythme</li>
                </ul>
                <div className="pack-buy">
                  <p className="pack-price"><strong>{offer.priceLabel}</strong></p>
                  <Link className="btn btn--champ" to="/formations/pack-complet">
                    Découvrir le pack <Ico name="i-arrow" className="arr" />
                  </Link>
                </div>
              </div>
            </div>

            <Link className="mpack only-m" to="/packs?acheter=trio" aria-label={`${offer.title}, les 3 formations, ${offer.priceLabel}`}>
              <figure className="ph">
                <img src={COURSE_ASSETS.pack.mobile} alt="" width="296" height="308" loading="lazy" />
              </figure>
              <div className="mpack-body">
                <h3>Pack Complet</h3>
                <p className="sub">Les 3 formations</p>
                <hr />
                <p className="mprice">
                  <strong>{offer.priceLabel}</strong>
                  <Ico name="i-chev" className="chev" />
                </p>
              </div>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
      <MobileTabBar active="home" />
    </div>
  )
}
