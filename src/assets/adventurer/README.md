# Calques de l'aventurier (mini-jeu « La Taverne du d20 »)

Chaque fichier est un calque autonome. L'avatar les empile dans cet ordre :

| Ordre | Dossier / fichier              | Rôle                               |
| ----- | ------------------------------ | ---------------------------------- |
| 1     | `hair/back-<coiffure>.svg`     | cheveux derrière la tête           |
| 2     | `body/<classe>.svg`            | corps, tenue, arme                 |
| 3     | `head/<race>.svg`              | visage + oreilles                  |
| 4     | `race-extra/<race>.svg`        | par-dessus le visage (barbe…)      |
| 5     | `hair/front-<coiffure>.svg`    | frange, masse avant                |
| 6     | `race-top/<race>.svg`          | par-dessus les cheveux (cornes…)   |
| 7     | `headgear/<classe>.svg`        | couvre-chef de classe              |

Ennemis : `enemies/<id>.svg` (cadre 64 × 64) — gobelin, brigand, kobold,
assassin, ogre. `dragon.svg` est gardé de côté pour un futur combat de boss.
Le dessin doit trahir la tendance de l'ennemi (voir `ENEMIES`) : c'est l'indice
qui permet au joueur de deviner son coup.

Les identifiants (`elfe`, `long`, `magicien`…) sont ceux de
`src/components/game/adventurerData.ts`. **Un calque absent est ignoré** :
inutile de créer des fichiers vides (ex. pas de `hair/back-court.svg` si la
coiffure n'a rien derrière).

## Gabarit

- Cadre **64 × 96** (ou un multiple : 640 × 960 fonctionne, tant que le ratio
  2:3 est respecté). Toujours exporter **le cadre entier**, même vide en partie :
  c'est ce qui garantit l'alignement sans aucun positionnement dans le code.
- Proportions chibi :
  - visage : ellipse centrée en **(32, 40)**, de y 25 à y 55 ;
  - masse de cheveux : y ≈ 12 → 44 ;
  - corps : y ≈ 52 → 77, mains vers (17, 67) et (47, 67) ;
  - jambes + bottes : y ≈ 76 → 93 ;
  - cornes, chapeaux : y 0 → 20.
- Trait brun chaud `#4A2A22`, épaisseur ≈ 1.6 (sur la base 64 × 96).

## Couleurs personnalisables

Dessine avec ces deux couleurs repères, elles sont remplacées automatiquement
(teint, couleur et coupe de cheveux par race et par sexe : `RACES` dans
`adventurerData.ts`) :

| Couleur repère       | Devient                                   |
| -------------------- | ----------------------------------------- |
| `#FF00FF` (magenta)  | couleur des cheveux de la race            |
| `#00FF00` (vert)     | teint de la race                          |

Les reflets / ombres peuvent rester en couleurs fixes semi-transparentes
(ex. `rgba(255,255,255,0.55)`), ils s'adaptent à toutes les teintes.

## Export depuis Figma

1. Un frame 64 × 96 par calque, nommé comme le fichier (`head/elfe`).
2. Export **SVG**, options « Outline text » cochée, « Include id » au choix
   (les id sont préfixés automatiquement pour éviter les collisions).
3. Déposer le fichier dans le bon dossier : il apparaît aussitôt en dev (HMR).

Pour ajouter une **race** ou une **classe** : déposer `head/<id>.svg` (ou
`body/<id>.svg`), puis ajouter une entrée dans `adventurerData.ts`. En dev, la
console signale les têtes / corps manquants.
