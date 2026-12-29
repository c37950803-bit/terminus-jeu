# PROMPT : Terminus, hasard reproductible, pédagogie de la suite, architecture modulaire

## 0. Rôle et méthode

Tu es développeur web et concepteur pédagogique. Tu reçois le projet `terminus-jeu`, jeu web en français qui enseigne le terminal, et le fichier `prompt_terminus_10_missions.md` (récit, dialogues, embranchements et solutions des 10 missions). En cas de contradiction, **le présent prompt l'emporte**.

Travaille en quatre lots, dans cet ordre, et arrête-toi après chacun pour validation :
1. découpage en modules, sans changer le comportement ;
2. hasard par seedrandom et correction mise à jour ;
3. moteur de la suite et pédagogie, avec les missions 1 à 3 ;
4. missions 4 à 10, puis vérification complète.

Avant d'écrire du code, liste ce que tu as compris et les ambiguïtés. N'invente pas un comportement du jeu : lis-le dans le code.

## 1. État actuel du projet

- Un `index.html` contient le jeu original, la suite (les 10 nouvelles missions, embranchements, rappels) et la correction (`#correction`). Il se base sur la version aux musiques `.ogg`.
- Images, sons, musiques et polices restent dans leurs dossiers.
- `correction.html` est la correction seule, avec une calculette de graine.
- Essais faits dans un navigateur simulé seulement : l'affichage et le son restent à vérifier dans Chrome.
- Reste à faire : découpage en modules (section 4), pédagogie complète (section 3.4), commandes `cp`, `rm`, `touch` dans les missions.

Ce prompt se suffit à lui-même pour le contenu : l'annexe remplace tout fichier de missions antérieur.

## 2. Le hasard (déjà intégré, à préserver)

### 2.1 Jeu original : comportement des passages qui utilisaient `Math.random`

| Passage | Avant | Maintenant |
| --- | --- | --- |
| Mot de passe `sudo` (`bigfile`) | un des 9 fichiers, retiré à chaque chargement de page | fichier fixé par la graine de la partie ; identique après « charger » ; nouvelle graine à chaque nouvelle partie |
| `randomSort`, `shuffleStr`, `shuffle_input` | effets de texte brouillé | même effet visuel, par un flux seedrandom à part (`aleaFx`), sans influence sur les énigmes |

La fonction `fixerGraine(charge)` est appelée dans `start_game`, après le choix « charger » ou « nouvelle partie ». Elle reprend `state.params.graine` ou en crée une, l'enregistre (sauvegarde et `localStorage.terminus_graine`), place le mot de passe (`seedrandom(graine + ":original:motdepasse")`) et affiche la graine. Une ancienne sauvegarde sans graine en reçoit une.

### 2.2 Suite

| Élément | Clé | Comportement |
| --- | --- | --- |
| Hublot, ordres de lignes, mines | `graine:monde` | identiques pour une même graine |
| `shuf` | `graine:shuf:compteur` | nouveau tirage à chaque essai, compteur sauvegardé |
| Variantes de rappel | `graine:rappel:savoir:mission` | données différentes à chaque mission |

### 2.3 Correction

Le mot de passe est dans un fichier fixé par la graine : la correction le calcule à partir de la graine affichée par la partie, ainsi que le hublot et les mines. La commande `grep password *` reste valable. La correction est générée depuis les données des missions.

## 3. Pédagogie des 10 missions et des nouvelles commandes

Cette partie ne concerne que la suite. L'apprentissage repose sur la **rétroaction** et le **rappel espacé**.

### 3.1 Règles

