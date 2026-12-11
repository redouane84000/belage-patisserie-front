/**
 * Avis Google de l'établissement Bel Âge Pâtisserie (pas des formations).
 * Mettre à jour `rating`, `count` et `url` ici lorsque la fiche change.
 * `url` doit être le lien exact de la fiche. Laisser une chaîne vide tant qu'il n'est pas connu.
 */
export const BEL_AGE_GOOGLE_REVIEWS = {
  rating: 5,
  count: 26,
  url: '',
}

export function googleReviewCopy(source = BEL_AGE_GOOGLE_REVIEWS) {
  const score = Number(source.rating).toLocaleString('fr-FR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
  return {
    scoreLabel: `${score}/5`,
    countLabel: `${source.count} avis Google`,
  }
}
