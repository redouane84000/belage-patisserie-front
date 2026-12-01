/**
 * Bag Cake — Sac Birkin.
 * Horodatages fournis pour la vidéo Bunny de 5 258 s (1 h 27 min 38 s).
 * Aucune quantité : les dosages restent ceux de la démonstration.
 */
export const BAG_CAKE_CHAPTERS = [
  ['01', 'Introduction et présentation de la formation', 0, 51, 'Découvrir le Bag Cake, le résultat final et les objectifs de la formation.', ['Présentation du Bag Cake.', 'Découverte du résultat final.', 'Présentation des différentes étapes de réalisation.', 'Objectifs de la formation.']],
  ['02', 'Réalisation du cake au chocolat', 51, 558, 'Préparer la pâte, réaliser le cake au chocolat et voir comment adapter la recette à la vanille.', ['Présentation des ingrédients.', 'Préparation de la pâte à gâteau.', 'Réalisation du cake au chocolat.', 'Explications pour adapter la recette à la vanille.', 'Obtention de la texture souhaitée.']],
  ['03', 'Cuisson, démoulage et découpe', 558, 942, 'Cuire le cake, le démouler, le découper et le préparer avant le montage.', ['Préparation du moule.', 'Cuisson du cake.', 'Démoulage.', 'Découpe des différentes couches.', 'Préparation et conservation avant le montage.']],
  ['04', 'Préparation de la ganache au chocolat', 942, 1201, 'Préparer la ganache de couverture et obtenir la bonne consistance.', ['Présentation de la recette de ganache.', 'Technique de préparation express.', 'Obtention de la bonne consistance.', 'Préparation de la ganache destinée à la couverture du gâteau.']],
  ['05', 'Chantilly mascarpone au chocolat', 1201, 1616, 'Préparer la chantilly mascarpone au chocolat et maîtriser sa texture.', ['Présentation des ingrédients.', 'Préparation de la chantilly mascarpone.', 'Incorporation du chocolat.', 'Maîtrise de la texture.', 'Conservation au réfrigérateur avant utilisation.']],
  ['06', 'Montage et garniture du gâteau', 1616, 2147, 'Assembler les couches, garnir à la chantilly mascarpone et préparer la structure du sac.', ['Préparation du support.', 'Assemblage des différentes couches de cake.', 'Garniture à la chantilly mascarpone.', 'Construction progressive du volume.', 'Préparation de la structure du sac.']],
  ['07', 'Sculpture, couverture et lissage', 2147, 3037, 'Sculpter le sac, couvrir de ganache et lisser la surface avant l’habillage.', ['Sculpture du gâteau en forme de sac.', 'Découpe et ajustement des dimensions.', 'Application de la ganache de couverture.', 'Structuration des angles et des contours.', 'Lissage de la surface.', 'Préparation du gâteau avant son habillage.']],
  ['08', 'Préparation et coloration de la pâte à sucre', 3037, 3447, 'Préparer et colorer la pâte à sucre, avec le moule silicone effet écailles.', ['Présentation du matériel nécessaire.', 'Découverte du moule silicone effet écailles.', 'Préparation de la pâte à sucre.', 'Techniques de coloration.', 'Répartition de la pâte pour les différents éléments décoratifs.']],
  ['09', 'Texture crocodile et habillage du sac', 3447, 4060, 'Imprimer l’effet cuir crocodile et habiller le gâteau, raccords et coutures compris.', ['Étaler la pâte à sucre.', 'Réaliser les empreintes effet cuir crocodile.', 'Découper les différentes surfaces.', 'Habiller progressivement le gâteau.', 'Réaliser les raccords, les plis et les coutures.', 'Reproduire l’apparence réaliste d’un sac de luxe.']],
  ['10', 'Création des détails décoratifs', 4060, 4460, 'Réaliser le rabat, les attaches, les passants et les autres détails du sac.', ['Réalisation des éléments décoratifs du sac.', 'Création du rabat supérieur.', 'Découpe des attaches.', 'Fabrication des passants et détails caractéristiques.', 'Positionnement des différents éléments.', 'Travail du réalisme.']],
  ['11', 'Fabrication des anses et finitions dorées', 4460, 4970, 'Modeler les anses et les sangles, puis poser les finitions dorées.', ['Modelage des anses et sangles.', 'Technique de durcissement de la pâte à sucre.', 'Réalisation des détails décoratifs.', 'Application des finitions dorées.', 'Nettoyage des résidus de maïzena.', 'Préparation des dernières finitions.']],
  ['12', 'Effet glossy, assemblage final et conclusion', 4970, 5258, 'Donner l’effet cuir brillant, installer les anses et conclure la formation.', ['Préparation du nappage neutre.', 'Application de l’effet brillant sur le sac.', 'Reproduction de l’apparence du cuir glossy.', 'Installation finale des anses et sangles.', 'Présentation du résultat final.', 'Conseils de manipulation et de personnalisation.', 'Conclusion de la formation.']],
].map(([number, title, startTime, endTime, objective, steps]) => ({
  id: Number(number),
  number,
  title,
  startTime,
  endTime,
  objective,
  ingredients: [],
  steps,
  warning: '',
  takeaway: '',
  conclusion: number === '12' ? 'La formation se termine sur le sac assemblé, l’effet glossy et les conseils de manipulation montrés dans la vidéo.' : '',
}))