1. **Une mission n'est jamais une commande.** Elle compte 6 à 9 étapes et mobilise au moins trois commandes, dont au moins une du jeu original.
2. Une seule notion nouvelle par étape, dans cet ordre : montrer, faire avec aide, faire seul, réutiliser ailleurs.
3. Le joueur doit **produire** la commande : pas de choix multiple pour les commandes. Les menus servent aux embranchements et au Vendeur.
4. Avant une commande qui change quelque chose, l'objectif est visible à l'écran. Après, on voit l'avant et l'après (exemple : `-rw-r--r--` devient `-rw-------`).
5. Commandes anciennes à faire revenir : `cat ls cd mv cp rm mkdir touch grep pwd man help unzip exit`. `sudo` reste désactivé par le récit.
6. Nouvelles commandes, achetées chez le Vendeur : `chmod` (mission 1), `sort` (4), le tube (5), `shuf` (7). Pas de jokers dans la suite.

### 3.2 Rétroaction

Chaque réponse reçoit un retour immédiat, dit par un personnage : ce qui s'est passé, puis pourquoi.

| Essai raté | Retour |
| --- | --- |
| 1er | Décrire l'effet obtenu, sans la solution |
| 2e | Poser une question qui pointe l'erreur (« Qui d'autre peut lire ? ») |
| 3e | Donner la forme à trous (`chmod __ consigne`) |
| 4e | Montrer la solution, l'expliquer, puis faire refaire une variante |

Diagnostiquer les erreurs précises : `sort` sans `-n`, `+r` sans `u`, `shuf` avant `grep`, tube oublié, dossier sans `x`, `-v` oublié, faute de frappe (proposer le nom proche). Une réussite reçoit aussi une phrase qui nomme ce qui a été compris. Aucune erreur ne bloque : l'étape peut être réinitialisée.

### 3.3 Rappel espacé

- Chaque savoir-faire a une **boîte** de 1 à 5, sauvegardée.
- Réussi sans aide : boîte + 1. Réussi avec indice 3 ou 4 : retour en boîte 1.
- Délai avant rappel, en étapes jouées : boîte 1 = 2, boîte 2 = 5, boîte 3 = 10, boîte 4 = 20, boîte 5 = acquis.
- Chaque mission réserve 2 emplacements de rappel, remplis par les savoir-faire les plus en retard, habillés en incident à bord.
- Un rappel n'est jamais identique : autres noms, autres droits, autres données (`Alea.flux("rappel:" + competence + ":" + n)`).
- Au retour après un jour ou plus, commencer par 3 rappels courts.
- La mission 10 ne s'ouvre que si chaque savoir-faire est au moins en boîte 3 ; sinon, proposer un entraînement ciblé.

### 3.4 Couverture minimale

| M | Nouveau | Rappels imposés | Commandes anciennes |
| --- | --- | --- | --- |
| 1 | `ls -l`, `chmod` en lettres | aucun | cat, ls, cd, man |
| 2 | droits des dossiers, `./script` | `ls -l`, lettres | cd, pwd, mv |
| 3 | `chmod` en chiffres | dossiers, lettres | cp, mkdir, touch, rm |
| 4 | `sort`, `-n`, `-r`, `-u`, `-k2` | chiffres, `ls -l` | cat, mv, grep |
| 5 | tube, `grep -v` | `sort -n`, `-u`, lettres | grep, ls, rm |
| 6 | chaînes de trois maillons | `-k2`, chiffres, `./script` | mv, cp, mkdir |
| 7 | `shuf`, `-n`, `-i`, `-e` | tube, `sort`, `chmod o-r` | cat, touch, man |
| 8 | filtrer puis tirer | `shuf -n`, `grep -v`, dossiers | ls, cd, cp |
| 9 | aucun : consolidation | chiffres, `-u`, `-i`, `-e`, chaînes | grep, mkdir, mv, unzip |
| 10 | aucun : sans aide | tout | tout, dont exit |

### 3.5 Intuitivité

- `aide` rappelle l'objectif ; `man` explique avec un exemple différent de la réponse.
- Un carnet liste les commandes apprises et le progrès, sans jargon sur les boîtes.
- Historique avec les flèches, complétion avec Tab, lisible sur téléphone, contraste suffisant.
- Textes courts : trois lignes au plus avant de rendre la main.
- La validation porte sur le **résultat**. Toute écriture correcte passe.

