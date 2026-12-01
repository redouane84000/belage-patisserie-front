export const TERMS_VERSION = '2026-12-01-2'
export const TERMS_UPDATED = '1er décembre 2026'

export const CONSENT_TEXTS = {
  terms: 'Je reconnais avoir pris connaissance des Conditions Générales de Vente de Bel Âge Pâtisserie et les accepter.',
  immediate: 'Je demande expressément la fourniture immédiate du contenu numérique acheté, avant l\'expiration du délai légal de rétractation de 14 jours. Je reconnais qu\'en conséquence, dès le commencement de cette fourniture, je perdrai mon droit de rétractation conformément à l\'article L221-28, 13° du Code de la consommation.',
}

export const SELLER = {
  brand: 'Bel Âge Pâtisserie',
  tradeName: 'BELAGE EVENTS',
  person: 'Miriam Belhadj',
  form: 'Entrepreneur individuel',
  siren: '890 061 872',
  siret: '890 061 872 00069',
  ape: '1071D — Pâtisserie',
  address: '10 rue de l’Arménie, 84000 Avignon, France',
  email: 'patisseriebelage@gmail.com',
  phone: '06 63 96 25 40',
  site: 'https://www.belagepatisserie.com',
  created: '6 janvier 2021',
  establishment: '5 octobre 2026',
}

const mail = { label: SELLER.email, href: `mailto:${SELLER.email}` }
const site = { label: 'belagepatisserie.com', href: SELLER.site }

export const LEGAL_LINKS = [
  { label: 'Mentions légales', to: '/mentions-legales' },
  { label: 'CGV', to: '/cgv' },
  { label: 'CGU', to: '/cgu' },
  { label: 'Confidentialité', to: '/confidentialite' },
  { label: 'Cookies', to: '/cookies' },
  { label: 'Renoncer au contrat ici', to: '/retractation' },
]

const h = (id, text) => ({ type: 'h2', id, text })
const p = (...parts) => ({ type: 'p', parts })
const ul = (items) => ({ type: 'ul', items })

