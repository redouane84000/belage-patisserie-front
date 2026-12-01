import { useLayoutEffect, useRef } from "react";
import "./BlackFridayHero.css";
import { mountBlackFridayHero } from "./blackFridayEngine.js";

import bowImg from "./assets/img/bfh-bow.webp";
import cakeImg from "./assets/img/bfh-layer-cake.webp";
import cupcakesImg from "./assets/img/bfh-cupcakes.webp";
import weddingImg from "./assets/img/bfh-wedding-cake.webp";
import photoLayerCake from "./assets/img/bfh-photo-layer-cake.webp";
import photoCupcake from "./assets/img/bfh-photo-cupcake.webp";
import photoWeddingCake from "./assets/img/bfh-photo-wedding-cake.webp";

/**
 * Bannière promotionnelle de fin d’année — haut de page.
 *
 * Aucune dépendance : WebGL natif (soie + particules + titre or), Web Animations API
 * pour la chorégraphie. Toute la logique commerciale reste dans tes handlers :
 * passe tes liens ou tes fonctions existantes via les props ci-dessous.
 */
export default function BlackFridayHero({
  deadline = "2027-01-01T00:00:00+01:00",
  deadlineLabel = "31 décembre 2026",
  deadlineDay = "jeudi",
  duoHref = "#pack-duo",
  trioHref = "#pack-trio",
  onDuoClick,
  onTrioClick,
}) {
  const rootRef = useRef(null);

  // useLayoutEffect: the intro's first frame is applied before the browser paints → no flash.
  useLayoutEffect(() => {
    if (!rootRef.current) return undefined;
    return mountBlackFridayHero(rootRef.current, { deadline });
  }, [deadline]);

  return (
    <section ref={rootRef} className="bfh" aria-labelledby="bfh-title" data-intro="off">
      <GoldDefs />

      {/* ---------------- background stack ---------------- */}
      <div className="bfh-bg" aria-hidden="true">
        <div className="bfh-bg__fallback" />
        <canvas className="bfh-bg__silk" />
        <div className="bfh-bg__grain" />
        <div className="bfh-bg__vignette" />
      </div>

      {/* ---------------- promo marquee ---------------- */}
      <div className="bfh-marquee" role="note" aria-label="Offres de fin d’année : 2 formations au choix à 99 €, 3 formations au choix à 119 €, Pack Intégral à 159 €, du 1er au 31 décembre 2026">
        <div className="bfh-marquee__track" aria-hidden="true">
          {[0, 1].map((g) => (
            <div className="bfh-marquee__group" key={g}>
              {[0, 1, 2, 3, 4].map((i) => (
                <MarqueeRun key={i} />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="bfh-frame">
        {/* ---------------- decor (parallax layers) ---------------- */}
        <div className="bfh-deco" aria-hidden="true">
          <div className="bfh-layer" data-depth="0.32">
            <img className="bfh-pastry bfh-pastry--cupcakes" src={cupcakesImg} alt="" width="620" height="596" decoding="async" />
          </div>
          <div className="bfh-layer" data-depth="0.44">
            <img className="bfh-pastry bfh-pastry--wedding" src={weddingImg} alt="" width="430" height="1036" decoding="async" />
          </div>
          <div className="bfh-layer" data-depth="0.52">
            <img className="bfh-pastry bfh-pastry--cake" src={cakeImg} alt="" width="720" height="785" decoding="async" />
          </div>
          <div className="bfh-layer" data-depth="0.95">
            <img className="bfh-pastry bfh-pastry--bow" src={bowImg} alt="" width="560" height="432" decoding="async" />
          </div>
        </div>

        {/* ---------------- content ---------------- */}
        <div className="bfh-content">
          <p className="bfh-eyebrow" data-intro-el="eyebrow">
            <span className="bfh-eyebrow__rule" aria-hidden="true" />
            <span className="bfh-eyebrow__txt">Formations</span>
            <ChefHatIcon className="bfh-eyebrow__hat" />
            <span className="bfh-eyebrow__txt">en pâtisserie</span>
            <span className="bfh-eyebrow__rule bfh-eyebrow__rule--r" aria-hidden="true" />
          </p>

          <h2 id="bfh-title" className="bfh-title">
            <span className="bfh-title__w">Fin</span> <span className="bfh-title__w">d’année</span>
            <canvas className="bfh-title__gl" aria-hidden="true" />
          </h2>

          <div className="bfh-ribbon" data-intro-el="ribbon">
            <svg className="bfh-ribbon__shape" viewBox="0 0 360 56" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 15h44v35H0l11-17.5z" fill="url(#bfh-g-ribbon-dark)" />
              <path d="M360 15h-44v35h44l-11-17.5z" fill="url(#bfh-g-ribbon-dark)" />
              <path d="M28 44l16 6v-6z M332 44l-16 6v-6z" fill="#6d4512" />
              <path d="M26 5q154 9 308 0v39q-154 9-308 0z" fill="url(#bfh-g-ribbon)" />
              <path d="M30 8.5q150 8.5 300 0" stroke="rgba(255,250,228,.75)" strokeWidth="1.1" fill="none" />
              <path d="M30 41q150 8.5 300 0" stroke="rgba(110,70,20,.45)" strokeWidth="1" fill="none" />
            </svg>
            <span className="bfh-ribbon__text">Offres exceptionnelles</span>
          </div>

          <p className="bfh-subtitle" data-intro-el="subtitle">
            Profitez de nos offres exclusives sur toutes nos formations durant le mois de décembre.
          </p>

          <a className="bfh-discover" href="#bfh-offers" data-intro-el="discover">
            <span className="bfh-discover__bg" aria-hidden="true" />
            <span className="bfh-discover__label">Découvrir les offres</span>
            <ArrowIcon />
          </a>

          {/* ---------------- mechanical countdown ---------------- */}
          <div className="bfh-countdown" data-intro-el="countdown" role="timer" aria-labelledby="bfh-cd-label">
            <div className="bfh-countdown__info">
              <ClockIcon className="bfh-countdown__icon" />
              <p id="bfh-cd-label" data-bfh-cd-label>
                <span>Offre valable</span> <span>jusqu’à {deadlineDay}</span> <strong>{deadlineLabel}</strong>
              </p>
            </div>
            <span className="bfh-countdown__divider" aria-hidden="true" />
            <div className="bfh-countdown__units" aria-hidden="true">
              {[
                ["d", "Jours"],
                ["h", "Heures"],
                ["m", "Minutes"],
                ["s", "Secondes"],
              ].map(([k, label]) => (
                <div className="bfh-unit" key={k}>
                  <div className="bfh-flip" data-unit={k}>
                    <div className="bfh-flip__half bfh-flip__half--top"><span className="bfh-flip__num">00</span><i className="bfh-flip__shade" /></div>
                    <div className="bfh-flip__half bfh-flip__half--bottom"><span className="bfh-flip__num">00</span><i className="bfh-flip__shade" /></div>
                    <div className="bfh-flip__leaf bfh-flip__leaf--front"><span className="bfh-flip__num">00</span><i className="bfh-flip__shade" /></div>
                    <div className="bfh-flip__leaf bfh-flip__leaf--back"><span className="bfh-flip__num">00</span><i className="bfh-flip__shade" /></div>
                  </div>
                  <span className="bfh-unit__label">{label}</span>
                </div>
              ))}
            </div>
            <p className="bfh-sr" data-bfh-sr />
          </div>

          {/* ---------------- offers ---------------- */}
          <div className="bfh-offers" id="bfh-offers">
            {/* Pack Duo — one single offer; the two trainings are picked after the click */}
            <article className="bfh-card bfh-card--duo" aria-labelledby="bfh-duo-title" data-intro-el="card">
              <div className="bfh-card__shadow" aria-hidden="true" />
              <div className="bfh-card__tilt">
                <div className="bfh-card__surface">
                  <span className="bfh-card__ring" aria-hidden="true" />
                  <span className="bfh-card__glare" aria-hidden="true" />

                  <div className="bfh-card__media" aria-hidden="true">
                    <SparksIcon className="bfh-sparks" />
                    <figure className="bfh-polaroid"><img src={photoLayerCake} alt="" width="260" height="286" loading="lazy" decoding="async" /></figure>
                    <figure className="bfh-polaroid"><img src={photoCupcake} alt="" width="260" height="286" loading="lazy" decoding="async" /></figure>
                  </div>

                  <div className="bfh-card__body">
                    <div className="bfh-card__head">
                      <CakeIcon className="bfh-card__icon" />
                      <h3 id="bfh-duo-title" className="bfh-card__title">Pack Duo</h3>
                    </div>
                    <p className="bfh-card__sub">Choisissez vos deux formations préférées</p>
                    <p className="bfh-pill">Valeur&nbsp;: de 139,98&nbsp;€ à 168,99&nbsp;€</p>
                    <div className="bfh-price bfh-price--duo" data-price="duo">
                      <span className="bfh-sr">Prix de fin d’année : 99 €</span>
                      <span className="bfh-price__new" aria-hidden="true">
                        <span className="bfh-price__halo" />
                        <span className="bfh-price__box">
                          <span className="bfh-price__digits"><span className="bfh-d">9</span><span className="bfh-d">9</span></span>
                          <span className="bfh-price__cur">€</span>
                          <span className="bfh-price__shine" />
                        </span>
                      </span>
                    </div>
                    <p className="bfh-brush">
                      <svg className="bfh-brush__bg" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><use href="#bfh-brush" /></svg>
                      Jusqu’à 69,99&nbsp;€ d’économie
                    </p>
                  </div>

                  <a className="bfh-btn" href={duoHref} onClick={onDuoClick} data-pack="duo">
                    <span className="bfh-btn__bg" aria-hidden="true" />
                    <span className="bfh-btn__ring" aria-hidden="true" />
                    <span className="bfh-btn__label">Choisir mes formations</span>
                    <ArrowIcon />
                  </a>
                </div>
              </div>
            </article>

            {/* Pack Trio */}
            <article className="bfh-card bfh-card--trio" aria-labelledby="bfh-trio-title" data-intro-el="card">
              <div className="bfh-card__shadow" aria-hidden="true" />
              <div className="bfh-card__tilt">
                <div className="bfh-card__surface">
                  <span className="bfh-card__ring" aria-hidden="true" />
                  <span className="bfh-card__glare" aria-hidden="true" />

                  <p className="bfh-tab">
                    <CrownIcon />
                    Meilleure offre
                  </p>
                  <p className="bfh-seal" data-intro-el="seal">
                    <SealEdge />
                    <span className="bfh-seal__amount">150&nbsp;€</span>
                    <span className="bfh-seal__label">d’économie</span>
                  </p>

                  <div className="bfh-card__media" aria-hidden="true">
                    <SparksIcon className="bfh-sparks" />
                    <figure className="bfh-polaroid"><img src={photoLayerCake} alt="" width="260" height="286" loading="lazy" decoding="async" /></figure>
                    <figure className="bfh-polaroid"><img src={photoCupcake} alt="" width="260" height="286" loading="lazy" decoding="async" /></figure>
                    <figure className="bfh-polaroid"><img src={photoWeddingCake} alt="" width="260" height="286" loading="lazy" decoding="async" /></figure>
                  </div>

                  <div className="bfh-card__body">
                    <div className="bfh-card__head">
                      <h3 id="bfh-trio-title" className="bfh-card__title">Pack Intégral</h3>
                    </div>
                    <p className="bfh-card__sub">
                      Les 4 formations complètes&nbsp;:
                      <br />
                      <b>Layer Cake, Flower Cupcake, Wedding Cake et Bag Cake</b>
                    </p>
                    <p className="bfh-pill"><span className="bfh-pill__ring" aria-hidden="true" />Valeur cumulée&nbsp;: 308,97&nbsp;€</p>
                    <div className="bfh-price bfh-price--trio bfh-price--gold" data-price="trio">
                      <span className="bfh-sr">Prix : 159 €</span>
                      <span className="bfh-price__new" aria-hidden="true">
                        <span className="bfh-price__halo" />
                        <span className="bfh-price__box">
                          <span className="bfh-price__digits"><span className="bfh-d">1</span><span className="bfh-d">5</span><span className="bfh-d">9</span></span>
                          <span className="bfh-price__cur">€</span>
                          <span className="bfh-price__shine" />
                        </span>
                      </span>
                    </div>
                  </div>

                  <a className="bfh-btn" href={trioHref} onClick={onTrioClick} data-pack="trio">
                    <span className="bfh-btn__bg" aria-hidden="true" />
                    <span className="bfh-btn__ring" aria-hidden="true" />
                    <span className="bfh-btn__label">Profiter du Pack Intégral</span>
                    <ArrowIcon />
                  </a>
                </div>
              </div>
            </article>
          </div>

          <p className="bfh-upsell" data-intro-el="upsell">
            <span className="bfh-upsell__rule" aria-hidden="true" />
            <span className="bfh-upsell__pill">
              <HeartIcon />
              <span>
                Pour <strong>60&nbsp;€ de plus</strong>, profitez des quatre formations&#8239;!
              </span>
            </span>
            <span className="bfh-upsell__rule bfh-upsell__rule--r" aria-hidden="true" />
          </p>

          <ul className="bfh-perks" data-intro-el="perks">
            <li><PlayIcon />Formations 100&nbsp;% en ligne</li>
            <li><AwardIcon />Accès immédiat</li>
            <li><InfinityIcon />Accès illimité</li>
            <li><DevicesIcon />Sur ordinateur, tablette et mobile</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ pieces */

function MarqueeRun() {
  return (
    <>
      <span className="bfh-marquee__item"><Star /><b>Fin d’année</b></span>
      <span className="bfh-marquee__item"><Star />2 formations au choix —&nbsp;<b>99&nbsp;€</b></span>
      <span className="bfh-marquee__item"><Star />3 formations au choix —&nbsp;<b>119&nbsp;€</b></span>
      <span className="bfh-marquee__item"><Star />Pack Intégral —&nbsp;<b>159&nbsp;€</b></span>
      <span className="bfh-marquee__item"><Star />Du 1<sup>er</sup> au 31 décembre</span>
    </>
  );
}

function scallop(cx, cy, r, n, bump) {
  let d = "";
  for (let i = 0; i <= n; i += 1) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const x = (cx + r * Math.cos(a)).toFixed(2);
    const y = (cy + r * Math.sin(a)).toFixed(2);
    d += i === 0 ? `M${x} ${y}` : `A${bump} ${bump} 0 0 1 ${x} ${y}`;
  }
  return `${d}Z`;
}
const SEAL_OUTER = scallop(50, 50, 45.5, 22, 3.6);
const SEAL_INNER = scallop(50, 50, 42.5, 22, 3.4);

function SealEdge() {
  return (
    <svg className="bfh-seal__edge" viewBox="0 0 100 100" aria-hidden="true">
      <path d={SEAL_OUTER} fill="url(#bfh-g-rim)" />
      <path d={SEAL_INNER} fill="url(#bfh-g-seal)" />
      <circle cx="50" cy="50" r="35.5" fill="none" stroke="#e3bf6c" strokeWidth="1.1" strokeDasharray="0.1 3.1" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}

function GoldDefs() {
  return (
    <svg className="bfh-defs" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bfh-g-ribbon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbe9b4" />
          <stop offset=".32" stopColor="#ecc977" />
          <stop offset=".56" stopColor="#c8973f" />
          <stop offset=".78" stopColor="#f2d58e" />
          <stop offset="1" stopColor="#b2802e" />
        </linearGradient>
        <linearGradient id="bfh-g-ribbon-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c99a46" />
          <stop offset=".5" stopColor="#a5762a" />
          <stop offset="1" stopColor="#7d561b" />
        </linearGradient>
        <linearGradient id="bfh-g-brush" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8e6b0" />
          <stop offset=".5" stopColor="#ebc97c" />
          <stop offset="1" stopColor="#d6a955" />
        </linearGradient>
        <radialGradient id="bfh-g-seal" cx=".42" cy=".35" r=".75">
          <stop offset="0" stopColor="#9a1f42" />
          <stop offset=".6" stopColor="#6d1029" />
          <stop offset="1" stopColor="#4e0a1c" />
        </radialGradient>
        <linearGradient id="bfh-g-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe7ad" />
          <stop offset=".45" stopColor="#c08d39" />
          <stop offset=".7" stopColor="#f3d68f" />
          <stop offset="1" stopColor="#9a6b22" />
        </linearGradient>
        <symbol id="bfh-brush" viewBox="0 0 400 60" preserveAspectRatio="none">
          <path
            d="M14 31C19 18 64 12 124 13c70 1 140-3 208-1 30 1 52 3 60 10l-6 4 10 5-12 4 10 6c-34 7-94 6-154 6-70 0-140 3-190 1-20-1-36-4-42-10l9-3-11-4 8-3z"
            fill="url(#bfh-g-brush)"
          />
          <path d="M34 21c90-5 230-6 340-1M30 41c110 5 240 4 344-1" stroke="#fff3cf" strokeOpacity=".55" strokeWidth="1.4" fill="none" />
          <path d="M44 27c100-3 220-3 320 0M52 35c110 3 210 3 310-1" stroke="#b98a3c" strokeOpacity=".28" strokeWidth="1" fill="none" />
        </symbol>
      </defs>
    </svg>
  );
}

const Star = () => (
  <svg className="bfh-star" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M6 0l1.3 4.7L12 6l-4.7 1.3L6 12 4.7 7.3 0 6l4.7-1.3z" />
  </svg>
);

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" };

const ChefHatIcon = (p) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
    <g {...stroke}>
      <path d="M7 16.5V13a3.7 3.7 0 0 1-1.2-7.1 4 4 0 0 1 6.2-2.6 4 4 0 0 1 6.2 2.6A3.7 3.7 0 0 1 17 13v3.5" />
      <path d="M7 16.5h10V20H7z" />
      <path d="M10 16.5V13.8M14 16.5V13.8" />
    </g>
  </svg>
);
const ClockIcon = (p) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
    <g {...stroke}>
      <circle cx="12" cy="12" r="9.2" />
      <path d="M12 6.8V12l3.4 2.1" />
    </g>
  </svg>
);
const CakeIcon = (p) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" {...p}>
    <g {...stroke} strokeWidth="1.35">
      <path d="M2.5 27.5h17.5" />
      <path d="M4.5 27.5v-6.3c0-1 .8-1.8 1.8-1.8h9.9c1 0 1.8.8 1.8 1.8v6.3" />
      <path d="M4.5 22.6c1.3 1 2.6 1 3.9 0s2.6-1 3.9 0 2.6 1 3.9 0" />
      <path d="M7.4 19.4v-4c0-.8.6-1.4 1.4-1.4h4.9c.8 0 1.4.6 1.4 1.4v4" />
      <path d="M11.2 14v-2.4" />
      <circle cx="11.2" cy="10.2" r="1" />
      <path d="M21.4 27.5l-1.3-6.2h8.6l-1.3 6.2z" />
      <path d="M23.3 21.4l.4 6M26.3 21.4l-.4 6" />
      <path d="M19.9 21.3c-.6-2.8 1.4-4.7 4.5-4.7s5.1 1.9 4.5 4.7" />
      <circle cx="24.4" cy="15" r="1.1" />
    </g>
  </svg>
);
const SparksIcon = (p) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M3.5 8.5l4 3.6M11 3l.9 6.6M19.5 5.5l-3.4 5.2" />
    </g>
  </svg>
);
const CrownIcon = () => (
  <svg viewBox="0 0 24 18" aria-hidden="true">
    <path d="M2.2 15.6h19.6L23.4 4l-6.3 4.6L12 1.2 6.9 8.6.6 4z" fill="currentColor" />
    <path d="M2.4 17.2h19.2" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);
const ArrowIcon = () => (
  <span className="bfh-btn__arrow" aria-hidden="true">
    <svg viewBox="0 0 16 12"><path d="M1 6h13M9.6 1.6 14 6l-4.4 4.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    <svg viewBox="0 0 16 12"><path d="M1 6h13M9.6 1.6 14 6l-4.4 4.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </span>
);
const HeartIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path {...stroke} d="M12 20s-7.4-4.5-9.1-9.2C1.7 7.4 3.8 4.2 7.1 4.2c2 0 3.6 1.1 4.9 2.9 1.3-1.8 2.9-2.9 4.9-2.9 3.3 0 5.4 3.2 4.2 6.6C19.4 15.5 12 20 12 20z" />
  </svg>
);
const PlayIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <g {...stroke}>
      <circle cx="12" cy="12" r="9.3" />
      <path d="M10.2 8.4v7.2l5.6-3.6z" />
    </g>
  </svg>
);
const AwardIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <g {...stroke}>
      <circle cx="12" cy="9" r="6.2" />
      <circle cx="12" cy="9" r="3.3" />
      <path d="M8.3 14l-1.6 7.2 3.4-1.6 1.9 2.2M15.7 14l1.6 7.2-3.4-1.6-1.9 2.2" />
    </g>
  </svg>
);
const InfinityIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path {...stroke} d="M6.6 8C4.1 8 2.3 9.8 2.3 12s1.8 4 4.3 4c3.8 0 7-8 10.8-8 2.5 0 4.3 1.8 4.3 4s-1.8 4-4.3 4c-3.8 0-7-8-10.8-8z" />
  </svg>
);
const DevicesIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <g {...stroke}>
      <rect x="1.6" y="3.6" width="14.2" height="10" rx="1.4" />
      <path d="M6.2 18h5.4M8.9 13.6V18" />
      <rect x="17" y="8.2" width="5.6" height="11.4" rx="1.3" />
      <path d="M19.4 17.4h.8" />
    </g>
  </svg>
);