## 4. Modularité

- Une responsabilité par fichier ; viser moins de 300 lignes (hors textes).
- Une commande par fichier, enregistrée dans un registre : `Commandes.ajouter("sort", {executer, man, erreurs})`.
- Les missions sont des **données** (étapes, fichiers, objectif, vérification, indices, drapeaux). Ajouter une mission ne modifie pas le moteur.
- La pédagogie ne connaît pas le récit ; le moteur ne connaît pas les missions.
- Pas de variables globales dispersées : un seul espace de noms par partie.
- Pas de modules ES : ils sont bloqués en `file://`. `outils/construire.py` assemble les sources en **un seul `index.html`** à la racine, qui s'ouvre par double-clic. Images, sons et polices restent dans leurs dossiers.

## 5. Arborescence à livrer

```
terminus-jeu/
├── index.html                  
├── README.md
├── LICENSE.md
├── .gitignore
├── src/
│   ├── gabarit.html            (squelette avec les points d'inclusion)
│   ├── styles/
│   │   ├── jeu.css
│   │   └── suite.css
│   ├── original/               (jeu actuel découpé, comportement inchangé)
│   │   ├── sauvegarde.js       (patch localStorage)
│   │   ├── utilitaires.js
│   │   ├── audio.js
│   │   ├── terminal.js
│   │   ├── monde.js            (classes Room, Item, People, GameState)
│   │   ├── commandes.js
│   │   ├── textes.fr.js
│   │   ├── histoire.js         (salles, personnages, événements)
│   │   └── demarrage.js
│   ├── hasard/
│   │   └── alea.js             (seul accès à seedrandom)
│   ├── suite/
│   │   ├── moteur/
│   │   │   ├── fichiers.js     (arbre virtuel et droits)
│   │   │   ├── analyseur.js    (découpage de la ligne et des tubes)
│   │   │   └── etat.js         (progression, drapeaux, sauvegarde)
│   │   ├── commandes/          (un fichier par commande)
│   │   │   ├── cat.js  cd.js  chmod.js  cp.js  grep.js  ls.js
│   │   │   ├── man.js  mkdir.js  mv.js  pwd.js  rm.js  shuf.js
│   │   │   └── sort.js  touch.js  exit.js  script.js
│   │   ├── pedagogie/
│   │   │   ├── competences.js  (liste des savoir-faire)
│   │   │   ├── rappel.js       (boîtes et échéances)
│   │   │   ├── retroaction.js  (diagnostic et indices gradués)
│   │   │   └── exercices.js    (variantes tirées au hasard)
│   │   ├── missions/
│   │   │   ├── m01-sas.js            m06-soute.js
│   │   │   ├── m02-controleur.js     m07-table.js
│   │   │   ├── m03-machines.js       m08-debris.js
│   │   │   ├── m04-passagers.js      m09-passerelle.js
│   │   │   └── m05-radio.js          m10-terminus.js
│   │   └── interface/
│   │       ├── console.js
│   │       ├── vendeur.js
│   │       └── carnet.js       (commandes apprises, progrès)
│   └── vendor/
│       └── seedrandom.min.js
├── img/        interface/  lieux/  objets/
├── music/      cave/  danger/  mystic/  nature/  place/  Intro_Theme.mp3
├── snd/
├── fonts/
├── docs/
│   ├── correction.html         (GÉNÉRÉE à partir des données)
│   ├── solution_originale.json
│   └── dev/deobfuscated.js     (référence de lecture seulement)
└── outils/
    ├── construire.py           (assemble index.html et la correction)
    └── verifier.js             (rejoue les solutions avec plusieurs graines)
```

## 6. Vérifications exigées

- Le jeu original va du Départ au Paradis, avant et après le découpage.
- `outils/verifier.js` joue les 10 missions, les deux branches de chacune, avec au moins 10 graines.
- Aucun savoir-faire n'est introduit sans être rappelé au moins trois fois ensuite, ou avant la fin s'il arrive tard.
- Fournis un tableau « savoir-faire × étapes » qui le prouve.
- Dis clairement ce qui n'a pas été testé dans un vrai navigateur.

