import { offerActive } from '../../../server/stripe/offers.js'
import BlackFridayHero from './BlackFridayHero.jsx'

export default function BlackFridayBanner() {
  if (!offerActive()) return null

  return (
    <BlackFridayHero
      duoHref="/packs?acheter=duo"
      trioHref="/packs?acheter=trio"
    />
  )
}
