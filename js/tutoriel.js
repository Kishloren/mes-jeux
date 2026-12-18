// Tutoriels des jeux : quelques pages simples par jeu, pour un public âgé. Une idée par page :
// une image, un titre, deux ou trois phrases courtes. On avance avec « Suivant », on recule avec
// « Précédent » (ou d'un glissement du doigt). Le tutoriel s'ouvre de lui-même la première fois
// qu'on ouvre un jeu ; le bouton « ? Comment jouer » de la barre le rouvre à tout moment.
//
// Un tutoriel : { titre, pages: [{ titre, image, texte }] } — image : HTML (souvent un SVG fait
// avec les outils ci-dessous) ; texte : HTML, de préférence des <p> courts.
// Les contenus sont déclarés dans tutoriels.js (Tutoriel.ajouter).
(function () {
  "use strict";

  const TUTOS = {};
  const VUS = "tutoriels-vus";

  function ajouter(id, tuto) { TUTOS[id] = tuto; }

  function premiereFois(id) {
    const vus = UI.Store.get(VUS, {}) || {};
    if (!TUTOS[id] || vus[id]) return;
    ouvrir(id);
  }

  function marquerVu(id) {
    const vus = UI.Store.get(VUS, {}) || {};
    if (!vus[id]) { vus[id] = true; UI.Store.set(VUS, vus); }
  }

  function ouvrir(id, depart = 0) {
    const T = TUTOS[id];
    if (!T) return;
    document.querySelectorAll(".tuto-fond").forEach((f) => f.remove());
    marquerVu(id);
    const fond = document.createElement("div");
    fond.className = "tuto-fond";
    fond.setAttribute("role", "dialog");
    fond.setAttribute("aria-modal", "true");
    fond.setAttribute("aria-label", "Comment jouer : " + T.titre);
    fond.innerHTML = `
      <div class="tuto">
        <header class="tuto-tete">
          <span class="tuto-jeu">${T.titre}</span>
          <span class="tuto-page"></span>
          <button class="btn tuto-fermer" aria-label="Fermer les explications">✕<span class="long"> Fermer</span></button>
        </header>
        <div class="tuto-corps">
          <div class="tuto-image"></div>
          <h2 class="tuto-titre"></h2>
          <div class="tuto-texte"></div>
        </div>
        <div class="tuto-points" aria-hidden="true">${T.pages.map(() => "<i></i>").join("")}</div>
        <footer class="tuto-pied">
          <button class="btn tuto-prec">←&nbsp;Précédent</button>
          <button class="btn btn-principal tuto-suiv"></button>
        </footer>
      </div>`;
    const el = (s) => fond.querySelector(s);
    const points = [...fond.querySelectorAll(".tuto-points i")];
    let n = Math.max(0, Math.min(depart, T.pages.length - 1));

    function montrer() {
      const P = T.pages[n];
      el(".tuto-image").innerHTML = P.image || "";
      el(".tuto-titre").innerHTML = P.titre;
      el(".tuto-texte").innerHTML = P.texte;
      el(".tuto-page").textContent = `Page ${n + 1} sur ${T.pages.length}`;
      el(".tuto-prec").style.visibility = n ? "visible" : "hidden";
      el(".tuto-suiv").innerHTML = n === T.pages.length - 1 ? "J'ai compris&nbsp;✓" : "Suivant&nbsp;→";
      points.forEach((p, i) => p.classList.toggle("ici", i === n));
      ajuster();
    }
    // Sur un petit écran, le texte rapetisse un peu plutôt que de déborder (jamais sous 17 px).
    function ajuster() {
      const corps = el(".tuto-corps");
      corps.style.removeProperty("--tuto-f");
      for (let i = 20; i >= 15; i--) {
        corps.style.setProperty("--tuto-f", (i / 20).toFixed(2));
        if (corps.scrollHeight <= corps.clientHeight + 1) break;
      }
    }
    const fermer = () => { fond.remove(); window.removeEventListener("resize", ajuster); document.removeEventListener("keydown", clavier); };
    const suivant = () => { if (n < T.pages.length - 1) { n++; montrer(); } else fermer(); };
    const precedent = () => { if (n > 0) { n--; montrer(); } };
    function clavier(e) {
      if (e.key === "ArrowRight") suivant();
      else if (e.key === "ArrowLeft") precedent();
      else if (e.key === "Escape") fermer();
    }

    el(".tuto-suiv").addEventListener("click", suivant);
    el(".tuto-prec").addEventListener("click", precedent);
    el(".tuto-fermer").addEventListener("click", fermer);
    document.addEventListener("keydown", clavier);
    window.addEventListener("resize", ajuster);
    // Glisser le doigt vers la gauche : page suivante ; vers la droite : page précédente.
    let x0 = null, y0 = null;
    el(".tuto-corps").addEventListener("pointerdown", (e) => { x0 = e.clientX; y0 = e.clientY; });
    el(".tuto-corps").addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) (dx < 0 ? suivant : precedent)();
    });

    document.body.appendChild(fond);
    montrer();
    el(".tuto-suiv").focus({ preventScroll: true });
    return fermer;
  }

  // ======================================================================
  // Outils de dessin des images (SVG, unités libres : l'image s'adapte à la place)
  // ======================================================================
  let nScene = 0;
  // Scène : un SVG de largeur w et de hauteur h ; flèches et repères y sont définis.
  function scene(w, h, contenu) {
    const id = "tf" + ++nScene;
    return `<svg class="tuto-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs><marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10Z" fill="#e8590c"/></marker></defs>
      ${contenu.replace(/@FLECHE@/g, `url(#${id})`)}</svg>`;
  }
  // Flèche orange de (x1, y1) à (x2, y2), légèrement courbée (courbe > 0 : vers le haut).
  function fleche(x1, y1, x2, y2, courbe = 0.25) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const dx = x2 - x1, dy = y2 - y1;
    const cx = mx + dy * courbe, cy = my - dx * courbe;
    return `<path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="#e8590c" stroke-width="7" stroke-linecap="round" marker-end="@FLECHE@"/>`;
  }
  // Repère « touchez ici » : deux cercles orange autour du point.
  const toucher = (x, y, r = 22) => `<g class="tuto-toucher"><circle cx="${x}" cy="${y}" r="${r}" fill="#e8590c" fill-opacity="0.25" stroke="#e8590c" stroke-width="5"/><circle cx="${x}" cy="${y}" r="${r * 0.32}" fill="#e8590c"/></g>`;
  // Carte (couleur s, rang r) ou dos (r = 0) de largeur w, coin haut gauche en (x, y).
  function carte(x, y, w, s, r, opts = {}) {
    const h = w * 1.4;
    const ref = r ? `#rs-c-${s}-${r}` : "#rs-dos";
    const halo = opts.halo ? `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="${w * 0.1}" fill="none" stroke="#e8590c" stroke-width="6"/>` : "";
    const voile = opts.voile ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.06}" fill="#1d2733" fill-opacity="0.45"/>` : "";
    return `${halo}<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 200 280"><use href="${ref}"/></svg>${voile}`;
  }
  // Emplacement vide (pointillés), avec une lettre ou un symbole au milieu.
  function place(x, y, w, texte = "") {
    const h = w * 1.4;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.08}" fill="#ffffff" fill-opacity="0.18" stroke="#ffffff" stroke-opacity="0.75" stroke-width="3" stroke-dasharray="10 7"/>
      ${texte ? `<text x="${x + w / 2}" y="${y + h / 2}" font-size="${w * 0.45}" fill="#ffffff" fill-opacity="0.85" text-anchor="middle" dominant-baseline="central" font-weight="700">${texte}</text>` : ""}`;
  }
  // Tapis vert des réussites.
  const tapis = (w, h) => `<rect width="${w}" height="${h}" rx="18" fill="#2f7d4f"/>`;
  // Texte libre.
  const texte = (x, y, t, taille = 30, opts = {}) => `<text x="${x}" y="${y}" font-size="${taille}" text-anchor="${opts.ancre || "middle"}" dominant-baseline="central" fill="${opts.couleur || "#111827"}" font-weight="${opts.gras === false ? 400 : 700}">${t}</text>`;

  // Grille de lettres : rangées de jetons séparés par des espaces ; « # » case noire, « . » case
  // vide, « 7M » petit nombre + lettre (si nombres), sinon chaque jeton est écrit tel quel.
  // marques : { "ligne,colonne": "sel" | "lie" | "vert" | "err" | "pale" }.
  const FONDS = { sel: "#ffd43b", lie: "#fff3bf", err: "#ffe3e3", vert: "#ffffff", pale: "#ffffff", bleu: "#cfe2fb", jaune: "#ffd43b" };
  function grille(x, y, rangees, opts = {}) {
    const t = opts.t || 50;
    let s = "";
    rangees.forEach((rg, l) => rg.split(" ").forEach((j, c) => {
      const X = x + c * t, Y = y + l * t, m = (opts.marques || {})[`${l},${c}`];
      if (j === "#") { s += `<rect x="${X}" y="${Y}" width="${t}" height="${t}" fill="#1d2733" stroke="#1d2733" stroke-width="2"/>`; return; }
      s += `<rect x="${X}" y="${Y}" width="${t}" height="${t}" fill="${FONDS[m] || "#ffffff"}" stroke="#1d2733" stroke-width="2"/>`;
      if (m === "sel") s += `<rect x="${X + 3}" y="${Y + 3}" width="${t - 6}" height="${t - 6}" fill="none" stroke="#e67700" stroke-width="4"/>`;
      if (j === ".") return;
      const num = opts.nombres && j.match(/^(\d+)(.*)$/);
      const lettre = num ? num[2] : j;
      if (num) s += `<text x="${X + 4}" y="${Y + t * 0.2}" font-size="${t * 0.26}" fill="#5b6472" font-weight="700" dominant-baseline="central">${num[1]}</text>`;
      const coul = m === "vert" ? "#2b8a3e" : m === "err" ? "#c92a2a" : m === "pale" ? "#aab3be" : "#111827";
      if (lettre) s += `<text x="${X + t / 2}" y="${Y + t * (num ? 0.6 : 0.54)}" font-size="${t * (lettre.length > 1 ? 0.4 : 0.6)}" fill="${coul}" font-weight="700" text-anchor="middle" dominant-baseline="central">${lettre}</text>`;
    }));
    return s;
  }
  // Trait épais passant par le centre des cases [[ligne, colonne], …] d'une grille (comme un
  // mot entouré dans la grille).
  function trait(x, y, cases, t = 50, couleur = "#ffd43b") {
    const pts = cases.map(([l, c]) => `${x + c * t + t / 2},${y + l * t + t / 2}`).join(" ");
    return `<polyline points="${pts}" fill="none" stroke="${couleur}" stroke-opacity="0.55" stroke-width="${t * 0.72}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // Bouton tel qu'il paraît dans l'appli, à citer dans le texte.
  const b = (libelle) => `<span class="tuto-b">${libelle}</span>`;
  // Légende des boutons : une ligne par bouton, le bouton puis quelques mots.
  const legende = (lignes) => `<ul class="tuto-legende">${lignes.map(([btn, dit]) => `<li>${b(btn)}<span>${dit}</span></li>`).join("")}</ul>`;
  // Barre du haut, en miniature : les boutons cités sont entourés.
  const barre = (boutons, entoures = []) => `<div class="tuto-barre">${boutons.map((x) => `<span class="tuto-b${entoures.includes(x) ? " entoure" : ""}">${x}</span>`).join("")}</div>`;

  window.Tutoriel = {
    ajouter, ouvrir, premiereFois, TUTOS,
    dessin: { scene, fleche, toucher, carte, place, tapis, texte, grille, trait, b, legende, barre },
  };
})();
