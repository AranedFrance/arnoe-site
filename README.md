# arnoe : catalogue et design pack

Site statique, sans installation :

- `index.html` : le catalogue des montres, avec une page par modèle dans `montres/` ;
- `variations.html` : les couleurs de cadran, une ligne par dossier de `Gamme/Variations` ;
- `design-pack.html` : l'identité arnoe (logo, couleurs, typographie, animation et supports).

## Mettre à jour le catalogue

1. Modifier `outils/montres.json` : prix, diamètre, mouvement, e-mail de contact, etc.
2. Lancer `python outils/construire.py`, qui réécrit `index.html`, `variations.html` et `montres/`.

Pour ajouter une couleur de cadran : ajouter une entrée à `variations` dans `outils/montres.json` (références dans l'ordre de la gamme), lancer `python outils/variations.py`, vérifier les images, puis `construire.py`.

Une caractéristique laissée à `null` n'est pas affichée. Ne pas modifier les pages du catalogue à la main : elles seraient écrasées.

## Contenu

| Dossier | Contenu |
|---|---|
| `assets/css/tokens.css` | Couleurs, polices et espacements de la marque |
| `assets/design-pack/logos/` | Logos SVG et PNG, plus le PDF d'origine |
| `assets/design-pack/google-workspace/` | Fichiers sources à importer dans Google Slides, Docs et Sheets |
| `assets/design-pack/papeterie/` | Cartes de visite (PDF, 3 mm de fond perdu) et tampons (SVG, PNG) |
| `assets/design-pack/signature-email/` | Signatures Gmail et leur guide d'installation |
| `assets/montres/` | Images allégées pour le web, tirées du dossier Gamme ; logo corrigé sur les cadrans de cinq modèles |
| `assets/img/cadran-fond.webp` | Lumière et ombre du cadran animé, relevées sur la même photo |
| `assets/img/boitier*.webp` | Boîtier et bracelet du cadran animé, détourés de la photo QGMTBB-001-0° du dossier Gamme |
| `assets/fonts/` | Rokkitt et Inter, licence OFL |

## Modèles Google

- [Présentation (Slides)](https://docs.google.com/presentation/d/1FER1kmxzrjo_mKYbr2wUP3BPkB7i5K13JDsnez2QorY/edit)
- [Lettre (Docs)](https://docs.google.com/document/d/1ZSqONcwjjoli1gGedJ1_nFQpu0sYFgwIiPz8BxDI6gM/edit)
- [Tableau de bord (Sheets)](https://docs.google.com/spreadsheets/d/1StFtgF8Q6abvaYq5UnWBwHGBmnOOwqtiF3-qmXUaUks/edit)

Pour démarrer un document : Fichier, puis Créer une copie.

## À compléter avant diffusion

- Catalogue : prix, étanchéité, garantie et boîtier du modèle GMT manquent ; les autres cotes restent à confirmer sur prototype ; `contact@exemple.fr` est une adresse fictive.
- Les pages sont masquées aux moteurs de recherche (`noindex` et `robots.txt`).
- Les noms, coordonnées, SIRET et chiffres sont fictifs.
- Les valeurs CMJN sont indicatives : demander une épreuve à l'imprimeur.
- La croix blanche sur fond rouge peut rappeler la croix suisse : faire valider le logo par un conseil en marques.
