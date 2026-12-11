import { FLOWER_CUPCAKE_CHAPTERS } from '../../src/data/flowerCupcakeChapters.js'
import { FLOWER_LESSON_04 } from './flowerLesson04.js'
import { BAG_CAKE_CHAPTERS } from '../../src/data/bagCakeChapters.js'

function flowerLesson(chapter) {
  const source = chapter.number === '04' ? { ...chapter, ...FLOWER_LESSON_04 } : chapter
  return {
    id: `module-${chapter.id}`,
    title: chapter.title,
    duration: `${chapter.startTime} → ${chapter.endTime}`,
    description: source.objective,
    materials: source.materials || [],
    ingredients: source.ingredients || [],
    tips: source.tips || [],
    commonMistakes: source.commonMistakes || [],
  }
}

export const TRAINING_COURSES = [
  {
    id: 'layer-cake',
    title: 'Layer Cake',
    eyebrow: 'Les bases professionnelles',
    description: 'Construire, garnir et lisser un layer cake stable et élégant.',
    videoOrientation: 'portrait',
    modules: [
      { id: 'bases', title: 'Les fondations', lessons: [
        { id: 'equipment', title: 'Préparer son plan de travail', duration: '08 min', description: 'Organisez votre matériel pour travailler avec précision et sérénité.', materials: ['Plateau tournant', 'Spatule coudée', 'Lisseur', 'Niveau à gâteau'], ingredients: ['Génoises refroidies', 'Crème adaptée au montage'], tips: ['Travaillez toujours sur un support stable.'], commonMistakes: ['Commencer le montage avec une crème trop souple.'] },
        { id: 'assembly', title: 'Monter un layer cake droit', duration: '18 min', description: 'Les gestes clés pour des étages réguliers et une structure solide.', materials: ['Plateau tournant', 'Spatule coudée'], ingredients: ['Génoises', 'Crème de garniture'], tips: ['Contrôlez l’alignement à chaque couche.'], commonMistakes: ['Trop charger la garniture au centre.'] },
      ] },
      { id: 'finish', title: 'Lissage & finitions', lessons: [
        { id: 'smoothing', title: 'Le lissage net', duration: '14 min', description: 'Obtenez une surface régulière et prête à décorer.', materials: ['Lisseur haut', 'Spatule coudée'], ingredients: ['Crème de couverture'], tips: ['Refroidissez entre chaque étape de lissage.'], commonMistakes: ['Insister sur une crème déjà trop chaude.'] },
      ] },
    ],
  },
  {
    id: 'flower-cupcake',
    title: 'Flower Cupcake',
    eyebrow: 'Le bouquet qui se vend',
    description: 'Pochage floral, harmonie des couleurs et composition d’un bouquet gourmand.',
    videoOrientation: 'landscape',
    modules: [{ id: 'flower-cupcake-program', title: 'Bouquet floral', lessons: FLOWER_CUPCAKE_CHAPTERS.map(flowerLesson) }],
  },
  {
    id: 'wedding-cake',
    title: 'Wedding Cake',
    eyebrow: 'Pièces montées événementielles',
    description: 'Préparer une pièce élégante, stable et prête pour le transport.',
    videoOrientation: 'landscape',
    modules: [{ id: 'structure', title: 'Structure & sécurité', lessons: [
      { id: 'supports', title: 'Choisir les supports adaptés', duration: '10 min', description: 'Préparez une structure sûre avant de monter les étages.', materials: ['Semelles', 'Tiges de soutien', 'Niveau'], ingredients: ['Gâteaux refroidis', 'Ganache de couverture'], tips: ['Préparez une marge de sécurité pour le transport.'], commonMistakes: ['Sous-estimer le poids de l’étage supérieur.'] },
    ] }],
  },
  {
    id: 'bag-cake',
    title: 'Bag Cake',
    eyebrow: 'Sac Birkin',
    description: 'Sculpter et habiller un gâteau en forme de sac Birkin.',
    videoOrientation: 'landscape',
    modules: [{ id: 'bag-cake-program', title: 'Sac Birkin', lessons: BAG_CAKE_CHAPTERS.map((chapter) => ({
      id: `module-${chapter.id}`,
      title: chapter.title,
      duration: `${chapter.startTime} → ${chapter.endTime}`,
      description: chapter.objective,
      materials: chapter.materials || [],
      ingredients: chapter.ingredients || [],
      tips: chapter.tips || [],
      commonMistakes: chapter.commonMistakes || [],
    })) }],
  },
]

export const courseById = (id) => TRAINING_COURSES.find((course) => course.id === id)
