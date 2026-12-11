import { BEL_AGE_GOOGLE_REVIEWS, googleReviewCopy } from '../../content/googleReviews'
import './GoogleReviewsBanner.css'

function listingUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return ''
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : ''
  } catch {
    return ''
  }
}

function GoogleMark() {
  return (
    <svg className="g-reviews__mark" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.46a5.52 5.52 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.55-5.17 3.55-8.66z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.09C3.25 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28V6.63H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.37l4.01-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.45-3.45C17.95 1.14 15.24 0 12 0 7.31 0 3.25 2.7 1.26 6.63l4.01 3.09C6.22 6.87 8.87 4.75 12 4.75z" />
    </svg>
  )
}

function Stars() {
  return (
    <span className="g-reviews__stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <svg key={index} viewBox="0 0 12 12" width="11" height="11">
          <path fill="currentColor" d="M6 0.8l1.35 3.18 3.45.32-2.6 2.25.78 3.38L6 8.35 2.99 10.0l.78-3.38L1.2 4.3l3.45-.32L6 .8z" />
        </svg>
      ))}
    </span>
  )
}

function Chevron() {
  return (
    <svg className="g-reviews__chevron" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
      <path d="M4.2 2.2 8 6l-3.8 3.8" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function GoogleReviewsBanner({ reviews = BEL_AGE_GOOGLE_REVIEWS }) {
  const { scoreLabel, countLabel } = googleReviewCopy(reviews)
  const href = listingUrl(reviews.url)
  const clarification = 'Avis Google de l’établissement Bel Âge Pâtisserie et de ses créations. Ces avis ne portent pas sur la formation.'
  const inner = (
    <>
      <GoogleMark />
      <Stars />
      <span className="g-reviews__score">{scoreLabel}</span>
      <span className="g-reviews__count">{countLabel}</span>
      {href && <Chevron />}
      <span className="g-reviews__sr">{clarification}</span>
    </>
  )

  if (!href) {
    return (
      <p className="g-reviews only-m" role="note">
        {inner}
      </p>
    )
  }

  return (
    <a className="g-reviews only-m" href={href} target="_blank" rel="noreferrer">
      {inner}
    </a>
  )
}
