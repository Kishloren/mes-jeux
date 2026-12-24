# Mes jeux

Application web installable (PWA) de jeux pour tablette : Chassé-croisé, Mots codés et Puzzle.
Aucune dépendance, aucun build : fichiers statiques servis tels quels (GitHub Pages).
Cible prioritaire : les tablettes, en mode portrait.

## Contenus

- L'appli n'embarque aucune grille : tout vient des carnets téléchargés depuis le serveur.
  `node tools/validate.js <carnet.json>` vérifie un carnet de chassé-croisé ; `node tools/mots-codes-gen.js
  <Lexique383.tsv> 12 10 <nombre> [graine]` est un générateur de mots codés de référence (Lexique 3, non inclus).
- Chaque jeu a une page d'accueil qui présente ses packs (carnets de grilles, packs d'images) présents
  sur la tablette ; le bouton ＋ ouvre le catalogue du serveur pour ce jeu. L'appli interroge l'API décrite
  dans [docs/specification-bibliotheque.md](docs/specification-bibliotheque.md)
  (`https://www.stansgames.fr/jeux-tablette/api`) et conserve les contenus téléchargés sur l'appareil (IndexedDB).
  Les mots codés sont acceptés aux formats `mes-jeux-carnet-mc` et `mes-jeux-pack-mots-codes`.
- Jeux : Chassé-croisé, Mots codés, Mot mystérieux (`mes-jeux-pack-mot-mysterieux`), Alphamot (`mes-jeux-pack-alphamot`), Mots en zigzag (`mes-jeux-pack-mots-zigzag`), Mots casés (`mes-jeux-pack-mots-cases`), Puzzlettres (`mes-jeux-pack-puzzlettres`, grille croisée en pièces de 3 × 3 à remettre en place, `js/puzzlettres.js`), Sudoku (grilles fabriquées par l'appli, 5 niveaux, `js/sudoku.js`), Mahjong (réussite de tuiles à vider par paires, 5 motifs, `js/mahjong.js` : chaque donne est fabriquée à rebours, donc toujours gagnable ; « Mélanger » redistribue les tuiles restantes de façon gagnable, en remettant au besoin en jeu les dernières paires retirées ; tuiles « riichi-mahjong-tiles » de FluffyStuff, domaine public CC0, `img/mahjong/`), Réussites (Klondike, FreeCell, Spider, Pyramide : donnes fabriquées par l'appli, `js/reussites.js`, jeu de cartes français dessiné en SVG dans `js/cartes.js` ; figures = dessins du portrait de Paris de David Bellot sur toute la carte, LGPL, `img/cartes-paris/`, crédit dans le menu Partie), Puzzle.
- Accueil : six catégories qui remplissent l'écran sans défilement (2 × 3 en portrait, 3 × 2 en paysage) : Jeux de lettres, Casse-têtes (Mahjong, Sudoku), Puzzle, Réussites, Classiques et Jeux de société (ces deux-là vides, marquées « Bientôt »). Les catégories et leurs jeux sont listés dans `CATEGORIES` (`js/app.js`) ; une catégorie à plusieurs jeux ouvre sa page (`#/lettres`, `#/casse-tetes`), et le retour d'un jeu y ramène.
- Aucune photo personnelle ne doit être ajoutée à ce dépôt public.
- Puzzle : l'accueil présente les packs d'images de la tablette ; le bouton ＋ permet d'en télécharger
  et de créer des packs avec ses photos (tablette ou Google Photos, mise en place : `docs/google-photos.md`).
  Les photos sont recadrées, réencodées sans métadonnées, rangées par 12 dans des packs « Mes images »
  et restent sur l'appareil. Un pack personnel n'est jamais effacé : il est archivé (masqué). Les couvertures des packs suivent le § 4 de l'API (`js/couverture.js`),
  avec la police DejaVu Serif Bold (licence libre, `fonts/LICENSE-DejaVu.txt`).

## Règles communes à tous les jeux (public âgé)

Tout jeu, existant ou à venir, suit ces trois règles :

- **Barre commune** : `UI.barre({ retour, titre, actions, annuler, menu, tuto })` ([js/app.js](js/app.js)).
  Toujours dans cet ordre : `← Retour`, titre, boutons propres au jeu (Vérifier…), `↶ Annuler`,
  menu du jeu (`Aide` ou `Partie`), `? Comment jouer`. Quand la place manque, la barre se resserre
  par étapes (libellés courts, puis sans titre, puis « ✓ » pour Vérifier ; classe `facultatif` :
  bouton qui s'efface en dernier recours parce qu'un autre fait la même chose).
- **Annuler commun** : le jeu appelle `UI.Historique.suivre(cléDeSaPartie, { vue })` en s'ouvrant ;
  chaque `UI.Store.set` de cette clé devient un geste annulable. Annuler remet l'état précédent et
  rouvre l'écran ; `UI.Historique.reprise().vue` rend la case choisie. Une partie gagnée (`f` ou
  `fini` à vrai) ne s'annule pas ; `UI.Historique.oublier()` après une nouvelle partie. Un jeu qui
  gère son propre historique (Réussites) passe `annuler: "jeu"`.
- **Tutoriel** : `Tutoriel.ajouter("<id>", { titre, pages })` dans [js/tutoriels.js](js/tutoriels.js)
  (composant : [js/tutoriel.js](js/tutoriel.js)). Une idée par page : une image (outils
  `Tutoriel.dessin` : cartes, grilles, flèches, repère « touchez ici », barre en miniature), un titre,
  deux ou trois phrases courtes en vouvoyant. Plusieurs pages simples plutôt qu'une page chargée.
  Finir par « Vos boutons » puis « Les boutons du haut ». Il s'ouvre de lui-même la première fois
  (`tutoriels-vus`), le bouton `?` le rouvre. Banc : `jeux-tablette/test/appli-tutoriels-visual.js`
  (chaque page sans débordement, texte ≥ 22 px sur tablette, de 320 × 568 au paysage).

## Mise en ligne

Incrémenter `VERSION` dans [sw.js](sw.js) et `VERSION_APP` dans [js/app.js](js/app.js), puis pousser sur GitHub.

## Tester en local

`python -m http.server 8000` puis http://localhost:8000.
L'API n'autorise que l'origine de production (CORS) : pour tester la Bibliothèque en local,
ajouter l'origine locale à `JEUX_TABLETTE_CORS_ORIGINS` côté serveur.

## Sauvegarde

La progression est enregistrée dans le navigateur de l'appareil (localStorage), les contenus téléchargés dans IndexedDB.

`sauvegarde.html` (page d'administration, non reliée à l'appli) exporte dans un fichier JSON les packs
« Mes images » (photos en données base64) et la progression, et les restaure ailleurs : autre navigateur
(Chrome → appli « Accueil » de la tablette), ou après une réinitialisation. Les packs du catalogue ne sont pas
inclus (ils se retéléchargent). Banc : `jeux-tablette/test/sauvegarde-mes-images-cdp.js`.

## Bancs du Mahjong

`node jeux-tablette/test/mahjong-donnes.js [n]` rejoue n donnes par motif, les mélanges et les déblocages ;
`jeux-tablette/test/appli-mahjong-visual.js` vérifie chaque motif à l'écran (tablette, téléphones) et joue des parties au toucher jusqu'à la victoire.