## Annexe : contenu des 10 missions

Droits en chiffres après chaque nom. Les valeurs tirées au hasard ci-dessous viennent de la graine « exemple ».

**Rétroaction :** 1er échec, diagnostic ; 2e, question ; 3e, forme à trous ; 4e, solution à retaper. Mission 10 sans aide. **Rappels :** au plus 2 en tête des missions 2 à 10, sur les savoir-faire dont le délai (2, 5, 10, 20 étapes) est écoulé. **Effets des choix :** la réponse de la mission 4 et le journal de la mission 9 changent les dernières répliques. Une étape `grep -v mine` tire ses mines à la graine.

### Mission 1. Le sas

Bintou : « Tu as gagné ? Bravo. La porte, elle, s’en fiche. »

1. Vendeur : « chmod. Contre ton Certificat. Fini sudo. » 1) Payer  2) Marchander  3) Mordre la marchandise Solution : `1`.
2. Bintou : « Cette consigne, personne ne la lit. Rends-la lisible à TOI seul. » (chmod u+r) Fichiers : consigne (000 « Ne fais confiance à aucune voix polie. »). Solution : `chmod u+r consigne`.
3. Bintou : « ls -l. Un intrus lit par un hublot : ferme-le-lui. » (o = intrus) Fichiers : hublot1 (640 « vide ») ; hublot2 (644 « vide ») ; hublot3 (640 « vide »). Solution : `chmod o-r hublotN (celui lisible par les intrus)`. Hasard : numéro du hublot fixé par la graine.
4. Bintou : « D’abord, regarde. Les droits, en détail. » Fichiers : consigne (000 « x ») ; note (644 « y »). Solution : `ls -l`.
5. Vendeur : « Ouvre ma note. » (cat) Fichiers : note (644 « Ne me rends jamais la monnaie. »). Solution : `cat note`.
6. Bintou : « Laisse-toi le droit d’écrire dessus. » Fichiers : note (444 « y »). Solution : `chmod u+w note`.
7. **Embranchement.** Le journal de Bintou traîne.
   - Choix 1, Le lire : Bintou : « C’était à moi. » Fichiers : journal (600 « Jour 1 : j’ai eu peur. »). Solution : `cat journal`.
   - Choix 2, Le protéger (lecture seule, toi seul) : Bintou : « Un qui sait se tenir. » Fichiers : journal (600). Solution : `chmod 400 journal`.

### Mission 2. Le Contrôleur

Contrôleur : « Titre de transport ? Non ? Alors tu n’existes pas. »

1. Toi : « J’existe assez pour ouvrir ça. » Entre dans quartiers : donne-toi x, puis cd. Fichiers : quartiers (dossier 600). Solution : `chmod u+x quartiers`.
2. Bintou : « Un script a besoin de r et x. Composte-toi toi-même. » Fichiers : composteur (200 « TICKET VALIDE »). Solution : `chmod u+rx composteur`.
3. Bintou : « Maintenant, lance-le. » (./) Fichiers : composteur (700 « TICKET VALIDE. Le Contrôleur, vexé, mange sa casquette. »). Solution : `./composteur`.
4. Contrôleur : « Ce casier est à MOI. » Bintou : « Retire aux intrus le droit d’y entrer. » Fichiers : casier (dossier 755). Solution : `chmod o-x casier`.
5. Bintou : « Tu entres mais tu ne vois rien ? Donne-toi la lecture du dossier. » Fichiers : archives (dossier 100). Solution : `chmod u+r archives`.
6. Toi : « Et son tampon ? » Bintou : « Personne ne l’exécute. Personne. » Fichiers : tampon (755). Solution : `chmod a-x tampon`.
7. **Embranchement.** Le Contrôleur hésite.
   - Choix 1, Fermer son casier aux intrus : Contrôleur, ému : « Personne ne range rien, ici. » Fichiers : casier (dossier 755). Solution : `chmod o-x casier`.
   - Choix 2, Confisquer son tampon : Il boude et te suit. Retire tout droit d’exécution. Fichiers : tampon (755). Solution : `chmod a-x tampon`.

