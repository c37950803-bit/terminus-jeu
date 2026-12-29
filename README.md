# Terminus

Jeu en une seule page : ouvrir `index.html` par double-clic.

Dépôt : https://github.com/c37950803-bit/terminus-jeu.git

## Auteurs et licence

Terminus est un jeu créé par Michele Pratusevich et Shawn Conrad (projet de
classe du MIT, 2014), repris et traduit en français par luffah
(https://github.com/luffah/Terminus), avec des images d'Emma Tolley et un
storyboard de Michaela LaVan et David Zhou.

- Code : GNU GPL v2 (voir `LICENSE.md` et le dépôt d'origine de luffah).
- Sons et musiques : OpenGameArt, auteurs yd, ShwiggityShwag, TinyWorlds,
  celestialghost8, Juhani Junkala (SubspaceAudio), Spring et adn_adn.
  Licences CC0, sauf `music/Intro_Theme.mp3` (CC-BY 3.0, adn_adn).
- Police : Terminal Grotesque par Raphael Bastide (SIL OFL).
- Moteur son : howler.js (MIT).

Au fichier `index.html` : balises meta des auteurs d'origine.

## Contenu

- `index.html` : le jeu complet assemblé, à ouvrir par double-clic.
- `src/` : les sources (voir la structure plus bas).
- `img/` : images (lieux, objets, interface).
- `fonts/` : police du terminal.
- `snd/` : sons.
- `music/` : musiques.
- `docs/` : correction seule.

Tous les fichiers JavaScript, jeu et outil de test, sont dans `src/js/`,
à plat, sans sous-dossier. Seuls les fichiers du jeu sont assemblés dans
`index.html`.

## Ce qui a été fait en plus du jeu d'origine

- Patch sauvegarde : quand les cookies sont bloqués (ouverture par double-clic,
  `file://`), la sauvegarde passe par `localStorage`.
- Patch copier/coller au clavier et clic droit.
- Corrections : aide de `man cp`, texte d'erreur `item_cmd_unknown` pour
  `unzip`.
- Sons et musiques manquants récupérés de OpenGameArt (mêmes fichiers que le
  jeu d'origine), et rangement du dossier.

## Hasard

`src/js/seedrandom.min.js` (David Bau, licence MIT) expose
`Math.seedrandom` ; avec l'option `{ global: false }`, il rend un générateur
indépendant et laisse `Math.random` intact.

- `src/js/alea.js` est le **seul** accès à seedrandom :
  - `Alea.definir(graine)` fixe la graine (et l'écrit dans
    `localStorage.terminus_graine`) ;
  - `Alea.nouvelle()` tire une nouvelle graine ;
  - `Alea.valeur(cle)`, `Alea.entier(cle, min, max)`, `Alea.flux(cle)`
    donnent un flux stable par clé : `graine + ":" + cle` ;
  - `Alea.stable(cle)` donne un flux neuf à chaque appel, pour un ordre fixe ;
  - `Alea.fx()` est un flux à part, pour les textes brouillés seulement.
- `fixerGraine(charge)` dans `src/js/demarrage.js` est appelée dans
  `start_game` après le choix « charger » ou « nouvelle partie ». Elle reprend
  `state.params.graine` (sauvegarde) ou crée une graine. Une ancienne sauvegarde
  sans graine en reçoit une.
- Le mot de passe `sudo` est placé dans `L.txt`…`W.txt` selon la clé
  `original:motdepasse`. `grep password *` reste valable.
- `randomSort`, `shuffleStr` et `shuffle_input` utilisent `Alea.fx()`.
- La graine est affichée en bas à droite du terminal (`#graine`) et par une
  notification au démarrage.
- `docs/correction.html` : calculette de graine, générée par
  `python outils/construire.py`. Elle calcule le fichier du mot de passe, le
  hublot de la mission 1 et les mines de la mission 8. Elle accepte
  `?graine=EXEMPLE` dans l'adresse.

## Suite du jeu : 10 missions

La suite reprend après la victoire : elle s'ouvre seule peu après le texte de fin
du Paradis. Le bouton `Missions` n'apparaît qu'après la fermeture de la suite, pour
la rouvrir. `index.html?suite=1` l'ouvre aussi.

- `src/js/fichiers.js` : arbre de fichiers virtuel, droits en 9 lettres.
- `src/js/analyseur.js` : découpe la ligne et les tubes `|`.
- `src/js/executeur.js` : joue une ligne, lance `./programme`.
- `src/js/etat.js` : progression, drapeaux, boîtes, `localStorage`.
- `src/js/session.js` : enchaîne les étapes d'une mission.
- `src/js/` : une commande par fichier, dans le registre `Commandes.ajouter`
  (`cat cd chmod cp exit grep ls man mkdir mv pwd rm shuf sort touch`),
  `commandes-registre.js`.
- `src/js/competences.js`, `exercices.js` (variantes tirées à la graine),
  `rappel.js` (boîtes et rappels imposés), `entrainement.js` (entraînement
  ciblé avant la mission 10), `retroaction.js` (diagnostic, indices gradués).
- `src/js/m01-sas.js` … `m10-terminus.js` : les 10 missions en données, plus
  `missions-registre.js` et `verifications.js` (aides communes). Ajouter une
  mission ne touche pas au moteur.
- `src/js/console.js` (écran, historique, Tab), `vendeur.js`, `carnet.js`.
- `src/suite.css` : style de la console.

Commandes utiles : `aide`, `man <commande>`, `carnet`, `quitter`.
La mission 10 ne s'ouvre que si chaque savoir-faire est au moins en boîte 3 ;
sinon, trois variantes par savoir-faire faible sont proposées.
Les réponses des branches 4 et 9 changent les dernières répliques.
`node src/js/verifier.js [graines]` rejoue les 10 missions, les deux branches,
sur plusieurs graines.

## Couverture des savoir-faire

Chiffres : nombre d'étapes qui travaillent le savoir-faire dans la mission.
`r` : rappel imposé en tête de mission (compté une fois).

| Savoir-faire | M1 | M2 | M3 | M4 | M5 | M6 | M7 | M8 | M9 | M10 | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ls_l` | 2 | 1r |  | 1r |  |  | 1 |  | 1 |  | 6 |
| `chmod_lettres` | 4 | 3r | 1r |  | 2r | 1 | 1 |  |  | 1 | 13 |
| `dossier_droits` |  | 4 | 1r |  |  | 2 |  | 1r |  | 3 | 11 |
| `script` |  | 2 |  |  |  |  |  |  | 1 | 2 | 5 |
| `chmod_chiffres` | 1 |  | 8 | 1r |  | 1r |  |  | 4r |  | 15 |
| `sort` |  |  |  | 8 | 1r | 1r | 1r |  |  | 2r | 13 |
| `tube` |  |  |  |  | 6 |  | 1r | 2 | 1 |  | 10 |
| `shuf` |  |  |  |  |  |  | 6 | 5r |  | 2r | 13 |
| `chaine` |  |  |  |  |  | 5 |  | 1 | 3r | 1 | 10 |

Chaque savoir-faire revient au moins trois fois après son introduction.

## Structure des sources

- `src/gabarit.html` : squelette du jeu, avec les points d'inclusion (`@@CSS:`,
  `@@JS:`).
- `src/gabarit-correction.html` : squelette de la page de correction.
- `src/jeu.css`, `src/suite.css`, `src/correction.css` : styles.
- `src/js/` : tous les JavaScript, à plat.
  - `seedrandom.min.js`, `alea.js` : hasard reproductible.
  - jeu d'origine découpé, comportement inchangé : `sauvegarde.js` (patch
    cookies vers `localStorage`), `utilitaires.js`, `audio.js`,
    `textes.fr.js`, `terminal.js`, `monde.js`, `commandes.js`,
    `demarrage.js`, `histoire.js`, `patches.js` (copier/coller).
  - suite : `fichiers.js`, `analyseur.js`, `executeur.js`, `etat.js`,
    `session.js`, les commandes, la pédagogie, les missions, l'interface,
    `correction.js`.
  - `verifier.js` : outil de test (Node), non chargé par le jeu.
- `docs/correction.html` : fichier généré.
- `outils/construire.py` : assemble `index.html` et la correction
  (`python outils/construire.py`).

Ordre d'inclusion obligatoire (le code le vérifie au chargement) : `sauvegarde`,
`utilitaires`, `audio`, `textes.fr`, `terminal`, `monde`, `commandes`,
`demarrage`, `histoire`, `patches`.
