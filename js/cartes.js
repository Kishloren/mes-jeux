// Jeu de cartes français, dessiné en SVG : enseignes pique, cœur, carreau, trèfle ; index
// A, 2…10, V, D, R ; figures en portrait double à la française, avec leurs noms traditionnels
// (portrait de Paris). Les dessins sont déclarés une fois dans un <svg> caché ; chaque carte
// les réutilise (<use>), à n'importe quelle taille.
// Couleurs : 0 pique, 1 cœur, 2 carreau, 3 trèfle. Rangs : 1 (as) à 13 (roi).
(function () {
  "use strict";

  const ROUGE = "#c8102e", NOIR = "#1b1b1f", TRAIT = "#2a1f1a", PEAU = "#f6d7b8", OR = "#e2b33c";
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
  // Vêtements des figures : robe, parement (la dame les porte inversés).
  const HABITS = [["#2b5aa8", OR], ["#c62f2f", "#2b5aa8"], [OR, "#c62f2f"], ["#3f8a4e", "#c62f2f"]];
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

  // Index en haut de la carte, assez grand pour rester lisible quand les cartes se chevauchent.
  function index(s, r) {
    const t = RANGS[r];
    const texte = t === "10"
      ? `<text x="11" y="63" font-size="58" textLength="80" lengthAdjust="spacingAndGlyphs">10</text>`
      : `<text x="16" y="64" font-size="64">${t}</text>`;
    return `<g fill="${coul(s)}" font-family="${POLICE}" font-weight="bold">${texte}</g>${pip(s, 158, 40, 56)}`;
  }

  // Moitié haute d'une figure (le portrait est double : la moitié basse est son image retournée).
  function demiFigure(s, r) {
    const [c1, c2] = r === 12 ? [HABITS[s][1], HABITS[s][0]] : HABITS[s];
    const t = `stroke="${TRAIT}" stroke-width="2" stroke-linejoin="round"`;
    let h = "";
    // Attribut tenu dans la main droite (derrière la main).
    if (r === 13) h += `<path d="M141 172L138 110" stroke="#8a6a1c" stroke-width="5"/><circle cx="138" cy="103" r="4.5" fill="${OR}" ${t}/><circle cx="132" cy="108" r="3.8" fill="${OR}" ${t}/><circle cx="144" cy="108" r="3.8" fill="${OR}" ${t}/>`;
    if (r === 11) h += `<path d="M142 172V104" stroke="#7a5a2a" stroke-width="4"/><path d="M142 90L148 104H136Z" fill="#b9c2cc" ${t}/><path d="M143 106Q158 106 157 118Q149 112 143 115Z" fill="#b9c2cc" ${t}/>`;
    if (r === 12) h += `<path d="M140 150Q136 132 142 116" stroke="#3f8a4e" stroke-width="3" fill="none"/>`
      + [[0, -6], [6, -2], [4, 5], [-4, 5], [-6, -2]].map(([dx, dy]) => `<circle cx="${142 + dx}" cy="${110 + dy}" r="4.5" fill="#c62f2f"/>`).join("")
      + `<circle cx="142" cy="110" r="3" fill="${OR}"/>`;
    // Cheveux de la dame, derrière le visage.
    if (r === 12) h += `<path d="M83 106Q80 85 100 84Q120 85 117 106L121 128H79Z" fill="#6e4424" ${t}/>`;
    // Corps, parement, col.
    h += `<path d="M40 176L47 142Q53 129 76 126H124Q147 129 153 142L160 176Z" fill="${c1}" ${t}/>`;
    h += `<path d="M88 127H112L116 176H84Z" fill="${c2}" ${t}/><circle cx="100" cy="146" r="4" fill="#fff" ${t}/><circle cx="100" cy="162" r="4" fill="#fff" ${t}/>`;
    h += `<path d="M74 127Q100 146 126 127L120 121Q100 134 80 121Z" fill="#fff" ${t}/>`;
    if (r === 13) h += [80, 90, 100, 110, 120].map((x) => `<circle cx="${x}" cy="${x === 100 ? 133 : x === 90 || x === 110 ? 131 : 127}" r="1.6" fill="${TRAIT}"/>`).join("");
    // Manche et main.
    h += `<path d="M124 130Q141 133 146 145L137 153Q131 143 120 141Z" fill="${c2}" ${t}/><circle cx="140" cy="150" r="6.5" fill="${PEAU}" ${t}/>`;
    // Cou et visage.
    h += `<rect x="94" y="112" width="12" height="14" fill="${PEAU}" ${t}/><ellipse cx="100" cy="103" rx="14" ry="16" fill="${PEAU}" ${t}/>`;
    h += `<circle cx="95" cy="101" r="1.8" fill="${TRAIT}"/><circle cx="105" cy="101" r="1.8" fill="${TRAIT}"/><path d="M100 103V108" stroke="${TRAIT}" stroke-width="1.5"/>`;
    if (r === 13) {
      h += `<path d="M86 104Q87 125 100 129Q113 125 114 104Q108 114 100 114Q92 114 86 104Z" fill="#7b5531" ${t}/>`;
      h += `<path d="M84 93V76L90 84L95 71L100 82L105 71L110 84L116 76V93Z" fill="${OR}" ${t}/>`;
    } else if (r === 12) {
      h += `<path d="M96 113Q100 115 104 113" fill="none" stroke="${TRAIT}" stroke-width="1.5"/>`;
      h += `<path d="M87 90L89 79L94 85L100 76L106 85L111 79L113 90Z" fill="${OR}" ${t}/>`;
      h += `<path d="M86 124Q100 134 114 124" fill="none" stroke="${OR}" stroke-width="2.5"/>`;
    } else {
      h += `<path d="M92 110Q96 107 100 110Q104 107 108 110Q104 113 100 111Q96 113 92 110Z" fill="#6e4424"/>`;
      h += `<path d="M112 82Q128 62 150 64Q132 72 119 88Z" fill="#fff" ${t}/>`;
      h += `<path d="M79 94Q81 76 100 76Q120 76 121 94Z" fill="${c2}" ${t}/><ellipse cx="100" cy="94" rx="25" ry="4.5" fill="${c2}" ${t}/>`;
    }
    // La figure est réduite pour tenir dans son demi-cadre (de la couronne à la taille).
    h = `<g transform="translate(100 173) scale(0.84) translate(-100 -173)">${h}</g>`;
    // Nom de la figure le long du bord, enseigne dans le coin.
    const n = FIGURES[r][s].toUpperCase();
    h += `<text x="37" y="170" transform="rotate(-90 37 170)" font-family="${POLICE}" font-weight="bold" font-size="11" letter-spacing="0.5" fill="${coul(s)}"${n.length > 7 ? ' textLength="76" lengthAdjust="spacingAndGlyphs"' : ""}>${n}</text>`;
    h += `<use href="#rs-e${s}" x="150" y="86" width="20" height="20" fill="${coul(s)}"/>`;
    return h;
  }

  function face(s, r) {
    let h = `<rect x="2" y="2" width="196" height="276" rx="16" fill="#fffdf8" stroke="#b9b1a2" stroke-width="3"/>` + index(s, r);
    if (r === 1) h += pip(s, 100, 174, 104, false);
    else if (r <= 10) h += POINTS[r].map(([x, y]) => pip(s, 56 + x * 88, 104 + y * 146, 40, y > 0.5)).join("");
    else {
      const demi = demiFigure(s, r);
      h += `<rect x="24" y="80" width="152" height="186" rx="8" fill="#fbf1d9"/>`
        + `<g clip-path="url(#rs-cadre)"><g>${demi}</g><g transform="rotate(180 100 173)">${demi}</g></g>`
        + `<path d="M26 173H174" stroke="${coul(s)}" stroke-width="1.5" opacity="0.6"/>`
        + `<rect x="24" y="80" width="152" height="186" rx="8" fill="none" stroke="${coul(s)}" stroke-width="3"/>`;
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
      <clipPath id="rs-cadre"><rect x="24" y="80" width="152" height="186" rx="8"/></clipPath>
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