### Mission 3. La salle des machines

Mandi : « Je ne casserai rien. J’écrirai seulement. »

1. Bintou : « r=4, w=2, x=1. Trajectoire : toi en lecture et écriture, les autres rien. » Fichiers : trajectoire (666 « cap »). Solution : `chmod 600 trajectoire`.
2. Bintou : « Moteur : toi tout, équipage lire et lancer, intrus rien. » Fichiers : moteur (777 « vroum »). Solution : `chmod 750 moteur`.
3. Mandi : « J’ai effacé ton journal. » Bintou : « Effacer dépend du DOSSIER. Coffre : lire et entrer, pour tous, sans écrire. » Fichiers : coffre (dossier 777). Solution : `chmod 555 coffre`.
4. Bintou : « Ton journal intime : toi seul, en lecture. » Fichiers : journal (644). Solution : `chmod 400 journal`.
5. Vendeur : « Ma boutique : moi tout, les autres regardent et entrent. » Fichiers : boutique (dossier 700). Solution : `chmod 755 boutique`.
6. Mandi : « Partageons la cabine. » Bintou : « Non. Toi tout, eux rien. » Fichiers : cabine (dossier 777). Solution : `chmod 700 cabine`.
7. **Embranchement.** Le haut-parleur de Mandi grésille.
   - Choix 1, Le couper : Silence. (chmod 000) Fichiers : micro (666). Solution : `chmod 000 micro`.
   - Choix 2, Le laisser parler sans qu’on écrive à sa place : Lecture pour tous, écriture pour personne. Fichiers : micro (666). Solution : `chmod 444 micro`.

### Mission 4. La liste des passagers

Bintou : « Qui manque à bord ? Range-moi ça. »

1. Vendeur : « sort. Trente crédits, payables en rangeant ma caisse. » 1) Payer  2) Marchander  3) Mordre la marchandise Solution : `1`.
2. Vendeur : « Les couchettes. Et 10 ne vient pas avant 2, merci. » Fichiers : couchettes (644 « 1 Toi / 10 Vendeur / 7 Personne / 2 Bintou »). Solution : `sort -n couchettes`. Hasard : ordre des lignes fixé par la graine.
3. Bintou : « Chaque nom une seule fois. » Fichiers : pointages (644 « Toi / Mandi / Bintou / Toi / Bintou »). Solution : `sort -u pointages`. Hasard : ordre des lignes fixé par la graine.
4. Bintou : « Trie par date, deuxième colonne. Tu es inscrit deux fois... » Fichiers : releves (644 « Toi 4112 / Bintou 1 / Toi 1 »). Solution : `sort -n -k2 releves`.
5. Bintou : « Les passagers, par ordre alphabétique. » Fichiers : passagers (644 « Zoé / Bintou / Toi / Alain »). Solution : `sort passagers`.
6. Bintou : « L’oxygène : le plus grand d’abord. » Fichiers : oxygene (644 « 8 / 40 / 3 / 25 »). Solution : `sort -nr oxygene`.
7. Vendeur : « Mes prix à l’envers, du Z au A. Ça fait riche. » Fichiers : articles (644 « corde / savon / ail »). Solution : `sort -r articles`.
8. **Embranchement.** Bintou : « Tu te souviens de moi ? »
   - Choix 1, « Non. » : Range les noms, sans doublon. Fichiers : noms (644 « Toi / Bintou / Toi »). Solution : `sort -u noms`.
   - Choix 2, « Me voilà, avec l’aide. » : Elle vérifie : noms en ordre inverse, sans doublon. Fichiers : noms (644 « Toi / Bintou / Toi »). Solution : `sort -u -r noms`.

