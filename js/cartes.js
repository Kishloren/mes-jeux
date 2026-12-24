// Jeu de cartes français, dessiné en SVG : enseignes pique, cœur, carreau, trèfle ; index
// A, 2…10 au graphisme normalisé (index dans deux coins, symboles aux places habituelles) ; figures du portrait de Paris (portrait officiel) : dessins de David Bellot
// (SVG-cards, licence LGPL, img/cartes-paris/LICENCE.md) sur toute la carte, avec leurs index R, D, V. Les dessins sont déclarés une fois dans un <svg> caché ; chaque carte
// les réutilise (<use>), à n'importe quelle taille.
// Couleurs : 0 pique, 1 cœur, 2 carreau, 3 trèfle. Rangs : 1 (as) à 13 (roi).
(function () {
  "use strict";

  const ROUGE = "#c8102e", NOIR = "#1b1b1f", OR = "#e2b33c";
  const coul = (s) => (s === 1 || s === 2 ? ROUGE : NOIR);
  const RANGS = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "V", "D", "R"];
  const NOMS_RANGS = ["", "as", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "valet", "dame", "roi"];
  const NOMS_COULEURS = ["pique", "cœur", "carreau", "trèfle"];
  // Noms des figures du portrait de Paris.
  const FIGURES = {
    11: ["Ogier", "La Hire", "Hector", "Lancelot"],
    12: ["Pallas", "Judith", "Rachel", "Argine"],
    13: ["David", "Charles", "César", "Alexandre"],
  };
  // Fichiers des figures (img/cartes-paris), par rang puis couleur (pique, cœur, carreau, trèfle).
  const FICHIERS = { 11: "Jack", 12: "Queen", 13: "King" };
  const ENSEIGNES_EN = ["spades", "hearts", "diamonds", "clubs"];
  const fichierFigure = (s, r) => `img/cartes-paris/${FICHIERS[r]}_of_${ENSEIGNES_EN[s]}_fr.svg`;
  const POLICE = `'DejaVu Serif Couverture', Georgia, 'Times New Roman', serif`;

  const ENSEIGNES = [
    '<path d="M50 6C56 22 70 32 82 44C94 56 94 72 82 80C72 87 60 84 54 76C55 86 60 92 68 96H32C40 92 45 86 46 76C40 84 28 87 18 80C6 72 6 56 18 44C30 32 44 22 50 6Z"/>',
    '<path d="M50 92C47 86 34 74 20 60C6 46 4 30 14 20C24 9 42 10 50 26C58 10 76 9 86 20C96 30 94 46 80 60C66 74 53 86 50 92Z"/>',
    '<path d="M50 4C60 22 72 37 88 50C72 63 60 78 50 96C40 78 28 63 12 50C28 37 40 22 50 4Z"/>',
    '<circle cx="50" cy="28" r="19"/><circle cx="27" cy="57" r="19"/><circle cx="73" cy="57" r="19"/><circle cx="50" cy="50" r="12"/><path d="M46 58C45 78 40 88 32 96H68C60 88 55 78 54 58Z"/>',
  ];

  const pip = (s, cx, cy, t, inverse) =>
    `<use href="#rs-e${s}" x="${cx - t / 2}" y="${cy - t / 2}" width="${t}" height="${t}" fill="${coul(s)}"${inverse ? ` transform="rotate(180 ${cx} ${cy})"` : ""}/>`;

  // Disposition des points (colonne 0 / 0,5 / 1 ; rangée de 0 à 1).
  const POINTS = {
    2: [[0.5, 0], [0.5, 1]],
    3: [[0.5, 0], [0.5, 0.5], [0.5, 1]],
    4: [[0, 0], [1, 0], [0, 1], [1, 1]],
    5: [[0, 0], [1, 0], [0.5, 0.5], [0, 1], [1, 1]],
    6: [[0, 0], [1, 0], [0, 0.5], [1, 0.5], [0, 1], [1, 1]],
    7: [[0, 0], [1, 0], [0.5, 0.25], [0, 0.5], [1, 0.5], [0, 1], [1, 1]],
    8: [[0, 0], [1, 0], [0.5, 0.25], [0, 0.5], [1, 0.5], [0.5, 0.75], [0, 1], [1, 1]],
    9: [[0, 0], [1, 0], [0, 1 / 3], [1, 1 / 3], [0.5, 0.5], [0, 2 / 3], [1, 2 / 3], [0, 1], [1, 1]],
    10: [[0, 0], [1, 0], [0.5, 1 / 6], [0, 1 / 3], [1, 1 / 3], [0, 2 / 3], [1, 2 / 3], [0.5, 5 / 6], [0, 1], [1, 1]],
  };

  // Index normalisé, dans deux coins opposés : la valeur au-dessus d'un petit symbole de la couleur
  // (taille calée sur les index des figures de David Bellot, pour un jeu homogène).
  function coin(s, r) {
    const t = RANGS[r];
    const valeur = t === "10"
      ? `<text x="23" y="45" font-size="36" text-anchor="middle" textLength="34" lengthAdjust="spacingAndGlyphs">10</text>`
      : `<text x="23" y="45" font-size="38" text-anchor="middle">${t}</text>`;
    return `<g fill="${coul(s)}" font-family="${POLICE}" font-weight="bold">${valeur}</g>${pip(s, 23, 64, 24, false)}`;
  }
  const index = (s, r) => coin(s, r) + `<g transform="rotate(180 100 140)">${coin(s, r)}</g>`;

  function face(s, r) {
    const bord = `<rect x="2" y="2" width="196" height="276" rx="16" fill="#fffdf8" stroke="#b9b1a2" stroke-width="3"/>`;
    let h;
    if (r >= 11) {
      // Figure : le dessin de David Bellot occupe toute la carte (ses propres index dans les coins),
      // sans le grand index de l'appli. Son bord est rogné de 3 unités et remplacé par le nôtre ;
      // l'écart de proportions (167 × 243 contre 200 × 280) est absorbé par un étirement de 4 %.
      h = bord + `<g clip-path="url(#rs-bord)"><svg x="2" y="2" width="196" height="276" viewBox="3 3 161.09 236.67" preserveAspectRatio="none">`
        + `<image href="${fichierFigure(s, r)}" width="167.09" height="242.67" preserveAspectRatio="none"/></svg></g>`
        + `<rect x="2" y="2" width="196" height="276" rx="16" fill="none" stroke="#b9b1a2" stroke-width="3"/>`;
    } else {
      h = bord + index(s, r);
      if (r === 1) h += pip(s, 100, 140, 96, false);
      // Symboles du centre aux places habituelles, entre les deux index ; ceux du bas tête-bêche.
      else h += POINTS[r].map(([x, y]) => pip(s, 64 + x * 72, 52 + y * 176, 38, y > 0.5)).join("");
    }
    return `<g id="rs-c-${s}-${r}">${h}</g>`;
  }


  function dos() {
    const centre = [[0, 100, 116], [1, 122, 140], [2, 100, 164], [3, 78, 140]].map(([s, x, y]) => pip(s, x, y, 22, false)).join("");
    return `<g id="rs-dos"><rect x="2" y="2" width="196" height="276" rx="16" fill="#fffdf8" stroke="#b9b1a2" stroke-width="3"/>
      <rect x="12" y="12" width="176" height="256" rx="10" fill="#1f4f9a"/>
      <rect x="12" y="12" width="176" height="256" rx="10" fill="url(#rs-treillis)"/>
      <rect x="20" y="20" width="160" height="240" rx="6" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="2"/>
      <ellipse cx="100" cy="140" rx="42" ry="54" fill="#fffdf8" stroke="${OR}" stroke-width="4"/>${centre}</g>`;
  }

  function installer() {
    if (document.getElementById("rs-definitions")) return;
    let d = `<defs>
      <clipPath id="rs-bord"><rect x="2" y="2" width="196" height="276" rx="16"/></clipPath>
      <pattern id="rs-treillis" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M8 0L16 8L8 16L0 8Z" fill="#2c64bd"/><circle cx="8" cy="8" r="1.6" fill="${OR}"/></pattern>`;
    d += ENSEIGNES.map((e, s) => `<symbol id="rs-e${s}" viewBox="0 0 100 100">${e}</symbol>`).join("");
    for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d += face(s, r);
    d += dos() + "</defs>";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.id = "rs-definitions";
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    svg.innerHTML = d;
    document.body.prepend(svg);
  }
  installer();

  // Dessin d'une carte (face ou dos), à placer dans un conteneur aux proportions 5:7.
  const svg = (s, r) => `<svg viewBox="0 0 200 280" aria-hidden="true"><use href="#rs-c-${s}-${r}"/></svg>`;
  const svgDos = () => '<svg viewBox="0 0 200 280" aria-hidden="true"><use href="#rs-dos"/></svg>';
  const nom = (c) => `${NOMS_RANGS[c.r]} de ${NOMS_COULEURS[c.s]}`;

  window.Cartes = { svg, svgDos, nom, rouge: (c) => c.s === 1 || c.s === 2, FIGURES };
})();
