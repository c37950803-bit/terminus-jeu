# Terminus — état du dossier

Jeu en une seule page : `Terminus.html` (html, css, js, données et images en
référence locale). Aucun build, aucun serveur obligatoire.

## Fichiers gardés

| Fichier | Rôle |
|---|---|
| `Terminus.html` | Le jeu complet + 3 scripts de patch après le script principal |
| `img/` | 61 images réellement référencées par le jeu |
| `terminal-grotesque-webfont.woff2` / `.woff` | Police du terminal |
| `a_deobfuscated/deobfuscated.js` | Version lisible du script minifié, pour lire et modifier le code |
| `test_cookie_shim.js` | Test : sauvegarde via localStorage en `file://` |
| `test_e2e_chrome.js` | Test : partie, rechargement, reprise de la sauvegarde |
| `test_save_chrome.js` | Test : diagnostic de la sauvegarde |
| `test_kid_event.js` | Test : événement du gamin |
| `test_crossdir.js` | Test : sauvegarde entre deux dossiers |
| `lien github correspondant.txt` | Dépôt distant |

## Patches intégrés à `Terminus.html`

1. **Sauvegarde** (script avant le script principal) : en `file://`, les cookies
   natifs sont bloqués. Le shim redirige `document.cookie` vers `localStorage`.
   Test : `node test_cookie_shim.js Terminus.html`
2. **Copier/coller au clavier** : Ctrl+V colle dans la ligne de commande, Ctrl+C
   copie la sélection (sinon `^C`), Ctrl+X pour le chemin, Ctrl+U efface.
   Une seule copie de ce script : un doublon faisait coller le texte deux fois.
3. **Clic droit** : colle directement le presse-papiers, sans menu, comme un
   terminal Linux. Clic du milieu : sélection primaire. Si du texte est
   sélectionné, le menu natif « Copier » est conservé.

## Nettoyage du 26/12/2026

Supprimés (récupérables par `git checkout <fichier>`) :

- `Terminus_lent.html` : copie de `Terminus.html`, écarts limités à des espaces
  insécables et à deux commentaires. Comportement identique, donc doublon.
- `a.js` et `script_extrait.js` : copies identiques du script minifié déjà
  présent dans `Terminus.html`.
- `img/index*.html` (9 fichiers) : pages web enregistrées par erreur.
- 79 images jamais référencées (`computer_*`, `death.png`, `grass.png`,
  `item_*.gif` en double des `.png`, `loc_stata.gif`, `loc_chasm.gif`, etc.).
- `terminal-grotesque-webfont.eot` et `.ttf` : formats obsolètes. Le `@font-face`
  ne déclare plus que `woff2` et `woff`.

Taille du dossier : 1,9 Mo, dont 413 Ko d'images.

## Vérifications après nettoyage

- `node test_cookie_shim.js Terminus.html` : succès.
- `node test_e2e_chrome.js` : succès (partie, sauvegarde, rechargement, reprise).
- Toutes les images citées par `Terminus.html` existent dans `img/`.

## Règle d'édition

Le code du jeu est minifié dans `Terminus.html`. Le modifier se fait dans les
3 scripts de patch, ajoutés après le script principal. `git diff` doit rester
lisible : indentation de 4 espaces et fins de ligne CRLF, comme le reste du fichier.