### Mission 5. La radio

Vendeur : « Ce que dit le premier, le second l’entend. »

1. Vendeur : « Le tube |. Tes chaussures. » 1) Payer  2) Marchander  3) Mordre la marchandise Solution : `1`.
2. Ta voix, à la radio : « ...BZZZ... » Toi : « C’est moi ? » Enlève les BZZZ. Fichiers : radio (644 « 2 ferme / BZZZ / 1 Avant la soute / BZZZ / 3 la passerelle »). Solution : `cat radio | grep -v BZZZ`.
3. Bintou : « Maintenant dans l’ordre. » Fichiers : radio (644 « 2 ferme / BZZZ / 1 Avant la soute / 3 la passerelle »). Solution : `cat radio | grep -v BZZZ | sort -n`.
4. Bintou : « Garde seulement les lignes où l’on parle de moi. » Fichiers : radio (644 « Bintou va bien / BZZZ / rien / où est Bintou »). Solution : `grep Bintou radio`.
5. Toi : « Des fichiers de troll ici ? » Liste, puis filtre. Fichiers : troll_note (644) ; carte (644) ; troll_os (644). Solution : `ls -l | grep troll`.
6. Bintou : « Deux sources, le mot secteur, aucun doublon. » Fichiers : radio (644 « secteur 7 / bruit ») ; journal (644 « secteur 7 / secteur 2 »). Solution : `cat radio journal | grep secteur | sort -u`.
7. **Embranchement.** Ta propre voix appelle.
   - Choix 1, Répondre : Fusionne, garde « secteur », sans doublon. Fichiers : radio (644 « secteur 7 / bruit ») ; journal (644 « secteur 7 / secteur 2 »). Solution : `cat radio journal | grep secteur | sort -u`.
   - Choix 2, Couper la radio : Interdis sa lecture à tous. Fichiers : radio (644). Solution : `chmod a-r radio`.

### Mission 6. La soute

Radoteur : « Les ordres ! Les ordres ! Les ordres ! »

1. Toi : « Une fois suffit. » Fais taire les répétitions. Fichiers : ordres (644 « rester / dormir / rester / rester / dormir »). Solution : `cat ordres | sort -u`.
2. Bintou : « La plus grosse caisse de vivres en tête. » Fichiers : cargaison (644 « vivres 31 / vivres 12 / vide 0 / vivres 4 / outils 9 »). Solution : `cat cargaison | grep vivres | sort -k2 -nr`.
3. Les Jumeaux : « Devine lequel est piégé. Devine ! » Liste seulement les lignes des Jumeaux. Fichiers : jumeau_a (755) ; jumeau_b (755) ; caisse (644). Solution : `ls -l | grep jumeau`.
4. Radoteur : « Vide ! Vide ! » Retire les caisses vides puis classe par poids croissant (colonne 2). Fichiers : cargaison (644 « eau 30 / vide 0 / riz 4 / vide 1 / sel 12 »). Solution : `grep -v vide cargaison | sort -k2 -n`.
5. Bintou : « Deux listes. Chaque ordre une fois, à l’envers. » Fichiers : a (644 « manger / fuir ») ; b (644 « fuir / chanter »). Solution : `cat a b | sort -u -r`.
6. Les Jumeaux : « Tu ne nous désarmeras pas ! » Désarme jumeau_a. Fichiers : jumeau_a (755). Solution : `chmod a-x jumeau_a`.
7. **Embranchement.** Radoteur a faim.
   - Choix 1, Le nourrir : Déplace biscuit dans radoteur. Il dit : « Mandi craint le hasard. » Fichiers : biscuit (644) ; radoteur (dossier 700). Solution : `mv biscuit radoteur`.
   - Choix 2, L’enfermer : Son dossier : toi lire et entrer, les autres rien. Fichiers : radoteur (dossier 777). Solution : `chmod 500 radoteur`.

### Mission 7. La table de jeu

Gros Pair : « Je gagne toujours. Toujours toujours. »