export const PAGES = [
  {
    id: 'mentions',
    path: '/mentions-legales',
    title: 'Mentions légales',
    blocks: [
      h('editeur', 'Éditeur'),
      p('Le site est édité par ', SELLER.person, ', ', SELLER.form.toLowerCase(), ', qui exerce sous le nom commercial ', SELLER.tradeName, ' et propose ses contenus sous la marque ', SELLER.brand, '.'),
      ul([
        `SIREN : ${SELLER.siren}`,
        `SIRET : ${SELLER.siret}`,
        `Code APE : ${SELLER.ape}`,
        `Adresse : ${SELLER.address}`,
        `Téléphone : ${SELLER.phone}`,
        'E-mail : patisseriebelage@gmail.com',
        'Site : belagepatisserie.com',
        `Immatriculation de l’entreprise : ${SELLER.created}`,
        `Établissement actuel : ${SELLER.establishment}`,
      ]),
      p('TVA non applicable, article 293 B du CGI. L’entreprise est en franchise en base de TVA.'),
      p('L’activité publiée sur ce site est la vente de contenus numériques de pâtisserie. L’entreprise n’est pas déclarée comme organisme de formation et ne revendique pas le statut de prestataire de formation professionnelle.'),
      h('hebergeur', 'Hébergeur'),
      p('Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis. Site : ', { label: 'vercel.com', href: 'https://vercel.com' }, '.'),
      h('propriete', 'Propriété intellectuelle'),
      p('Les textes, vidéos, recettes filmées, photographies, le logo et la structure des formations sont protégés. Toute reproduction ou diffusion non autorisée est réservée. Les exceptions prévues par le code de la propriété intellectuelle demeurent.'),
      h('contact', 'Contact'),
      p('Pour une question ou une réclamation : ', mail, ', ou par courrier à l’adresse ci-dessus.'),
    ],
  },
  {
    id: 'cgv',
    path: '/cgv',
    title: 'Conditions générales de vente',
    blocks: [
      p('Version ', TERMS_VERSION, '. Les présentes conditions s’appliquent à toute commande passée par un consommateur sur ', site, '.'),
      h('vendeur', 'Vendeur'),
      p(SELLER.person, ', ', SELLER.form.toLowerCase(), ', nom commercial ', SELLER.tradeName, ', marque ', SELLER.brand, '. SIRET ', SELLER.siret, '. ', SELLER.address, '. ', mail, '. ', SELLER.phone, '.'),
      h('produits', 'Contenus numériques'),
      p('Les produits sont des formations vidéo en ligne, vendues à l’unité ou en pack : Layer Cake, Flower Cupcake, Wedding Cake et Bag Cake. Ce sont des contenus numériques fournis sans support matériel. Il ne s’agit pas d’une action de formation professionnelle au sens du code du travail.'),
      p('Chaque fiche décrit le sujet, la durée indicative et le nombre de chapitres. L’accès se fait dans l’espace personnel, après confirmation du paiement et ouverture du compte. La cliente a besoin d’une connexion internet et d’un navigateur à jour.'),
      h('prix', 'Prix'),
      p('TVA non applicable, article 293 B du CGI. Les prix affichés sont donc nets. Au ', TERMS_UPDATED, ', ils sont de 69,99 € pour Layer Cake, 69,99 € pour Flower Cupcake, 79 € pour Bag Cake, 89,99 € pour Wedding Cake, 99 € pour deux formations au choix, 119 € pour trois formations au choix, et 159 € pour les quatre formations.'),
      p('Le prix dû est celui affiché sur la page de commande au moment de la validation, avant le paiement. Le paiement est exigible à la commande.'),
      h('contrat', 'Commande'),
      p('La commande est passée lorsque la cliente a vérifié sa sélection, renseigné ses coordonnées et confirmé le paiement. Le contrat est formé à la confirmation du paiement. Le vendeur confirme la commande par e-mail, avec l’identité du vendeur, le contenu acheté, le prix payé, la référence et les présentes conditions.'),
      h('paiement', 'Paiement'),
      p('Le paiement est encaissé par Stripe. Les moyens proposés sont ceux affichés sur la page de paiement. Bel Âge Pâtisserie ne conserve pas le numéro de carte.'),
      h('acces', 'Accès'),
      p('L’accès est ouvert dans l’espace personnel, sans durée fixe, tant que la plateforme est exploitée. Il est personnel. La cliente conserve ses identifiants et ne les partage pas. Une interruption technique brève peut survenir pour la maintenance. Elle ne retire pas l’accès déjà ouvert.'),
      h('retractation', 'Rétractation'),
      p('La cliente consommateur dispose de 14 jours à compter de la commande pour se rétracter, sans motif. La demande se fait depuis la page ', { label: 'Renoncer au contrat ici', href: '/retractation' }, ' ou par e-mail à ', mail, '.'),
      p('Ce droit est perdu seulement si trois conditions sont réunies : la fourniture du contenu a commencé avant la fin des 14 jours, la cliente a demandé expressément cette fourniture anticipée et a reconnu perdre son droit, et le vendeur lui a confirmé cet accord sur un support durable. Le seul paiement, l’ouverture du compte, ou une case non enregistrée, ne suffit pas. Les garanties légales restent dues même lorsque le droit de rétractation est perdu.'),
      p('La fourniture commence lorsque la vidéo est mise en lecture dans l’espace personnel et qu’au moins une seconde est réellement lue. Le vendeur conserve la date et l’heure de cette première seconde. À partir de ce moment, si les trois conditions sont réunies, le droit de rétractation est éteint. Copier, télécharger ou enregistrer la formation, y compris pendant cette seconde, ne le fait pas renaître : le contenu a déjà été fourni.'),
      p('Si les informations sur la rétractation n’ont pas été fournies, le délai est prolongé dans les conditions de l’article L221-20 du code de la consommation. Le remboursement d’une rétractation valable intervient dans les 14 jours suivant la demande, par le même moyen de paiement, sans frais.'),
      h('garantie', 'Garantie légale'),
      p('Le contenu numérique est couvert par la garantie légale de conformité des articles L224-25-1 et suivants du code de la consommation. Le vendeur répond des défauts de conformité qui apparaissent dans les deux ans suivant la fourniture. La cliente peut d’abord demander la mise en conformité, notamment le rétablissement de l’accès, puis, si cela échoue, une réduction du prix ou la résolution de la commande. Cette garantie ne promet pas un résultat commercial ou technique personnel.'),
      h('usage', 'Usage autorisé'),
      p('La commande accorde un droit personnel, non exclusif et non transmissible, de consulter les vidéos dans l’espace cliente. Il est interdit de partager le compte, de revendre l’accès, de mettre les vidéos à disposition du public, de les enregistrer pour les diffuser, ou de les réutiliser dans une prestation payante. Les exceptions légales du code de la propriété intellectuelle ne sont pas écartées.'),
      h('responsabilite', 'Responsabilité'),
      p('La cliente répond de l’exactitude de ses coordonnées. Le vendeur ne garantit pas un chiffre d’affaires, une embauche ou une réussite professionnelle. Sa responsabilité n’est pas limitée en cas de dol, de faute lourde, ou d’un dommage corporel, ni d’une manière qui priverait la consommatrice d’un droit légal. Une interruption causée par un événement extérieur, imprévisible et irrésistible suspend l’exécution le temps de cet événement.'),
      h('litige', 'Réclamation, médiation et litige'),
      p('Une réclamation s’adresse d’abord à ', mail, '. Le médiateur de la consommation n’est pas encore désigné : ses coordonnées seront ajoutées sur cette page dès la désignation. À défaut d’accord, le litige est soumis au droit français et la consommatrice peut saisir la juridiction de son lieu de résidence.'),
    ],
  },
  {
    id: 'cgu',
    path: '/cgu',
    title: 'Conditions générales d’utilisation',
    blocks: [
      p('Ces conditions régissent l’usage du site et de l’espace personnel. La commande elle-même est régie par les ', { label: 'conditions générales de vente', href: '/cgv' }, '.'),
      h('acces-site', 'Accès au site'),
      p('La consultation des pages publiques est ouverte. L’espace des formations est réservé aux comptes dont l’accès a été ouvert après une commande ou par le vendeur. La cliente fournit des informations exactes et choisit un mot de passe qu’elle garde confidentiel.'),
      h('droits-etudiants', 'Droits et obligations des étudiantes'),
      p('L’étudiante a le droit d’accéder aux formations ouvertes sur son compte, de suivre les modules à son rythme, de demander le rétablissement d’un accès défaillant, d’exercer ses droits sur ses données et, lorsque la loi le lui permet, de se rétracter ou d’invoquer la garantie légale.'),
      p('Elle s’oblige à :'),
      ul([
        'utiliser son compte pour elle-même',
        'ne pas transmettre ses identifiants',
        'ne pas enregistrer, copier ou rediffuser les vidéos en dehors des exceptions légales ; un enregistrement ne rétablit pas un droit de rétractation déjà éteint par le commencement de la lecture',
        'ne pas revendre l’accès ni l’intégrer à une offre payante',
        'ne pas tenter de contourner les contrôles d’accès',
        'utiliser les techniques enseignées en respectant les règles d’hygiène et de sécurité qui lui incombent dans sa propre activité',
      ]),
      p('Le non-respect de ces obligations peut conduire à la suspension de l’accès, sans retirer à l’étudiante un droit qu’elle tient de la loi, notamment la garantie de conformité ou une rétractation encore ouverte.'),
      h('disponibilite', 'Disponibilité'),
      p('La plateforme est maintenue avec le soin habituel d’un service en ligne. L’accès peut être interrompu le temps d’une maintenance ou d’une panne d’un prestataire technique. Le vendeur prévient lorsque l’interruption est prévue et rétablit l’accès dans un délai raisonnable.'),
    ],
  },
  {
    id: 'confidentialite',
    path: '/confidentialite',
    title: 'Politique de confidentialité',
    blocks: [
      p('Le responsable du traitement est ', SELLER.person, ', ', SELLER.address, ', ', mail, '.'),
      h('donnees', 'Données utilisées'),
      ul([
        'identité, e-mail et téléphone, pour créer le compte et livrer la commande',
        'contenu de la commande, montant et référence de paiement, pour la preuve de la vente',
        'identifiants de connexion, gérés par le service d’authentification',
        'progression des leçons, aujourd’hui conservée dans le navigateur de l’étudiante',
        'date et heure de la première lecture d’une formation, et le moment où une seconde de lecture est atteinte, pour examiner une rétractation',
        'échanges de réclamation ou de rétractation',
      ]),
      p('Le numéro de carte est saisi sur la page de Stripe et n’est pas enregistré par Bel Âge Pâtisserie. Aucune donnée n’est vendue.'),
      h('bases', 'Finalités et bases'),
      ul([
        'exécuter la commande et ouvrir l’accès : contrat',
        'envoyer la confirmation et les identifiants : contrat',
        'conserver la preuve de la vente et répondre à une obligation comptable : obligation légale',
        'répondre à une réclamation ou une rétractation : obligation légale et contrat',
        'conserver la preuve qu’une seconde de la formation a été lue : contrat et obligation de prouver le commencement de la fourniture',
        'sécuriser les connexions : intérêt légitime',
        'mesurer l’audience du site, sans publicité : intérêt légitime',
        'mesurer les publicités Meta et constituer des audiences, uniquement après acceptation : consentement',
      ]),
      p('Pour chaque nouvelle commande, sont conservés le texte accepté, la version des conditions, l’heure et la commande correspondante, lorsque cet enregistrement a réussi. Aucun consentement ancien n’est reconstitué. La première seconde de lecture est conservée le temps nécessaire à l’examen d’une rétractation et, au plus, pendant la durée de conservation des pièces de la commande.'),
      h('destinataires', 'Destinataires'),
      ul([
        'Supabase, hébergement de la base en Union européenne (Francfort), pour les comptes et les commandes',
        'Stripe, pour le paiement',
        'Resend, pour l’envoi des e-mails de commande',
        'Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis, pour l’hébergement du site et la mesure d’audience',
        'Meta Platforms Ireland Ltd., pour la mesure des publicités, seulement si les cookies publicitaires ont été acceptés',
      ]),
      p('Stripe, Resend, Vercel et, en cas d’acceptation des cookies publicitaires, Meta peuvent traiter certaines données hors de l’Union européenne. Ces prestataires décrivent leurs garanties dans leurs propres documents. La base Supabase utilisée par le site est située à Francfort. Aucun mot de passe, aucune coordonnée bancaire, aucun identifiant de connexion et aucune référence de paiement Stripe n’est transmis à Meta.'),
      h('durees', 'Durées'),
      p('Les pièces de la commande sont conservées dix ans à titre comptable. Le compte reste ouvert tant que l’accès aux formations existe, puis est supprimé ou anonymisé sur demande lorsqu’aucune obligation de conservation ne s’y oppose. La progression enregistrée dans le navigateur y reste jusqu’à son effacement par l’étudiante.'),
      h('droits', 'Droits'),
      p('La personne concernée peut demander l’accès, la rectification, l’effacement, la limitation, la portabilité et, pour les traitements fondés sur l’intérêt légitime, s’y opposer. La demande se fait à ', mail, '. Une réclamation peut être adressée à la CNIL, ', { label: 'www.cnil.fr', href: 'https://www.cnil.fr' }, '.'),
    ],
  },
  {
    id: 'cookies',
    path: '/cookies',
    title: 'Politique de cookies',
    blocks: [
      p('Le site dépose un cookie de session, nécessaire pour reconnaître l’étudiante connectée. Il est limité à la session de connexion, n’est pas lisible par le code public de la page, et sert uniquement l’accès aux formations.'),
      p('Le panier et la progression des leçons sont enregistrés dans le navigateur, sur l’appareil de l’étudiante. Ils ne sont pas utilisés pour de la publicité.'),
      p('Vercel Web Analytics mesure les visites du site sans déposer de cookie publicitaire et sans constituer un profil commercial.'),
      p('Un cookie publicitaire Meta (Pixel) n’est déposé qu’après un choix explicite « Accepter ». Il sert à mesurer les visites, les pages de formation, les ajouts au panier, les débuts de commande et les achats réellement confirmés. Le montant et les formations achetées peuvent être transmis, jamais la référence de paiement. Le refus est proposé au même niveau que l’acceptation. Le choix est mémorisé dans le navigateur et peut être retiré à tout moment par « Gérer les cookies » : le suivi s’arrête alors, et les cookies _fbp et _fbc sont effacés. Aucun achat ne dépend de cette acceptation.'),
      p('Le Pixel n’est pas chargé dans l’espace de formation ni dans l’administration. Il ne reçoit ni les formulaires, ni les mots de passe, ni les références de paiement. La correspondance avancée automatique est désactivée.'),
      p('La page de paiement est celle de Stripe. Les cookies éventuellement déposés alors le sont par Stripe, sur son domaine, pour exécuter le paiement.'),
      p('Un refus des cookies nécessaires à la connexion empêche l’ouverture de l’espace personnel. Le détail des données figure dans la ', { label: 'politique de confidentialité', href: '/confidentialite' }, '.'),
    ],
  },
  {
    id: 'retractation',
    path: '/retractation',
    title: 'Renoncer au contrat ici',
    blocks: [
      p('Cette page permet à une consommatrice d’exercer son droit de rétractation lorsqu’il est encore ouvert.'),
      h('delai', 'Délai'),
      p('Le délai est de 14 jours à compter de la commande. Il peut être plus long si les informations sur ce droit n’ont pas été fournies. Il est perdu uniquement dans le cas prévu par l’article L221-28, 13° du code de la consommation : fourniture déjà commencée, demande expresse de cette fourniture, reconnaissance de la perte du droit, et confirmation de cet accord par le vendeur sur un support durable.'),
      p('La fourniture commence à la première seconde réellement lue dans l’espace personnel. Le vendeur en conserve l’heure. Enregistrer la vidéo ne rend pas le droit : une fois cette seconde lue, et si les conditions légales sont réunies, la rétractation est éteinte. Sans cette seconde enregistrée, la perte du droit n’est pas affirmée.'),
      h('demande', 'Envoyer la demande'),
      p('Écrivez à ', mail, ' ou par courrier à ', SELLER.person, ', ', SELLER.address, '. Indiquez votre nom, la formation, la référence ou la date de commande, et l’adresse e-mail à laquelle vous voulez recevoir l’accusé. Le vendeur accuse réception par e-mail et examine la demande. Aucun remboursement n’est déclenché automatiquement, et l’accès n’est pas retiré automatiquement.'),
      h('formulaire', 'Formulaire type'),
      p('À l’attention de ', SELLER.person, ', ', SELLER.brand, ', ', SELLER.address, ', ', SELLER.email, ' :'),
      p('Je vous notifie ma rétractation du contrat portant sur la commande ci-dessous. Nom : … Prénom : … E-mail : … Formation : … Date de la commande : … Référence, si vous l’avez : … Date de la présente demande : …'),
      p('Le remboursement d’une rétractation valable est fait dans les 14 jours, par le moyen de paiement utilisé, sans frais. La garantie légale de conformité peut être invoquée même lorsque la rétractation n’est plus ouverte.'),
      p('Le médiateur de la consommation n’est pas encore désigné. En attendant, la réclamation s’adresse à ', mail, '.'),
    ],
  },
]

export function pageByPath(path) {
  return PAGES.find((page) => page.path === path) || null
}
