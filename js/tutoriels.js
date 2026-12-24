// Contenu des tutoriels, un par jeu (voir tutoriel.js). Règle d'écriture, pour un public âgé :
// une idée par page, deux ou trois phrases courtes, des mots de tous les jours, une image qui
// montre le geste. Chaque tutoriel finit par ses boutons, puis par la page commune « Les boutons
// du haut » (Retour, Annuler, Comment jouer).
// Un jeu à venir ajoute son tutoriel ici, avec Tutoriel.ajouter("<id>", { titre, pages }).
(function () {
  "use strict";

  const { scene, fleche, toucher, carte, place, tapis, texte, grille, trait, legende, barre } = window.Tutoriel.dessin;
  const R = "←&nbsp;Retour", A = "↶&nbsp;Annuler", T = "?&nbsp;Comment&nbsp;jouer";
  const ajouter = window.Tutoriel.ajouter;

  // Dernière page de tous les tutoriels. boutons : la barre du jeu, en miniature.
  const pageHaut = (boutons, retour) => ({
    titre: "Les boutons du haut",
    image: barre(boutons, [R, A, T]),
    texte: legende([
      [R, retour],
      [A, "efface vos derniers gestes, un par un."],
      [T, "montre de nouveau ces explications."],
    ]),
  });
  const pageBoutons = (boutons, entoures, lignes) => ({ titre: "Vos boutons", image: barre(boutons, entoures), texte: legende(lignes) });

  // ======================================================================
  // Réussites
  // ======================================================================
  // Couleurs : 0 pique, 1 cœur, 2 carreau, 3 trèfle ; rangs 1 (as) à 13 (roi), 0 = dos.
  const W = 100; // largeur d'une carte dans les images
  const pageBut = {
    titre: "Le but du jeu",
    image: scene(600, 230, tapis(600, 230)
      + carte(30, 45, W, 1, 1) + carte(80, 45, W, 1, 2) + carte(130, 45, W, 1, 3)
      + texte(330, 115, "…", 60, { couleur: "#ffffff" })
      + carte(430, 45, W, 1, 13)),
    texte: "<p>Rangez toutes les cartes en <b>quatre piles</b>, une par couleur&nbsp;: ♠ ♥ ♦ ♣.</p><p>Chaque pile commence par l'<b>as</b> et monte jusqu'au <b>roi</b>.</p>",
  };
  const pageAlterner = {
    titre: "Dans les colonnes",
    image: scene(600, 300, tapis(600, 300)
      + carte(120, 20, W, 0, 9) + carte(120, 70, W, 1, 8) + carte(120, 120, W, 3, 7)
      + carte(400, 120, W, 2, 6, { halo: true })
      + fleche(400, 170, 240, 200, 0.3)),
    texte: "<p>Une carte se pose sur la carte <b>juste au-dessus</b>&nbsp;: un 6 sur un 7.</p><p>Les couleurs alternent&nbsp;: <b>rouge sur noire</b>, noire sur rouge.</p>",
  };
  const pageGestes = {
    titre: "Déplacer une carte",
    image: scene(600, 300, tapis(600, 300)
      + carte(90, 20, W, 0, 9) + carte(90, 70, W, 1, 8)
      + carte(390, 100, W, 3, 7)
      + fleche(400, 150, 215, 145, 0.3) + toucher(440, 170)),
    texte: "<p>Faites <b>glisser</b> la carte avec le doigt jusqu'à sa nouvelle place.</p><p>Ou plus simple&nbsp;: <b>touchez</b>-la une fois. Elle va toute seule à la meilleure place.</p>",
  };

  ajouter("klondike", {
    titre: "Klondike",
    pages: [
      pageBut,
      pageAlterner,
      pageGestes,
      {
        titre: "La pioche",
        image: scene(600, 230, tapis(600, 230)
          + carte(40, 45, W, 0, 0) + toucher(90, 115)
          + fleche(160, 80, 280, 80, 0.3)
          + carte(300, 45, W, 3, 4) + carte(330, 45, W, 1, 10) + carte(360, 45, W, 2, 12)),
        texte: "<p>Touchez le paquet, en <b>haut à gauche</b>, pour retourner des cartes.</p><p>Quand il est vide, touchez-le encore&nbsp;: les cartes reviennent.</p>",
      },
      {
        titre: "Une colonne vide",
        image: scene(600, 230, tapis(600, 230)
          + place(110, 45, W) + carte(390, 45, W, 0, 13, { halo: true })
          + fleche(390, 100, 225, 100, 0.25)),
        texte: "<p>Seul un <b>roi</b> peut aller dans une colonne vide.</p><p>Les cartes posées sur lui le suivent.</p>",
      },
      pageBoutons([R, "Ranger", A, "Partie", T], ["Ranger", "Partie"], [
        ["Ranger", "monte sur les piles les cartes qui peuvent y aller."],
        ["Partie", "nouvelle donne, avec une ou trois cartes à retourner."],
      ]),
      pageHaut([R, "Ranger", A, "Partie", T], "revient au choix des réussites. La partie est gardée."),
    ],
  });

  ajouter("freecell", {
    titre: "FreeCell",
    pages: [
      pageBut,
      { ...pageAlterner, texte: pageAlterner.texte + "<p>Toutes les cartes sont visibles dès le départ.</p>" },
      {
        titre: "Les quatre cases libres",
        image: scene(600, 300, tapis(600, 300)
          + carte(20, 20, 90, 2, 11) + place(125, 20, 90) + place(230, 20, 90) + place(335, 20, 90)
          + carte(470, 150, 90, 0, 5, { halo: true })
          + fleche(480, 190, 170, 120, -0.3)),
        texte: "<p>En haut à gauche, quatre cases gardent chacune <b>une carte</b>, n'importe laquelle.</p><p>Une colonne vide accepte aussi n'importe quelle carte.</p>",
      },
      pageGestes,
      {
        titre: "Plusieurs cartes à la fois",
        image: scene(600, 300, tapis(600, 300)
          + carte(80, 20, W, 3, 10)
          + carte(380, 20, W, 1, 9, { halo: true }) + carte(380, 70, W, 0, 8) + carte(380, 120, W, 1, 7)
          + fleche(380, 90, 200, 90, 0.3)),
        texte: "<p>Une suite bien rangée se déplace d'un seul coup.</p><p>Plus il reste de cases libres, plus la suite peut être longue.</p>",
      },
      pageBoutons([R, "Ranger", A, "Partie", T], ["Ranger", "Partie"], [
        ["Ranger", "monte sur les piles les cartes qui peuvent y aller."],
        ["Partie", "nouvelle donne, ou la même depuis le début."],
      ]),
      pageHaut([R, "Ranger", A, "Partie", T], "revient au choix des réussites. La partie est gardée."),
    ],
  });

  ajouter("spider", {
    titre: "Spider",
    pages: [
      {
        titre: "Le but du jeu",
        image: scene(600, 220, tapis(600, 220)
          + Array.from({ length: 13 }, (_, i) => carte(20 + i * 37, 40, 96, 0, 13 - i)).join("")),
        texte: "<p>Formez des suites complètes, du <b>roi</b> jusqu'à l'<b>as</b>, dans la même couleur.</p><p>Une suite complète quitte le jeu toute seule.</p>",
      },
      {
        titre: "Poser une carte",
        image: scene(600, 260, tapis(600, 260)
          + carte(120, 20, W, 3, 9) + carte(120, 70, W, 0, 8)
          + carte(400, 90, W, 1, 7, { halo: true })
          + fleche(400, 140, 240, 150, 0.3)),
        texte: "<p>Une carte se pose sur la carte <b>juste au-dessus</b>&nbsp;: un 7 sur un 8.</p><p>La couleur n'a pas d'importance.</p>",
      },
      {
        titre: "Déplacer plusieurs cartes",
        image: scene(600, 300, tapis(600, 300)
          + carte(80, 20, W, 1, 10)
          + carte(380, 20, W, 0, 9, { halo: true }) + carte(380, 70, W, 0, 8) + carte(380, 120, W, 0, 7)
          + fleche(380, 90, 200, 90, 0.3)),
        texte: "<p>Des cartes qui se suivent <b>dans la même couleur</b> se déplacent ensemble.</p><p>Faites glisser la première&nbsp;: les autres suivent.</p>",
      },
      {
        titre: "Distribuer",
        image: scene(600, 260, tapis(600, 260)
          + carte(460, 20, W, 0, 0) + carte(470, 20, W, 0, 0) + toucher(530, 90)
          + fleche(460, 130, 300, 190, -0.2)
          + carte(40, 110, 80, 1, 5) + carte(140, 110, 80, 0, 11) + carte(240, 110, 80, 0, 2)),
        texte: "<p>Touchez le paquet, en <b>haut à droite</b>&nbsp;: une carte tombe sur chaque colonne.</p><p>Avant cela, aucune colonne ne doit être vide.</p>",
      },
      {
        titre: "Une colonne vide",
        image: scene(600, 230, tapis(600, 230)
          + place(110, 45, W) + carte(390, 45, W, 0, 6, { halo: true })
          + fleche(390, 100, 225, 100, 0.25)),
        texte: "<p>Une colonne vide accepte <b>n'importe quelle carte</b>.</p>",
      },
      pageGestes,
      pageBoutons([R, A, "Partie", T], ["Partie"], [
        ["Partie", "nouvelle donne, avec une, deux ou quatre couleurs. Une seule couleur, c'est le plus facile."],
      ]),
      pageHaut([R, A, "Partie", T], "revient au choix des réussites. La partie est gardée."),
    ],
  });

  // Petite pyramide de trois rangées ; voiles : cartes recouvertes.
  const pyramide = (voiles) => {
    const cartes = [[5, 1], [9, 3], [12, 0], [2, 1], [7, 2], [6, 0]];
    let s = "", k = 0;
    for (let r = 0; r < 3; r++) for (let i = 0; i <= r; i++, k++) {
      const [rg, c] = cartes[k];
      s += carte(250 - r * 55 + i * 110, 15 + r * 70, W, c, rg, { voile: voiles && r < 2 });
    }
    return s;
  };
  ajouter("pyramide", {
    titre: "Pyramide",
    pages: [
      {
        titre: "Le but du jeu",
        image: scene(600, 300, tapis(600, 300) + pyramide(false)),
        texte: "<p>Démontez la pyramide&nbsp;: retirez toutes ses cartes, <b>deux par deux</b>.</p>",
      },
      {
        titre: "Faire 13",
        image: scene(600, 230, tapis(600, 230)
          + carte(80, 45, W, 1, 6) + texte(235, 115, "+", 64, { couleur: "#ffffff" })
          + carte(290, 45, W, 3, 7) + texte(480, 115, "= 13", 52, { couleur: "#ffffff" })),
        texte: "<p>Deux cartes s'en vont ensemble quand leurs valeurs font <b>13</b>.</p><p>Par exemple un 6 et un 7.</p>",
      },
      {
        titre: "La valeur des cartes",
        image: scene(600, 250, tapis(600, 250)
          + [[1, 1, "1"], [0, 11, "11"], [1, 12, "12"], [3, 13, "13"]].map(([c, r, v], i) => carte(30 + i * 145, 20, W, c, r) + texte(80 + i * 145, 205, v, 38, { couleur: "#ffffff" })).join("")),
        texte: "<p>L'as vaut 1, le valet 11, la dame 12.</p><p>Le <b>roi</b> vaut 13 à lui seul&nbsp;: il s'en va tout seul.</p>",
      },
      {
        titre: "Les cartes libres",
        image: scene(600, 300, tapis(600, 300) + pyramide(true)),
        texte: "<p>On ne peut prendre que les cartes que <b>rien ne recouvre</b>.</p><p>Les cartes grisées attendent leur tour.</p>",
      },
      {
        titre: "Retirer des cartes",
        image: scene(600, 230, tapis(600, 230)
          + carte(80, 45, W, 2, 4, { halo: true }) + toucher(130, 115)
          + carte(290, 45, W, 0, 9) + toucher(340, 115)
          + carte(470, 45, W, 3, 13) + toucher(520, 115)),
        texte: "<p>Touchez une carte, puis celle qui complète 13.</p><p>Un roi s'en va d'un simple toucher.</p>",
      },
      {
        titre: "La pioche",
        image: scene(600, 230, tapis(600, 230)
          + carte(60, 45, W, 0, 0) + toucher(110, 115)
          + fleche(180, 80, 300, 80, 0.3)
          + carte(320, 45, W, 1, 8)),
        texte: "<p>Touchez le paquet pour retourner une carte. Elle peut servir à faire 13.</p><p>Le paquet peut être repris deux fois.</p>",
      },
      pageBoutons([R, A, "Partie", T], ["Partie"], [
        ["Partie", "nouvelle donne, ou la même depuis le début."],
      ]),
      pageHaut([R, A, "Partie", T], "revient au choix des réussites. La partie est gardée."),
    ],
  });

  // ======================================================================
  // Jeux de lettres et de chiffres
  // ======================================================================
  const RETOUR_GRILLES = "revient à la liste des grilles. Rien n'est perdu.";
  const VAA = [R, "Vérifier", A, "Aide", T];
  // Rangée de touches d'un clavier, la touche « appuyee » marquée d'un repère.
  const touches = (x, y, lettres, appuyee, t = 56) => lettres.split("").map((l, i) => {
    const X = x + i * (t + 8);
    return `<rect x="${X}" y="${y}" width="${t}" height="${t}" rx="10" fill="#ffffff" stroke="#1f5fa8" stroke-width="3"/>`
      + texte(X + t / 2, y + t / 2, l, t * 0.5, { couleur: "#153f70" })
      + (l === appuyee ? toucher(X + t * 0.85, y + t * 0.85, 18) : "");
  }).join("");
  // Case définition (fond bleu clair), texte sur une ou deux lignes.
  const caseDef = (x, y, t, lignes) => `<rect x="${x}" y="${y}" width="${t}" height="${t}" fill="#dbe8f7" stroke="#1d2733" stroke-width="2"/>`
    + lignes.map((l, i) => texte(x + t / 2, y + t * (lignes.length === 1 ? 0.5 : 0.32 + i * 0.36), l, t * 0.24, { couleur: "#153f70" })).join("");

  ajouter("mots-codes", {
    titre: "Mots codés",
    pages: [
      {
        titre: "Le but du jeu",
        image: scene(600, 250, grille(200, 15, ["3 2A 1 4", "2A # 5 #", "1 5 4 6"], { t: 70, nombres: true, marques: { "0,1": "vert", "1,0": "vert" } })),
        texte: "<p>Chaque <b>nombre</b> cache une lettre. Le même nombre cache toujours la même lettre.</p><p>Retrouvez toutes les lettres.</p>",
      },
      {
        titre: "Écrire une lettre",
        image: scene(600, 320, grille(160, 10, ["3 2A 1L 4", "2A # 5 #", "1L 5 4 6"], { t: 70, nombres: true, marques: { "0,1": "vert", "1,0": "vert", "0,2": "sel", "2,0": "lie" } })
          + touches(190, 245, "KLM", "L")),
        texte: "<p>Touchez une case, puis une lettre du clavier.</p><p>Elle s'écrit dans <b>toutes les cases</b> qui portent le même nombre.</p>",
      },
      {
        titre: "Les lettres vertes",
        image: scene(600, 250, grille(200, 15, ["3 2A 1 4", "2A # 5 #", "1 5 4 6"], { t: 70, nombres: true, marques: { "0,1": "vert", "1,0": "vert" } })),
        texte: "<p>Les lettres <b>en vert</b> sont données au départ, pour vous aider à commencer.</p>",
      },
      pageBoutons(VAA, ["Vérifier", "Aide"], [
        ["Vérifier", "montre en rouge les lettres fausses."],
        ["Aide", "montre la lettre d'un nombre, ou efface toute la grille."],
        ["◀ ▶", "passent au nombre précédent ou suivant."],
        ["⌫", "efface la lettre."],
      ]),
      pageHaut(VAA, RETOUR_GRILLES),
    ],
  });

  ajouter("alphamot", {
    titre: "Alphamot",
    pages: [
      {
        titre: "Le but du jeu",
        image: scene(620, 220, caseDef(10, 70, 90, ["AEIST", "T ↴"]) + fleche(105, 115, 160, 115, 0)
          + grille(170, 80, ["A T T I S E"], { t: 70 })),
        texte: "<p>Chaque définition donne les lettres du mot, rangées dans l'<b>ordre alphabétique</b>.</p><p>AEISTT donne ATTISE&nbsp;: remettez les lettres dans le bon ordre.</p>",
      },
      {
        titre: "Les mots de deux lettres",
        image: scene(600, 200, caseDef(170, 55, 90, ["**", "→"]) + grille(260, 55, ["L E"], { t: 90 })),
        texte: "<p><b>**</b> annonce un mot de deux lettres.</p><p>Devinez-le grâce aux mots qui le croisent.</p>",
      },
      {
        titre: "Écrire",
        image: scene(600, 300, grille(150, 10, ["A T T I", "# . . .", "L . . ."], { t: 70, marques: { "1,1": "sel", "1,2": "lie", "1,3": "lie" } })
          + toucher(255, 115) + touches(200, 235, "RST", "S")),
        texte: "<p>Touchez une case ou une définition, puis tapez les lettres.</p><p>Touchez de nouveau la case pour écrire dans l'<b>autre sens</b>.</p>",
      },
      pageBoutons(VAA, ["Vérifier", "Aide"], [
        ["Vérifier", "montre en rouge les lettres fausses."],
        ["Aide", "montre une lettre ou un mot, ou efface toute la grille."],
        ["◀ ▶", "passent au mot précédent ou suivant."],
        ["⌫", "efface une lettre."],
      ]),
      pageHaut(VAA, RETOUR_GRILLES),
    ],
  });

  ajouter("chasse-croise", {
    titre: "Chassé-croisé",
    pages: [
      {
        titre: "Le but du jeu",
        image: scene(620, 230,
          `<rect x="10" y="20" width="250" height="64" rx="8" fill="#cfe2fb"/>` + texte(135, 52, "Animal qui ronronne", 22, { couleur: "#153f70" })
          + grille(280, 20, ["4C 9H 2A 7T"], { t: 64, nombres: true })
          + grille(150, 140, ["1 2A 3 4C", "# 7T 8 9H"].map((r) => r), { t: 44, nombres: true })),
        texte: "<p>Trouvez les mots grâce aux définitions.</p><p>Chaque lettre porte un numéro&nbsp;: elle se recopie toute seule dans la <b>grande grille</b>, qui forme une citation.</p>",
      },
      {
        titre: "Écrire une lettre",
        image: scene(600, 280, grille(160, 10, ["4C 9H 2 7"], { t: 70, nombres: true, marques: { "0,2": "sel", "0,3": "lie" } })
          + toucher(335, 45) + touches(190, 150, "ABC", "A")),
        texte: "<p>Touchez une case, puis une lettre du clavier.</p><p>Les flèches ◀ ▶ changent de case, ⌫ efface.</p>",
      },
      {
        titre: "L'auteur et le titre",
        image: scene(600, 200, `<rect x="40" y="70" width="170" height="64" rx="8" fill="#e3edf9"/>` + texte(125, 102, "Auteur et titre", 22, { couleur: "#153f70" })
          + grille(230, 70, ["1H 6U 11G 15O"], { t: 64, nombres: true })),
        texte: "<p>La ligne « Auteur et titre » se remplit elle aussi.</p><p>Elle révèle qui a écrit la citation, et où.</p>",
      },
      {
        titre: "L'affichage",
        image: barre([R, "N°", "A<small>A</small>", "Vérifier", A, "Aide", T], ["N°", "A<small>A</small>"]),
        texte: legende([
          ["N°", "montre ou cache les numéros de la grande grille."],
          ["A<small>A</small>", "grossit ou réduit le texte des définitions."],
        ]),
      },
      pageBoutons([R, "N°", "A<small>A</small>", "Vérifier", A, "Aide", T], ["Vérifier", "Aide"], [
        ["Vérifier", "montre en rouge les lettres fausses."],
        ["Aide", "montre une lettre ou un mot, ou efface tout."],
      ]),
      pageHaut([R, "N°", "A<small>A</small>", "Vérifier", A, "Aide", T], RETOUR_GRILLES),
    ],
  });

  // Mot mystérieux et mots en zigzag : même grille de lettres.
  const LETTRES = ["C H A T S", "R O S E L", "M I E L A", "S O E U R", "B L E N E"];
  ajouter("mot-mysterieux", {
    titre: "Mot mystérieux",
    pages: [
      {
        titre: "Le but du jeu",
        image: scene(600, 280, grille(160, 15, LETTRES) + trait(160, 15, [[0, 0], [0, 3]]) + trait(160, 15, [[1, 0], [4, 3]], 50, "#8ce99a")
          + texte(470, 60, "CHAT", 28, { ancre: "start" }) + texte(470, 110, "RIEN", 28, { ancre: "start" }) + texte(470, 160, "MIEL", 28, { ancre: "start" })),
        texte: "<p>Les mots de la liste sont cachés dans la grille.</p><p>Ils se lisent <b>en ligne droite</b>, dans tous les sens, même en diagonale.</p>",
      },
      {
        titre: "Entourer un mot",
        image: scene(600, 280, grille(160, 15, LETTRES) + trait(160, 15, [[2, 0], [2, 3]])
          + toucher(185, 140) + fleche(190, 165, 320, 165, -0.2) + toucher(335, 140)),
        texte: "<p>Faites <b>glisser le doigt</b> de la première à la dernière lettre du mot.</p><p>Ou touchez la première lettre, puis la dernière.</p>",
      },
      {
        titre: "Le mot mystérieux",
        image: scene(600, 280, grille(175, 10, ["C H A T", "R O S E"], { t: 50, marques: { "0,0": "pale", "0,1": "pale", "0,2": "pale", "0,3": "pale", "1,0": "jaune", "1,1": "pale", "1,2": "jaune", "1,3": "jaune" } })
          + fleche(225, 120, 250, 190, 0.2) + grille(200, 185, ["R . ."], { t: 60 })),
        texte: "<p>Tous les mots trouvés, il reste des lettres <b>en jaune</b>.</p><p>Faites-les glisser dans les cases sous la grille pour former le mot mystérieux.</p>",
      },
      pageBoutons([R, A, "Aide", T], ["Aide"], [
        ["Aide", "montre un mot quelques secondes. À la fin, elle place une lettre du mot mystérieux."],
      ]),
      pageHaut([R, A, "Aide", T], RETOUR_GRILLES),
    ],
  });

  ajouter("mots-zigzag", {
    titre: "Mots en zigzag",
    pages: [
      {
        titre: "Le but du jeu",
        image: scene(600, 280, grille(160, 15, LETTRES) + trait(160, 15, [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]])
          + texte(470, 60, "CHOSE", 28, { ancre: "start" }) + texte(470, 110, "LUNE", 28, { ancre: "start" })),
        texte: "<p>Les mots de la liste sont cachés dans la grille.</p><p>Chacun suit un chemin de cases voisines, avec des <b>virages</b>, mais jamais en diagonale.</p>",
      },
      {
        titre: "Tracer un mot",
        image: scene(600, 280, grille(160, 15, LETTRES) + trait(160, 15, [[2, 3], [3, 3], [4, 3], [4, 4]])
          + toucher(335, 140) + fleche(300, 160, 330, 255, 0.35)),
        texte: "<p>Faites <b>glisser le doigt</b> de lettre en lettre, sans le lever.</p><p>Ou touchez les lettres une à une, dans l'ordre.</p>",
      },
      {
        titre: "Le mot caché",
        image: scene(600, 280, grille(175, 10, ["C H A T", "R O S E"], { t: 50, marques: { "0,0": "pale", "0,1": "pale", "0,2": "pale", "0,3": "pale", "1,0": "jaune", "1,1": "pale", "1,2": "jaune", "1,3": "jaune" } })
          + fleche(225, 120, 250, 190, 0.2) + grille(200, 185, ["R . ."], { t: 60 })),
        texte: "<p>Tous les mots trouvés, il reste des lettres <b>en jaune</b>.</p><p>Faites-les glisser dans les cases sous la grille pour former le mot caché.</p>",
      },
      pageBoutons([R, A, "Aide", T], ["Aide"], [
        ["Aide", "montre un mot quelques secondes. À la fin, elle place une lettre du mot caché."],
      ]),
      pageHaut([R, A, "Aide", T], RETOUR_GRILLES),
    ],
  });

  const LISTE = (x, y, mots, choisi) => mots.map((m, i) => (m === choisi
    ? `<rect x="${x - 10}" y="${y + i * 46 - 20}" width="130" height="40" rx="8" fill="#ffd43b"/>` : "")
    + texte(x, y + i * 46, m, 28, { ancre: "start" })).join("");
  ajouter("mots-cases", {
    titre: "Mots casés",
    pages: [
      {
        titre: "Le but du jeu",
        image: scene(600, 260, grille(100, 25, ["# M O T", "L A C #", "# I # A", "A L L O"], { t: 52, marques: { "0,1": "vert", "1,1": "vert", "2,1": "vert", "3,1": "vert" } })
          + LISTE(400, 60, ["ALLO", "LAC", "MAIL", "MOT"])),
        texte: "<p>Placez chaque mot de la liste dans la grille.</p><p>Chaque mot n'a qu'<b>une seule place</b> possible.</p>",
      },
      {
        titre: "Le mot donné",
        image: scene(600, 260, grille(200, 25, ["# M . .", ". A . #", "# I # .", ". L . ."], { t: 52, marques: { "0,1": "vert", "1,1": "vert", "2,1": "vert", "3,1": "vert" } })),
        texte: "<p>Un mot est déjà placé, <b>en vert</b>.</p><p>Commencez par les mots qui le croisent.</p>",
      },
      {
        titre: "Placer un mot",
        image: scene(600, 260, grille(100, 25, ["# M . .", ". A . #", "# I # .", ". L . ."], { t: 52, marques: { "0,1": "vert", "1,1": "vert", "2,1": "vert", "3,1": "vert" } })
          + LISTE(400, 60, ["ALLO", "LAC", "MAIL", "MOT"], "LAC") + toucher(440, 106)
          + fleche(385, 115, 150, 108, 0.25) + toucher(126, 103)),
        texte: "<p>Touchez un mot de la liste, puis une case de sa place dans la grille.</p><p>Touchez un mot déjà placé pour le <b>retirer</b>.</p>",
      },
      pageBoutons(VAA, ["Vérifier", "Aide"], [
        ["Vérifier", "montre en rouge les mots mal placés."],
        ["Aide", "place un mot pour vous, ou efface toute la grille."],
      ]),
      pageHaut(VAA, RETOUR_GRILLES),
    ],
  });

  // Pièce de 3 × 3 lettres.
  const piece = (x, y, lignes, t = 40) => grille(x, y, lignes.map((l) => l.split("").join(" ")), { t })
    + `<rect x="${x}" y="${y}" width="${3 * t}" height="${3 * t}" fill="none" stroke="#1f5fa8" stroke-width="5"/>`;
  const trou = (x, y, t = 40) => `<rect x="${x}" y="${y}" width="${3 * t}" height="${3 * t}" fill="#dbe8f7" stroke="#1f5fa8" stroke-width="3" stroke-dasharray="9 6"/>`;
  ajouter("puzzlettres", {
    titre: "Puzzlettres",
    pages: [
      {
        titre: "Le but du jeu",
        image: scene(600, 270, piece(130, 15, ["TAS", "O#R", "LIT"]) + piece(250, 15, ["ERE", "#UN", "ANE"])
          + piece(130, 135, ["E#A", "RAS", "ROI"]) + trou(250, 135)
          + piece(440, 135, ["MER", "IL#", "SOU"])),
        texte: "<p>Une grille de mots croisés a été découpée en morceaux de <b>3 cases sur 3</b>.</p><p>Remettez chaque morceau à sa place.</p>",
      },
      {
        titre: "Poser une pièce",
        image: scene(600, 270, piece(130, 15, ["TAS", "O#R", "LIT"]) + piece(250, 15, ["ERE", "#UN", "ANE"])
          + piece(130, 135, ["E#A", "RAS", "ROI"]) + trou(250, 135)
          + piece(440, 135, ["MER", "IL#", "SOU"]) + toucher(500, 195) + fleche(440, 175, 330, 185, 0.3)),
        texte: "<p>Faites <b>glisser</b> une pièce du bac jusqu'à sa place dans la grille.</p><p>Ou touchez la pièce, puis sa place.</p>",
      },
      {
        titre: "Trouver la bonne place",
        image: scene(600, 270, piece(130, 15, ["TAS", "O#R", "LIT"]) + piece(250, 15, ["ERE", "#UN", "ANE"])
          + piece(130, 135, ["E#A", "RAS", "ROI"]) + trou(250, 135) + texte(310, 195, "?", 70, { couleur: "#1f5fa8" })),
        texte: "<p>Les mots doivent se lire de gauche à droite et de haut en bas, comme dans des mots croisés.</p><p>Les pièces ne tournent pas.</p>",
      },
      {
        titre: "Changer d'avis",
        image: scene(600, 270, piece(250, 15, ["ERE", "#UN", "ANE"]) + trou(250, 135) + fleche(380, 75, 500, 150, -0.3) + toucher(310, 75)),
        texte: "<p>Une pièce posée peut changer de place.</p><p>Vous pouvez aussi la remettre dans le bac.</p>",
      },
      {
        titre: "Ranger le bac",
        image: scene(600, 230, `<rect x="10" y="20" width="580" height="190" rx="14" fill="#ffffff" stroke="#dbe8f7" stroke-width="4"/>`
          + piece(45, 45, ["TAS", "O#R", "LIT"], 34) + piece(180, 45, ["ERE", "#UN", "ANE"], 34) + piece(315, 45, ["E#A", "RAS", "ROI"], 34)
          + piece(450, 45, ["MER", "IL#", "SOU"], 34) + toucher(501, 96)
          + `<rect x="158" y="38" width="7" height="116" rx="3" fill="#e8590c"/>` + fleche(490, 180, 175, 175, -0.15)),
        texte: "<p>Dans le bac, faites glisser une pièce <b>entre deux autres</b>.</p><p>Rangez ainsi les pièces à votre idée, par exemple celles qui se ressemblent.</p>",
      },
      pageBoutons(VAA, ["Vérifier", "Aide"], [
        ["Vérifier", "montre en rouge les pièces mal placées."],
        ["Aide", "pose une bonne pièce pour vous, ou vide la grille."],
      ]),
      pageHaut(VAA, RETOUR_GRILLES),
    ],
  });

  // Sudoku : grille de 9 × 9 (cases de t) ; marques et chiffres en rouge.
  function sudoku(x, y, t, chiffres, opts = {}) {
    let s = "";
    for (let k = 0; k < 81; k++) {
      const l = Math.floor(k / 9), c = k % 9;
      const zone = (opts.ligne === l || opts.colonne === c || (opts.carre && Math.floor(l / 3) === opts.carre[0] && Math.floor(c / 3) === opts.carre[1]));
      const fond = opts.sel === k ? "#ffd43b" : zone ? "#cfe2fb" : "#ffffff";
      s += `<rect x="${x + c * t}" y="${y + l * t}" width="${t}" height="${t}" fill="${fond}" stroke="#9aa5b1" stroke-width="1"/>`;
      const v = chiffres[k];
      if (v && v !== ".") s += texte(x + c * t + t / 2, y + l * t + t * 0.54, v, t * 0.62, { couleur: (opts.rouges || []).includes(k) ? "#c92a2a" : "#111827" });
    }
    for (let i = 0; i <= 3; i++) {
      s += `<line x1="${x + i * 3 * t}" y1="${y}" x2="${x + i * 3 * t}" y2="${y + 9 * t}" stroke="#1d2733" stroke-width="4"/>`;
      s += `<line x1="${x}" y1="${y + i * 3 * t}" x2="${x + 9 * t}" y2="${y + i * 3 * t}" stroke="#1d2733" stroke-width="4"/>`;
    }
    return s;
  }
  const SDK = ("53..7...." + "6..195..." + ".98....6." + "8...6...3" + "4..8.3..1" + "7...2...6" + ".6....28." + "...419..5" + "....8..79").split("");
  ajouter("sudoku", {
    titre: "Sudoku",
    pages: [
      {
        titre: "Le but du jeu",
        image: scene(600, 300, sudoku(165, 15, 30, SDK, { ligne: 4, colonne: 7, carre: [0, 0] })),
        texte: "<p>Chaque ligne, chaque colonne et chaque carré de 3 × 3 contient les chiffres de <b>1 à 9</b>.</p><p>Chaque chiffre une seule fois.</p>",
      },
      {
        titre: "Écrire un chiffre",
        image: scene(600, 300, sudoku(195, 5, 23, SDK, { sel: 2 })
          + Array.from({ length: 9 }, (_, i) => `<rect x="${30 + i * 61}" y="225" width="54" height="64" rx="10" fill="#ffffff" stroke="#1f5fa8" stroke-width="3"/>` + texte(57 + i * 61, 257, String(i + 1), 34, { couleur: "#153f70" })).join("")
          + toucher(301, 257)),
        texte: "<p>Touchez une case vide, puis un chiffre <b>en bas de l'écran</b>.</p><p>⌫ Effacer vide la case.</p>",
      },
      {
        titre: "Les notes au crayon",
        image: scene(600, 220, `<rect x="230" y="30" width="140" height="140" fill="#ffffff" stroke="#1d2733" stroke-width="4"/>`
          + [["1", 0, 0], ["4", 0, 1], ["7", 2, 0], ["9", 2, 2]].map(([d, l, c]) => texte(253 + c * 47, 53 + l * 47, d, 30, { couleur: "#5b6472" })).join("")),
        texte: "<p>Pas sûr&nbsp;? Touchez <b>✎ Notes</b>&nbsp;: les chiffres s'écrivent en petit, comme au crayon.</p><p>Touchez-le encore pour revenir aux grands chiffres.</p>",
      },
      {
        titre: "Les erreurs",
        image: scene(600, 130, grille(75, 20, ["5 3 . . 7 . 5 . ."], { t: 50, marques: { "0,0": "err", "0,6": "err" } })),
        texte: "<p>Un chiffre en double dans une ligne, une colonne ou un carré s'écrit <b>en rouge</b>.</p>",
      },
      pageBoutons(VAA, ["Vérifier", "Aide"], [
        ["Vérifier", "montre en rouge les chiffres faux."],
        ["Aide", "remplit une case, note les possibilités, ou donne une nouvelle grille."],
      ]),
      pageHaut(VAA, "revient au choix du niveau. Rien n'est perdu."),
    ],
  });

  // Mahjong : tuiles dessinées avec les vraies images (img/mahjong/), épaisseur en dessous à droite.
  const MJF = (f) => `img/mahjong/${f}.svg`;
  function tuileMJ(x, y, w, f, opts = {}) {
    const h = w * 4 / 3, e = w * 0.08, r = w * 0.13;
    return `<g${opts.sombre ? ' opacity="0.95"' : ""}>`
      + `<rect x="${x + e}" y="${y + e}" width="${w}" height="${h}" rx="${r}" fill="#b59f6e"/>`
      + `<image href="${MJF("Front")}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`
      + `<image href="${MJF(f)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`
      + (opts.sombre ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#000" fill-opacity="0.32"/>` : "")
      + (opts.sel ? `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="${r}" fill="#ffd43b" fill-opacity="0.18" stroke="#e8590c" stroke-width="6"/>` : "")
      + "</g>";
  }
  const feutre = (w, h) => `<rect width="${w}" height="${h}" rx="18" fill="#1f6b45"/>`;
  ajouter("mahjong", {
    titre: "Mahjong",
    pages: [
      {
        titre: "Le but du jeu",
        image: scene(600, 260, feutre(600, 260)
          + ["Man3", "Pin7", "Sou2", "Chun", "Man3"].map((f, i) => tuileMJ(71 + i * 92, 85, 90, f)).join("")
          + ["Pin7", "Ton", "Sou2"].map((f, i) => tuileMJ(155 + i * 92, 65, 90, f)).join("")),
        texte: "<p>Des tuiles sont empilées sur la table.</p><p>Retirez-les toutes, <b>deux par deux</b>, en formant des paires de tuiles identiques.</p>",
      },
      {
        titre: "Former une paire",
        image: scene(600, 240, feutre(600, 240)
          + tuileMJ(110, 50, 96, "Pin5", { sel: true }) + toucher(158, 120)
          + tuileMJ(394, 50, 96, "Pin5") + toucher(442, 120)
          + fleche(225, 115, 375, 115, 0.25)),
        texte: "<p>Touchez une tuile : elle s'entoure d'orange.</p><p>Touchez ensuite <b>la même tuile</b> ailleurs : les deux s'en vont.</p>",
      },
      {
        titre: "Les tuiles libres",
        image: scene(600, 250, feutre(600, 250)
          + tuileMJ(40, 60, 80, "Sou7") + tuileMJ(120, 60, 80, "Nan", { sombre: true }) + tuileMJ(200, 60, 80, "Man9")
          + tuileMJ(404, 84, 80, "Pin2", { sombre: true }) + tuileMJ(376, 50, 80, "Hatsu")
          + texte(160, 215, "seules les deux du bout", 22, { couleur: "#ffffff" })
          + texte(430, 215, "celle du dessus", 22, { couleur: "#ffffff" })),
        texte: "<p>On ne prend qu'une tuile <b>libre</b> : rien posé dessus, et rien d'un côté, à gauche ou à droite.</p><p>Les tuiles bloquées sont plus sombres.</p>",
      },
      {
        titre: "Les tuiles pareilles",
        image: scene(600, 250, feutre(600, 250)
          + tuileMJ(70, 40, 80, "Haku") + tuileMJ(160, 40, 80, "Haku")
          + tuileMJ(360, 40, 80, "Sou1") + tuileMJ(450, 40, 80, "Sou1")
          + texte(160, 218, "Dragon blanc", 22, { couleur: "#ffffff" })
          + texte(450, 218, "1 bambou (l'oiseau)", 22, { couleur: "#ffffff" })),
        texte: "<p>Seules deux tuiles <b>exactement pareilles</b> vont ensemble.</p><p>La tuile toute blanche est une vraie tuile : elle se joue aussi par paire.</p>",
      },
      {
        titre: "Plus de paire ?",
        image: scene(600, 230, feutre(600, 230)
          + ["Man2", "Pei", "Sou4"].map((f, i) => tuileMJ(30 + i * 72, 50, 70, f, { sombre: i > 0 })).join("")
          + fleche(262, 110, 338, 110, 0) + texte(300, 190, "mélanger", 22, { couleur: "#ffffff" })
          + ["Pei", "Sou4", "Man2"].map((f, i) => tuileMJ(354 + i * 72, 50, 70, f, { sombre: i === 1 })).join("")),
        texte: "<p>Chaque partie peut être gagnée.</p><p>Si plus aucune paire n'est possible, le jeu propose de <b>mélanger</b> les tuiles qui restent.</p>",
      },
      pageBoutons([R, A, "Aide", T], ["Aide"], [
        ["Aide", "montre une paire, mélange les tuiles ou commence une nouvelle partie."],
      ]),
      pageHaut([R, A, "Aide", T], "revient au choix du motif. La partie est gardée."),
    ],
  });

  // Puzzle : un paysage découpé en 3 × 2 pièces ; ordre : place → pièce montrée.
  const PAYSAGE = `<rect width="300" height="200" fill="#8ecae6"/><circle cx="235" cy="50" r="28" fill="#ffd43b"/>
    <path d="M0 140Q80 90 160 130T300 120V200H0Z" fill="#52b788"/><path d="M0 170Q120 130 300 175V200H0Z" fill="#2d6a4f"/>
    <path d="M60 150h40v-30l-20-18-20 18z" fill="#e76f51"/><rect x="74" y="132" width="12" height="18" fill="#6b3e26"/>`;
  function puzzle(x, y, t, ordre, choisie) {
    let s = "";
    ordre.forEach((p, k) => {
      const X = x + (k % 3) * t, Y = y + Math.floor(k / 3) * t;
      const sx = (p % 3) * 100, sy = Math.floor(p / 3) * 100;
      s += `<svg x="${X}" y="${Y}" width="${t}" height="${t}" viewBox="${sx} ${sy} 100 100">${PAYSAGE}</svg>`
        + `<rect x="${X}" y="${Y}" width="${t}" height="${t}" fill="none" stroke="${k === choisie ? "#e8590c" : "#ffffff"}" stroke-width="${k === choisie ? 6 : 3}"/>`;
    });
    return s;
  }
  ajouter("puzzle", {
    titre: "Puzzle",
    pages: [
      {
        titre: "Le but du jeu",
        image: scene(600, 240, puzzle(30, 20, 100, [4, 0, 5, 2, 3, 1]) + fleche(345, 120, 395, 120, 0)
          + puzzle(410, 60, 53, [0, 1, 2, 3, 4, 5])),
        texte: "<p>Les pièces de l'image sont mélangées.</p><p>Remettez-les à leur place pour <b>reconstituer l'image</b>.</p>",
      },
      {
        titre: "Déplacer une pièce",
        image: scene(600, 240, puzzle(150, 20, 100, [4, 0, 5, 2, 3, 1], 0) + toucher(200, 70) + fleche(215, 90, 300, 160, 0.3)),
        texte: "<p>Faites <b>glisser</b> une pièce jusqu'à sa place&nbsp;: les autres se poussent.</p><p>Ou touchez la pièce, puis l'endroit où l'amener.</p>",
      },
      {
        titre: "Les pièces se collent",
        image: scene(600, 240, puzzle(150, 20, 100, [0, 1, 5, 2, 3, 4])
          + `<rect x="150" y="20" width="200" height="100" fill="none" stroke="#ffd43b" stroke-width="7"/>`),
        texte: "<p>Deux pièces voisines bien assemblées <b>se collent</b>.</p><p>Elles bougent ensuite ensemble.</p>",
      },
      pageBoutons([R, "Facile", "Modèle", "Mélanger", A, T], ["Facile", "Modèle", "Mélanger"], [
        ["Facile", "change le nombre de pièces et leur forme."],
        ["Modèle", "montre l'image entière."],
        ["Mélanger", "mélange de nouveau toutes les pièces."],
      ]),
      pageHaut([R, "Facile", "Modèle", "Mélanger", A, T], "revient aux images. Le puzzle commencé est gardé."),
    ],
  });
})();