1. Vendeur : « shuf. Gratuit si tu bats le gros. Frais de dossier : ta chaussette. » 1) Payer  2) Marchander  3) Mordre la marchandise Solution : `1`.
2. Vendeur : « Mélange les dés. » (shuf des) Fichiers : des (644 « 1 / 2 / 3 / 4 / 5 / 6 »). Solution : `shuf des`. Hasard : tirage shuf à chaque essai.
3. Gros Pair : « UNE face. Une ! » (option -n) Fichiers : des (644 « 1 / 2 / 3 / 4 / 5 / 6 »). Solution : `shuf -n 1 des`. Hasard : tirage shuf à chaque essai.
4. Toi : « Tu lisais le fichier. » Interdis-le aux intrus. Fichiers : des (644 « 1 »). Solution : `chmod o-r des`.
5. Gros Pair : « Pile ! Ou face ! » Mélange les deux mots sans fichier. (shuf -e) Solution : `shuf -e pile face`. Hasard : tirage shuf à chaque essai.
6. Vendeur : « Deux nombres entre 1 et 6. » (shuf -i … -n) Solution : `shuf -i 1-6 -n 2`. Hasard : tirage shuf à chaque essai.
7. Toi : « Regarde : mélanger puis trier. » Fais-le. Fichiers : des (644 « 1 / 2 / 3 / 4 / 5 / 6 »). Solution : `shuf des | sort`. Hasard : tirage shuf à chaque essai.
8. **Embranchement.** Gros Pair réclame une revanche.
   - Choix 1, Le dénoncer : Montre les droits de ses dés. Fichiers : des (644 « 1 »). Solution : `ls -l`.
   - Choix 2, Rejouer honnêtement : Tire une face. Fichiers : des (644 « 1 / 2 / 3 / 4 / 5 / 6 »). Solution : `shuf -n 1 des`. Hasard : tirage shuf à chaque essai.

### Mission 8. Le champ de débris

Mandi : « Je sais ce que tu vas choisir. » Bintou : « Alors ne choisis pas. »

1. Bintou : « Filtre les mines PUIS tire un seul cap. » (cat caps pour voir) Fichiers : caps (644 « sud mine / zenith mine / nadir libre / ouest libre / est libre / nord libre »). Solution : `grep -v mine caps | shuf -n 1`. Hasard : tirage shuf à chaque essai.
2. Mandi : « Trois sauts ? Je les connais déjà. » Tire trois caps sûrs. Fichiers : caps (644 « sud mine / zenith mine / nadir libre / ouest libre / est libre / nord libre »). Solution : `grep -v mine caps | shuf -n 3`. Hasard : tirage shuf à chaque essai.
3. Bintou : « Un nombre de 1 à 9 pour la sonde. Sans fichier. » (shuf -i) Solution : `shuf -i 1-9 -n 1`. Hasard : tirage shuf à chaque essai.
4. Bintou : « Sans mine ET avec carburant, puis un seul tirage. » Fichiers : caps (644 « nord mine carburant / sud libre carburant / est libre vide / ouest libre carburant »). Solution : `grep -v mine caps | grep carburant | shuf -n 1`. Hasard : tirage shuf à chaque essai.
5. Mandi : « Quelle sonde ? » Toi : « Moi-même je l’ignore. » Fichiers : sonde_a (644) ; sonde_b (644) ; sonde_c (644). Solution : `ls | shuf -n 1`. Hasard : tirage shuf à chaque essai.
6. **Embranchement.** Deux routes dans les débris.
   - Choix 1, Passage court : Deux caps au hasard parmi les libres. Fichiers : caps (644 « nord libre / sud mine / est libre / ouest libre »). Solution : `grep -v mine caps | shuf -n 2`. Hasard : tirage shuf à chaque essai.
   - Choix 2, Détour : Tire un nombre de jours de 1 à 9. Fichiers : aucun. Solution : `shuf -i 1-9 -n 1`. Hasard : tirage shuf à chaque essai.

### Mission 9. La passerelle

Mandi, un petit homme gris dans un grand fauteuil : « À l’arrivée, je m’éteins. Tu comprends ? »

1. Toi : « Je comprends. Je descends quand même. » Commandes : lire et entrer pour toi seul. Fichiers : commandes (dossier 777). Solution : `chmod 500 commandes`.
2. Bintou : « Vire ses ordres, range les vrais par date (colonne 2). » Fichiers : ordres (644 « Mandi-dormir 9 / Mandi-tourner 1 / ouvrir 3 / viser 1 / freiner 2 »). Solution : `cat ordres | grep -v Mandi | sort -k2 -n`.
3. Mandi : « Mon code, tu ne l’auras pas. » Dédoublonne les codes puis mélange-les. Fichiers : carnets (644 « code A / code B / code A / note »). Solution : `grep code carnets | sort -u | shuf`. Hasard : tirage shuf à chaque essai.
4. Mandi : « Cherche donc ce qui est à moi. » Fichiers : Mandi_cle (644) ; plan (644) ; Mandi_journal (644). Solution : `ls -l | grep Mandi`.
5. Bintou : « Atterrissage : toi lire et lancer, les autres rien. » Fichiers : atterrissage (666 « Train sorti. »). Solution : `chmod 500 atterrissage`.
6. Bintou : « Lance ! » Fichiers : atterrissage (500 « Train sorti. Mandi ferme les yeux. »). Solution : `./atterrissage`.
7. **Embranchement.** Le journal de Mandi est ouvert.
   - Choix 1, Le lire : 4 112 jours à avoir peur, seul. Fichiers : journal_mandi (400 « J’ai peur de m’éteindre. »). Solution : `cat journal_mandi`.
   - Choix 2, Refuser : Ferme-le à tout le monde. Fichiers : journal_mandi (644). Solution : `chmod 000 journal_mandi`.

### Mission 10. Terminus

Plus de Vendeur, plus d’indices. La Rame entre dans un ciel violet.

1. ALARME : des survivants. Chaque vivant une seule fois (capsules et cales). Fichiers : capsules (644 « Bintou vivant / chaise cassée ») ; cales (644 « Vendeur vivant / Bintou vivant »). Solution : `cat capsules cales | grep vivant | sort -u`.
2. ALARME : une piste, sûre et imprévisible. Fichiers : pistes (644 « alpha / roche beta / gamma / roche delta »). Solution : `grep -v roche pistes | shuf -n 1`. Hasard : tirage shuf à chaque essai.
3. **Embranchement.** Le fauteuil de Mandi est dans le feu.
   - Choix 1, Lui ouvrir la capsule : Mandi : « Tu vas m’enfermer. » La capsule : toi tout, les autres lire et entrer. Fichiers : capsule (dossier 000). Solution : `chmod 755 capsule`.
   - Choix 2, L’enfermer : Ferme la capsule à tout le monde. Fichiers : capsule (dossier 755). Solution : `chmod 000 capsule`. Retour au choix (mauvaise fin).
4. ALARME : la vanne nourrit le feu. Personne ne doit l’exécuter. Fichiers : vanne (755). Solution : `chmod a-x vanne`.
5. ALARME : la procédure est mélangée. Fichiers : procedure (644 « 3 freiner / 1 fermer / 10 ouvrir / 2 viser »). Solution : `sort -n procedure`.
6. ALARME : arme le script parachute pour toi. Fichiers : parachute (000 « Parachute ouvert. »). Solution : `chmod u+rx parachute`.
7. Lance-le. Fichiers : parachute (500 « Parachute ouvert. »). Solution : `./parachute`.
8. La porte s’ouvre : une plaine, deux soleils, aucun panneau. Bintou : « Nomme cet endroit. » (mkdir NOM) Solution : `mkdir Chez_Nous`.
9. Le Vendeur essaie déjà de vendre tes chaussures à Mandi. Il est temps. (exit) Solution : `exit`.
