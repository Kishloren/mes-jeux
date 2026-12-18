// Réussites : Klondike, FreeCell, Spider et Pyramide, avec le jeu de cartes français de cartes.js.
// Moteur commun : les cartes sont des éléments positionnés sur le tapis (transitions CSS), le joueur
// les fait glisser ou les touche (la carte va d'elle-même à la meilleure place). Annuler, ranger
// les cartes sur les fondations, partie sauvegardée et statistiques par jeu.
// Une carte : { id, s (0 pique, 1 cœur, 2 carreau, 3 trèfle), r (1 à 13), up (face visible) }.
(function () {
  "use strict";

  const rouge = (c) => c.s === 1 || c.s === 2;
  const dessus = (p) => p[p.length - 1];
  const VERSION_ETAT = 1;
  const F = ["f0", "f1", "f2", "f3"];
  const colonnes = (n) => Array.from({ length: n }, (_, i) => "t" + i);
  const est = (n, l) => n[0] === l && /^\w\d+$/.test(n);

  // ---------- Hasard reproductible (pour « Rejouer cette donne ») ----------
  function hasard(graine) {
    let a = graine >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function melanger(t, rnd) {
    for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
    return t;
  }
  function paquet(enseignes = [0, 1, 2, 3], series = 4) {
    const t = [];
    for (let k = 0; k < series; k++) for (let r = 1; r <= 13; r++) t.push({ id: t.length, s: enseignes[k % enseignes.length], r, up: false });
    return t;
  }

  // Suites : alternées (Klondike, FreeCell) ou de même couleur (Spider), décroissantes.
  const alternee = (cs) => cs.every((c, i) => c.up && (i === 0 || (rouge(c) !== rouge(cs[i - 1]) && c.r === cs[i - 1].r - 1)));
  const suite = (cs) => cs.every((c, i) => c.up && (i === 0 || (c.s === cs[i - 1].s && c.r === cs[i - 1].r - 1)));
  const surFondation = (st, c, f) => { const t = dessus(st.piles[f]); return t ? t.s === c.s && t.r === c.r - 1 : c.r === 1; };
  function retourner(st, noms) { for (const n of noms) { const t = dessus(st.piles[n]); if (t && !t.up) t.up = true; } }

  // Donnes de FreeCell numérotées comme celles de Windows (algorithme de Microsoft) : la donne
  // n° 1 commence par V♦ 2♦ 9♥ V♣ 5♦ 7♥ 7♣ 5♥.
  function donneFreeCell(n) {
    let graine = n;
    const rnd = () => { graine = (graine * 214013 + 2531011) % 2147483648; return Math.floor(graine / 65536); };
    const d = Array.from({ length: 52 }, (_, i) => 51 - i);
    for (let i = 0; i < 51; i++) { const j = 51 - (rnd() % (52 - i)); [d[i], d[j]] = [d[j], d[i]]; }
    const S = [3, 2, 1, 0]; // trèfle, carreau, cœur, pique dans l'ordre de Microsoft
    const cols = Array.from({ length: 8 }, () => []);
    d.forEach((v, i) => cols[i % 8].push({ id: i, r: Math.floor(v / 4) + 1, s: S[v % 4], up: true }));
    return cols;
  }

  // ======================================================================
  // Les jeux. geometrie(g, st) place les piles : { x, y, eventail: "bas" | "droite" | "groupes" }.
  // ======================================================================
  const T7 = colonnes(7), T8 = colonnes(8), T10 = colonnes(10), C4 = ["c0", "c1", "c2", "c3"];

  const KLONDIKE = {
    nom: "Klondike",
    resume: "La réussite classique : sept colonnes à défaire, les quatre couleurs à ranger de l'as au roi.",
    colonnes: 7, hauteur: 5.3,
    options: { cle: "tirage", valeurs: [1, 3], defaut: 1, libelle: (v) => (v === 1 ? "une carte à la fois" : "trois cartes à la fois") },
    donner(rnd) {
      const d = melanger(paquet(), rnd), piles = { talon: [], defausse: [] };
      F.forEach((f) => { piles[f] = []; });
      T7.forEach((t, i) => { piles[t] = []; for (let j = 0; j <= i; j++) { const c = d.pop(); c.up = j === i; piles[t].push(c); } });
      piles.talon = d;
      return piles;
    },
    geometrie(g, st) {
      const p = {
        talon: { x: g.col(0), y: g.y0, place: "talon" },
        defausse: { x: g.col(1), y: g.y0, eventail: "droite", montrees: st.options.tirage === 3 ? 3 : 1 },
      };
      F.forEach((f, k) => { p[f] = { x: g.col(3 + k), y: g.y0, place: "fondation" }; });
      T7.forEach((t, i) => { p[t] = { x: g.col(i), y: g.y1, eventail: "bas", place: "colonne" }; });
      return p;
    },
    peutPrendre(st, n, i) {
      const p = st.piles[n];
      if (n === "talon") return false;
      if (n === "defausse" || est(n, "f")) return i === p.length - 1;
      return p[i].up && alternee(p.slice(i));
    },
    peutPoser(st, cs, de, vers) {
      const c = cs[0];
      if (est(vers, "f")) return cs.length === 1 && surFondation(st, c, vers);
      if (est(vers, "t")) { const t = dessus(st.piles[vers]); return t ? t.up && rouge(t) !== rouge(c) && t.r === c.r + 1 : c.r === 13; }
      return false;
    },
    destinations: [...F, ...T7],
    sourcesFondation: ["defausse", ...T7],
    apres(st) { retourner(st, T7); },
    talon(st) {
      const { talon, defausse } = st.piles;
      if (talon.length) {
        for (let k = 0; k < st.options.tirage && talon.length; k++) { const c = talon.pop(); c.up = true; defausse.push(c); }
        return true;
      }
      if (!defausse.length) return false;
      st.piles.talon = defausse.reverse().map((c) => { c.up = false; return c; });
      st.piles.defausse = [];
      return true;
    },
    talonRecyclable: (st) => st.piles.defausse.length > 0,
    gagne: (st) => F.every((f) => st.piles[f].length === 13),
    regles: `<p>Rangez les 52 cartes sur les quatre fondations (en haut à droite), par couleur, de l'as au roi.</p>
      <p>Dans les colonnes, posez une carte sur une carte de rang immédiatement supérieur et de l'autre couleur
      (rouge sur noire, noire sur rouge). Une suite bien ordonnée se déplace d'un bloc. Seul un roi
      (ou une suite qui commence par un roi) peut occuper une colonne vide.</p>
      <p>Touchez le talon (en haut à gauche) pour retourner des cartes ; quand il est vide, touchez-le
      pour reprendre la défausse.</p>`,
  };

  // FreeCell : quatre cellules libres ; on déplace autant de cartes à la fois que les cellules et
  // colonnes vides le permettent.
  function maxDeplacer(st, vers) {
    const cellules = C4.filter((c) => !st.piles[c].length).length;
    const vides = T8.filter((t) => t !== vers && !st.piles[t].length).length;
    return (cellules + 1) * 2 ** vides;
  }
  const FREECELL = {
    nom: "FreeCell",
    resume: "Toutes les cartes sont visibles : avec quatre cellules libres, presque toutes les donnes se gagnent.",
    colonnes: 8, hauteur: 5.0,
    donner(rnd, st) {
      const piles = {};
      C4.forEach((c) => { piles[c] = []; });
      F.forEach((f) => { piles[f] = []; });
      donneFreeCell(st.numero).forEach((col, i) => { piles["t" + i] = col; });
      return piles;
    },
    geometrie(g) {
      const p = {};
      C4.forEach((c, k) => { p[c] = { x: g.col(k), y: g.y0, place: "cellule" }; });
      F.forEach((f, k) => { p[f] = { x: g.col(4 + k), y: g.y0, place: "fondation" }; });
      T8.forEach((t, i) => { p[t] = { x: g.col(i), y: g.y1, eventail: "bas", place: "colonne" }; });
      return p;
    },
    peutPrendre(st, n, i) {
      if (est(n, "f")) return false;
      if (est(n, "c")) return true;
      return alternee(st.piles[n].slice(i));
    },
    peutPoser(st, cs, de, vers) {
      const c = cs[0];
      if (est(vers, "f")) return cs.length === 1 && surFondation(st, c, vers);
      if (est(vers, "c")) return cs.length === 1 && !st.piles[vers].length;
      if (est(vers, "t")) {
        const t = dessus(st.piles[vers]);
        if (t && !(rouge(t) !== rouge(c) && t.r === c.r + 1)) return false;
        return cs.length <= maxDeplacer(st, vers);
      }
      return false;
    },
    destinations: [...F, ...T8, ...C4],
    sourcesFondation: [...C4, ...T8],
    gagne: (st) => F.every((f) => st.piles[f].length === 13),
    regles: `<p>Rangez les 52 cartes sur les quatre fondations (en haut à droite), par couleur, de l'as au roi.</p>
      <p>Dans les colonnes, posez une carte sur une carte de rang immédiatement supérieur et de l'autre couleur.
      Chacune des quatre cellules (en haut à gauche) accueille une carte, n'importe laquelle ; une colonne vide
      aussi.</p>
      <p>Les suites ordonnées se déplacent d'un bloc, d'autant plus longues qu'il reste de cellules et de colonnes
      vides. Les donnes portent le numéro de celles de Windows.</p>`,
  };

  // Spider : 104 cartes (deux jeux), suites complètes du roi à l'as retirées d'elles-mêmes.
  function completer(st, noms) {
    for (const n of noms) {
      const p = st.piles[n];
      if (p.length < 13) continue;
      const fin = p.slice(-13);
      if (fin[0].r === 13 && suite(fin)) { p.splice(-13); st.piles.fini.push(...fin.reverse()); }
    }
    retourner(st, T10);
  }
  const SPIDER = {
    nom: "Spider",
    resume: "Deux jeux, dix colonnes : formez des suites complètes du roi à l'as dans la même couleur.",
    colonnes: 10, hauteur: 5.6,
    options: { cle: "couleurs", valeurs: [1, 2, 4], defaut: 1, libelle: (v) => `${v} couleur${v > 1 ? "s" : ""}` },
    donner(rnd, st) {
      const ens = { 1: [0], 2: [0, 1], 4: [0, 1, 2, 3] }[st.options.couleurs] || [0];
      const d = melanger(paquet(ens, 8), rnd), piles = { talon: [], fini: [] };
      T10.forEach((t, i) => { piles[t] = []; for (let j = 0; j < (i < 4 ? 6 : 5); j++) piles[t].push(d.pop()); dessus(piles[t]).up = true; });
      piles.talon = d;
      return piles;
    },
    geometrie(g) {
      const p = {
        fini: { x: g.col(0), y: g.y0, eventail: "groupes", taille: 13, pas: g.w * 0.22 },
        talon: { x: g.col(9), y: g.y0, eventail: "groupes", taille: 10, pas: -g.w * 0.22, place: "talon" },
      };
      T10.forEach((t, i) => { p[t] = { x: g.col(i), y: g.y1, eventail: "bas", place: "colonne" }; });
      return p;
    },
    peutPrendre: (st, n, i) => est(n, "t") && suite(st.piles[n].slice(i)),
    peutPoser(st, cs, de, vers) {
      if (!est(vers, "t")) return false;
      const t = dessus(st.piles[vers]);
      return !t || (t.up && t.r === cs[0].r + 1);
    },
    destinations: T10,
    // Toucher : d'abord sur la même couleur, puis sur une autre, puis dans une colonne vide.
    preference(st, cs, vers) { const t = dessus(st.piles[vers]); return !t ? 1 : t.s === cs[0].s ? 3 : 2; },
    apres(st, de, vers) { completer(st, [vers]); },
    talon(st, ui) {
      if (!st.piles.talon.length) return false;
      if (T10.some((t) => !st.piles[t].length)) { ui.toast("Chaque colonne doit contenir au moins une carte avant de distribuer."); return false; }
      T10.forEach((t) => { const c = st.piles.talon.pop(); c.up = true; st.piles[t].push(c); });
      completer(st, T10);
      return true;
    },
    gagne: (st) => st.piles.fini.length === 104,
    regles: `<p>Formez huit suites complètes, du roi à l'as dans la même couleur : chacune quitte le jeu d'elle-même.</p>
      <p>Une carte se pose sur une carte de rang immédiatement supérieur, quelle que soit sa couleur ; mais seules
      les suites de même couleur se déplacent d'un bloc. N'importe quelle carte peut occuper une colonne vide.</p>
      <p>Touchez le talon (en haut à droite) pour distribuer une carte sur chaque colonne ; aucune colonne ne doit
      être vide. Le menu Partie propose 1, 2 ou 4 couleurs.</p>`,
  };

  // Pyramide : 28 cartes en pyramide ; on retire les paires qui font 13 (valet 11, dame 12, roi 13 seul).
  const PYR = Array.from({ length: 28 }, (_, k) => "p" + k);
  const rangee = (k) => { let i = 0; while (((i + 1) * (i + 2)) / 2 <= k) i++; return i; };
  function libre(st, n) {
    if (!est(n, "p")) return false;
    const k = +n.slice(1), i = rangee(k);
    if (i === 6) return true;
    return !st.piles["p" + (k + i + 1)].length && !st.piles["p" + (k + i + 2)].length;
  }
  const accessible = (st, n) => st.piles[n] && st.piles[n].length && (n === "defausse" || libre(st, n));
  const PASSES_PYRAMIDE = 3;
  const PYRAMIDE = {
    nom: "Pyramide",
    resume: "Démontez la pyramide en retirant les paires de cartes dont la somme fait 13.",
    colonnes: 7, hauteur: 5.3, glisser: false,
    donner(rnd) {
      const d = melanger(paquet(), rnd), piles = { talon: [], defausse: [], retirees: [] };
      PYR.forEach((n) => { const c = d.pop(); c.up = true; piles[n] = [c]; });
      piles.talon = d;
      return piles;
    },
    geometrie(g) {
      const p = {
        talon: { x: g.col(0), y: g.y0, place: "talon" },
        defausse: { x: g.col(1), y: g.y0, place: "vide" },
        retirees: { x: g.col(6), y: g.y0 },
      };
      const ecart = g.gap * 0.7, cx = g.col(3) + g.w / 2;
      PYR.forEach((n, k) => {
        const i = rangee(k), j = k - (i * (i + 1)) / 2;
        p[n] = { x: cx - ((i + 1) * g.w + i * ecart) / 2 + j * (g.w + ecart), y: g.y1 + i * g.h * 0.5 };
      });
      return p;
    },
    peutPrendre: () => false,
    peutPoser: () => false,
    talon(st, ui) {
      if (st.piles.talon.length) { const c = st.piles.talon.pop(); c.up = true; st.piles.defausse.push(c); return true; }
      if (!st.piles.defausse.length) return false;
      if (st.tours >= PASSES_PYRAMIDE) { ui.toast("Le talon a déjà été repris deux fois."); return false; }
      st.tours++;
      st.piles.talon = st.piles.defausse.reverse().map((c) => { c.up = false; return c; });
      st.piles.defausse = [];
      return true;
    },
    talonRecyclable: (st) => st.piles.defausse.length > 0 && st.tours < PASSES_PYRAMIDE,
    // Toucher : un roi part seul ; sinon la carte est choisie, puis appariée à une carte qui complète 13.
    toucher(st, n, ui) {
      if (!accessible(st, n)) { ui.refus(n); return; }
      const c = dessus(st.piles[n]);
      const retirer = (m) => st.piles.retirees.push(st.piles[m].pop());
      if (c.r === 13) { ui.memoriser(); retirer(n); st.sel = null; ui.joue(); return; }
      if (!st.sel || !accessible(st, st.sel)) { st.sel = n; ui.rendre(); return; }
      if (st.sel === n) { st.sel = null; ui.rendre(); return; }
      if (dessus(st.piles[st.sel]).r + c.r === 13) { ui.memoriser(); retirer(st.sel); retirer(n); st.sel = null; ui.joue(); return; }
      st.sel = n; ui.rendre();
    },
    bloque(st) {
      if (st.piles.talon.length || (st.piles.defausse.length && st.tours < PASSES_PYRAMIDE)) return false;
      const libres = [...PYR, "defausse"].filter((n) => accessible(st, n)).map((n) => dessus(st.piles[n]).r);
      if (libres.includes(13)) return false;
      return !libres.some((r, i) => libres.some((q, j) => i !== j && r + q === 13));
    },
    gagne: (st) => PYR.every((n) => !st.piles[n].length),
    regles: `<p>Démontez la pyramide : retirez les cartes deux par deux quand leurs valeurs font 13 (as 1, valet 11,
      dame 12). Un roi vaut 13 : il part seul.</p>
      <p>Seules les cartes que rien ne recouvre peuvent être prises, ainsi que la carte du dessus de la défausse.
      Touchez une carte, puis celle qui complète 13.</p>
      <p>Touchez le talon pour retourner une carte ; il peut être repris deux fois.</p>`,
  };

  const JEUX = { klondike: KLONDIKE, freecell: FREECELL, spider: SPIDER, pyramide: PYRAMIDE };
  const ORDRE = ["klondike", "freecell", "spider", "pyramide"];

  // ---------- Options, statistiques, sauvegarde ----------
  const options = () => UI.Store.get("rs-options", {});
  function optionsDe(jeu) {
    const D = JEUX[jeu], o = {};
    if (D.options) { const v = options()[D.options.cle]; o[D.options.cle] = D.options.valeurs.includes(v) ? v : D.options.defaut; }
    return o;
  }
  const stats = (jeu) => Object.assign({ jouees: 0, gagnees: 0 }, (UI.Store.get("rs-stats", {}) || {})[jeu]);
  function majStats(jeu, f) { const t = UI.Store.get("rs-stats", {}) || {}; t[jeu] = stats(jeu); f(t[jeu]); UI.Store.set("rs-stats", t); }
  const cle = (jeu) => "rs-" + jeu;

  function nouvelleDonne(jeu, opt, graine) {
    const D = JEUX[jeu];
    const st = { v: VERSION_ETAT, jeu, options: Object.assign(optionsDe(jeu), opt || {}), coups: 0, tours: 1, sel: null, fini: false, compte: false };
    if (jeu === "freecell") {
      st.numero = graine || 1 + Math.floor(Math.random() * 32000);
      if (!graine && st.numero === 11982) st.numero = 11983; // seule donne sans solution parmi les 32 000
    } else st.graine = graine || Math.floor(Math.random() * 2 ** 31);
    st.piles = D.donner(hasard(st.graine || st.numero), st);
    return st;
  }
  function charger(jeu) {
    const st = UI.Store.get(cle(jeu), null);
    return st && st.v === VERSION_ETAT && st.jeu === jeu && st.piles ? st : null;
  }
  function etat(jeu) {
    const st = charger(jeu);
    return { enCours: !!(st && !st.fini && st.coups > 0), stats: stats(jeu) };
  }

  // ======================================================================
  // Écran de jeu
  // ======================================================================
  function ouvrir(racine, jeu) {
    const D = JEUX[jeu];
    let st = charger(jeu);
    // Une donne neuve est enregistrée tout de suite : en revenant, on retrouve la même.
    if (!st || st.fini) { st = nouvelleDonne(jeu); UI.Store.set(cle(jeu), st); }
    let historique = [];
    let occupe = false;

    racine.innerHTML = `
      <div class="rs rs-${jeu}">
        <header class="barre">
          <a class="btn btn-retour" href="#/reussites" aria-label="Retour aux réussites">←<span class="rs-long"> Réussites</span></a>
          <h1>${D.nom} <small class="rs-info"></small></h1>
          <span class="espace"></span>
          <button class="btn" data-act="ranger" hidden>Ranger</button>
          <button class="btn" data-act="annuler" aria-label="Annuler le dernier coup">↶<span class="rs-long"> Annuler</span></button>
          <button class="btn" data-act="menu">Partie</button>
        </header>
        <div class="rs-table"></div>
      </div>`;
    const elRS = racine.querySelector(".rs");
    const elTable = racine.querySelector(".rs-table");
    const elInfo = racine.querySelector(".rs-info");
    const btnRanger = racine.querySelector('[data-act="ranger"]');
    const btnAnnuler = racine.querySelector('[data-act="annuler"]');

    // Éléments des cartes (par identifiant) et emplacements vides.
    const cartes = new Map();
    let emplacements = new Map();
    let geo = null, mesures = null;
    const ou = new Map();      // id -> { n, i }
    const positions = new Map(); // id -> { x, y }

    function construire() {
      elTable.innerHTML = "";
      cartes.clear();
      emplacements = new Map();
      for (const p of Object.values(st.piles)) for (const c of p) {
        const el = document.createElement("div");
        el.className = "rs-carte";
        el.dataset.id = c.id;
        elTable.appendChild(el);
        cartes.set(c.id, el);
      }
    }

    function mesurer() {
      const W = elTable.clientWidth, H = elTable.clientHeight;
      const gap = Math.max(4, Math.min(14, W * 0.012));
      const parLargeur = (W - gap * (D.colonnes + 1)) / D.colonnes;
      const parHauteur = (H - 3 * gap) / (1.4 * D.hauteur);
      const w = Math.floor(Math.max(24, Math.min(parLargeur, parHauteur, 150)));
      const h = Math.round(w * 1.4);
      const gauche = (W - (D.colonnes * w + (D.colonnes - 1) * gap)) / 2;
      return { W, H, gap, w, h, col: (k) => gauche + k * (w + gap), y0: gap, y1: gap * 2.2 + h };
    }

    function rendre(sansAnimation) {
      mesures = mesurer();
      const g = mesures;
      geo = D.geometrie(g, st);
      elTable.style.setProperty("--w", g.w + "px");
      elTable.style.setProperty("--h", g.h + "px");
      if (sansAnimation) elTable.classList.add("sans-anim");
      ou.clear(); positions.clear();
      // Emplacements des piles (vides ou non : ils restent visibles sous les cartes).
      const vus = new Set();
      let z = 1;
      Object.entries(geo).forEach(([n, pg]) => {
        if (pg.place) {
          vus.add(n);
          let el = emplacements.get(n);
          if (!el) { el = document.createElement("div"); el.className = "rs-place"; el.dataset.p = n; elTable.prepend(el); emplacements.set(n, el); }
          el.className = `rs-place rs-${pg.place}`;
          el.textContent = pg.place === "fondation" ? "A" : pg.place === "talon" ? (D.talonRecyclable && D.talonRecyclable(st) && !st.piles.talon.length ? "↻" : "") : "";
          el.style.transform = `translate(${pg.x}px, ${pg.y}px)`;
        }
        const p = st.piles[n];
        // Écarts d'un éventail vers le bas, resserrés si la colonne dépasse le bas du tapis.
        let ecarts = null;
        if (pg.eventail === "bas") {
          ecarts = p.map((c) => (c.up ? 0.27 : 0.13) * g.h);
          const total = ecarts.slice(0, -1).reduce((a, b) => a + b, 0), dispo = g.H - pg.y - g.h - g.gap;
          if (total > dispo && total > 0) { const f = Math.max(0.05, dispo / total); ecarts = ecarts.map((e) => e * f); }
        }
        let y = pg.y;
        p.forEach((c, i) => {
          let x = pg.x;
          if (pg.eventail === "droite") { const m = pg.montrees || 1, debut = Math.max(0, p.length - m); if (i > debut) x += (i - debut) * g.w * 0.26; }
          if (pg.eventail === "groupes") {
            const grp = Math.floor(i / pg.taille), dernier = Math.floor((p.length - 1) / pg.taille);
            x += (pg.pas > 0 ? grp : dernier - grp) * pg.pas;
          }
          const el = cartes.get(c.id);
          ou.set(c.id, { n, i });
          positions.set(c.id, { x, y });
          el.style.transform = `translate(${x}px, ${y}px)`;
          el.style.zIndex = z++;
          const face = c.up ? `${c.s}-${c.r}` : "dos";
          if (el.dataset.face !== face) { el.dataset.face = face; el.innerHTML = c.up ? Cartes.svg(c.s, c.r) : Cartes.svgDos(); el.setAttribute("aria-label", c.up ? Cartes.nom(c) : "carte retournée"); }
          el.classList.toggle("sel", st.sel === n && i === p.length - 1);
          el.classList.remove("leve");
          if (ecarts) y += ecarts[i];
        });
      });
      emplacements.forEach((el, n) => { if (!vus.has(n)) { el.remove(); emplacements.delete(n); } });
      if (sansAnimation) { void elTable.offsetWidth; elTable.classList.remove("sans-anim"); }
      majBarre();
    }

    function majBarre() {
      elInfo.textContent = (jeu === "freecell" ? `donne n° ${st.numero} · ` : "") + `${st.coups} coup${st.coups > 1 ? "s" : ""}`;
      btnAnnuler.disabled = !historique.length || occupe;
      btnRanger.hidden = !D.sourcesFondation || st.fini || !coupFondation();
    }

    const sauver = () => UI.Store.set(cle(jeu), st);
    const memoriser = () => { historique.push(JSON.stringify(st)); if (historique.length > 300) historique.shift(); };

    // Après chaque coup : statistiques, sauvegarde, affichage, fin de partie.
    function joue() {
      st.coups++;
      if (!st.compte) { st.compte = true; majStats(jeu, (s) => { s.jouees++; }); }
      if (!st.fini && D.gagne(st)) {
        st.fini = true;
        majStats(jeu, (s) => { s.gagnees++; });
        sauver(); rendre();
        victoire();
        return;
      }
      sauver(); rendre();
      if (D.bloque && D.bloque(st)) setTimeout(() => UI.modal({
        titre: "Plus aucun coup possible",
        html: "<p>Aucune paire ne peut plus être retirée et le talon est épuisé.</p>",
        boutons: [
          { label: "Nouvelle donne", classe: "btn-principal", action: () => nouvelle() },
          { label: "Annuler le dernier coup", action: () => annuler() },
          { label: "Fermer" },
        ],
      }), 450);
    }

    function jouer(n, i, vers) {
      memoriser();
      const cs = st.piles[n].splice(i);
      st.piles[vers].push(...cs);
      st.sel = null;
      if (D.apres) D.apres(st, n, vers);
      joue();
    }

    function actionTalon() {
      const avant = JSON.stringify(st);
      st.sel = null;
      if (D.talon(st, ui)) { historique.push(avant); joue(); } else rendre();
    }

    // Meilleure destination d'un toucher : fondation, puis colonne, puis cellule ; une colonne vide
    // seulement si la carte n'est pas déjà en tête de colonne.
    function meilleure(n, i) {
      const cs = st.piles[n].slice(i);
      let choix = null, score = -1;
      for (const v of D.destinations) {
        if (v === n || (est(n, "f") && est(v, "f")) || !D.peutPoser(st, cs, n, v)) continue;
        const vide = !st.piles[v].length;
        if (vide && est(v, "t") && est(n, "t") && i === 0) continue;
        if (vide && est(v, "c") && est(n, "c")) continue;
        const s = D.preference ? D.preference(st, cs, v) : est(v, "f") ? 4 : est(v, "t") ? (vide ? 2 : 3) : 1;
        if (s > score) { score = s; choix = v; }
      }
      return choix;
    }

    function refus(n, i) {
      const p = st.piles[n];
      const c = p && p[i === undefined ? p.length - 1 : i];
      const el = c && cartes.get(c.id);
      if (!el) return;
      el.classList.remove("non"); void el.offsetWidth; el.classList.add("non");
    }

    function toucher(n, i) {
      if (n === "talon") { actionTalon(); return; }
      if (D.toucher) { D.toucher(st, n, ui); return; }
      // Une carte rangée ne redescend que si on la fait glisser.
      if (est(n, "f")) { refus(n, i); return; }
      if (!D.peutPrendre(st, n, i)) { refus(n, i); return; }
      const v = meilleure(n, i);
      if (v) jouer(n, i, v); else refus(n, i);
    }

    // Une carte peut-elle monter sur une fondation ? (pour « Ranger »)
    function coupFondation() {
      for (const n of D.sourcesFondation || []) {
        const c = dessus(st.piles[n]);
        if (!c || !c.up) continue;
        const f = F.find((x) => surFondation(st, c, x));
        if (f) return { n, i: st.piles[n].length - 1, f };
      }
      return null;
    }
    async function ranger() {
      if (occupe || !coupFondation()) return;
      occupe = true;
      memoriser();
      let m;
      while ((m = coupFondation())) {
        st.piles[m.f].push(st.piles[m.n].pop());
        if (D.apres) D.apres(st, m.n, m.f);
        st.coups++;
        rendre();
        await new Promise((ok) => setTimeout(ok, 90));
      }
      st.coups--;
      occupe = false;
      joue();
    }

    function annuler() {
      if (occupe || !historique.length) return;
      st = JSON.parse(historique.pop());
      st.sel = null;
      sauver();
      rendre();
    }

    function nouvelle(opt, graine) {
      st = nouvelleDonne(jeu, opt, graine);
      if (opt) UI.Store.set("rs-options", Object.assign(options(), opt));
      historique = [];
      sauver();
      construire();
      rendre(true);
    }

    function victoire() {
      const s = stats(jeu);
      cartes.forEach((el, id) => { el.style.setProperty("--retard", ((id * 37) % 600) + "ms"); el.classList.add("danse"); });
      setTimeout(() => UI.modal({
        titre: "Bravo ! Réussite gagnée",
        html: `<p>Partie gagnée en ${st.coups} coups.</p><p>${D.nom} : ${s.gagnees} partie${s.gagnees > 1 ? "s" : ""} gagnée${s.gagnees > 1 ? "s" : ""} sur ${s.jouees}.</p>`,
        boutons: [
          { label: "Nouvelle donne", classe: "btn-principal", action: () => nouvelle() },
          { label: "Retour aux réussites", action: () => { location.hash = "#/reussites"; } },
          { label: "Fermer" },
        ],
      }), 900);
    }

    function menu() {
      const s = stats(jeu), boutons = [];
      if (D.options) {
        const o = D.options, actuelle = st.options[o.cle];
        [actuelle, ...o.valeurs.filter((v) => v !== actuelle)].forEach((v, k) => boutons.push({
          label: `Nouvelle donne : ${o.libelle(v)}`, classe: k === 0 ? "btn-principal" : "", action: () => nouvelle({ [o.cle]: v }),
        }));
      } else boutons.push({ label: "Nouvelle donne", classe: "btn-principal", action: () => nouvelle() });
      boutons.push({ label: "Rejouer cette donne depuis le début", action: () => nouvelle(st.options, st.graine || st.numero) });
      boutons.push({ label: "Règles du jeu", action: () => UI.modal({ titre: D.nom, html: D.regles }) });
      boutons.push({ label: "Fermer" });
      UI.modal({
        titre: D.nom,
        html: `<p>${s.gagnees} partie${s.gagnees > 1 ? "s" : ""} gagnée${s.gagnees > 1 ? "s" : ""} sur ${s.jouees} jouée${s.jouees > 1 ? "s" : ""}.</p>`,
        boutons,
      });
    }

    // Interface passée aux règles des jeux (talon, Pyramide).
    const ui = { toast: UI.toast, refus: (n) => refus(n), memoriser, joue, rendre: () => rendre() };

    // ---------- Gestes : toucher ou glisser ----------
    let geste = null;
    function cible(e) {
      const el = e.target.closest(".rs-carte");
      if (el) { const o = ou.get(+el.dataset.id); return o ? { n: o.n, i: o.i } : null; }
      const pl = e.target.closest(".rs-place");
      return pl ? { n: pl.dataset.p, place: true } : null;
    }
    function debutGlisser() {
      const p = st.piles[geste.n];
      geste.ids = p.slice(geste.i).map((c) => c.id);
      geste.depart = geste.ids.map((id) => positions.get(id));
      geste.ids.forEach((id, k) => { const el = cartes.get(id); el.classList.add("leve"); el.style.zIndex = 1000 + k; });
    }
    function surMouvement(e) {
      if (!geste) return;
      const dx = e.clientX - geste.x0, dy = e.clientY - geste.y0;
      if (!geste.ids) {
        if (Math.hypot(dx, dy) < 8 || D.glisser === false || geste.place || !D.peutPrendre(st, geste.n, geste.i)) return;
        debutGlisser();
      }
      e.preventDefault();
      geste.dx = dx; geste.dy = dy;
      geste.ids.forEach((id, k) => { cartes.get(id).style.transform = `translate(${geste.depart[k].x + dx}px, ${geste.depart[k].y + dy}px)`; });
    }
    // Destination d'un glisser : la pile dont la carte du dessus (ou l'emplacement) recouvre le plus
    // la carte tenue.
    function destination() {
      const cs = st.piles[geste.n].slice(geste.i);
      const a = { x: geste.depart[0].x + geste.dx, y: geste.depart[0].y + geste.dy }, { w, h } = mesures;
      let choix = null, meilleur = 0;
      for (const v of D.destinations) {
        if (v === geste.n || (est(geste.n, "f") && est(v, "f")) || !D.peutPoser(st, cs, geste.n, v)) continue;
        const t = dessus(st.piles[v]), b = t ? positions.get(t.id) : geo[v];
        const ix = Math.min(a.x + w, b.x + w) - Math.max(a.x, b.x), iy = Math.min(a.y + h, b.y + h) - Math.max(a.y, b.y);
        const s = ix > 0 && iy > 0 ? ix * iy : 0;
        if (s > meilleur) { meilleur = s; choix = v; }
      }
      return choix;
    }
    function finGeste() {
      window.removeEventListener("pointermove", surMouvement);
      window.removeEventListener("pointerup", finGeste);
      window.removeEventListener("pointercancel", annulerGeste);
      const g = geste; geste = null;
      if (!g || occupe) return;
      if (g.ids) {
        geste = g; const v = destination(); geste = null;
        if (v) jouer(g.n, g.i, v); else rendre();
        return;
      }
      if (g.place) { if (g.n === "talon") actionTalon(); return; }
      toucher(g.n, g.i);
    }
    function annulerGeste() {
      window.removeEventListener("pointermove", surMouvement);
      window.removeEventListener("pointerup", finGeste);
      window.removeEventListener("pointercancel", annulerGeste);
      geste = null;
      rendre();
    }
    elTable.addEventListener("pointerdown", (e) => {
      if (geste || occupe || e.button > 0) return;
      const c = cible(e);
      if (!c) return;
      geste = { ...c, x0: e.clientX, y0: e.clientY, ids: null };
      window.addEventListener("pointermove", surMouvement, { passive: false });
      window.addEventListener("pointerup", finGeste);
      window.addEventListener("pointercancel", annulerGeste);
    });

    racine.querySelector(".rs .barre").addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      if (b.dataset.act === "annuler") annuler();
      else if (b.dataset.act === "ranger") ranger();
      else if (b.dataset.act === "menu") menu();
    });

    const ro = new ResizeObserver(() => rendre(true));
    ro.observe(elTable);
    construire();
    rendre(true);
    return () => { ro.disconnect(); annulerGeste(); };
  }

  // ======================================================================
  // Accueil des réussites et dessin de la tuile du portail
  // ======================================================================
  // Petites cartes posées : [couleur, rang, x, y, rotation] dans une boîte de 120 × 104.
  const ILLUSTRATIONS = {
    klondike: [[0, 13, 30, 4, 0], [1, 12, 30, 20, 0], [3, 11, 30, 36, 0], [2, 10, 30, 52, 0]],
    freecell: [[1, 1, 4, 30, -8], [3, 2, 26, 26, -3], [2, 3, 48, 26, 3], [0, 4, 70, 30, 8]],
    spider: [[0, 13, 8, 2, 0], [0, 12, 8, 16, 0], [0, 11, 8, 30, 0], [0, 10, 52, 8, 0], [0, 9, 52, 22, 0], [0, 8, 52, 36, 0]],
    pyramide: [[2, 13, 38, 0, 0], [1, 6, 16, 22, 0], [3, 7, 60, 22, 0], [0, 1, -6, 44, 0], [1, 12, 38, 44, 0], [2, 9, 82, 44, 0]],
  };
  const illustration = (jeu) => `<span class="rs-illus">${ILLUSTRATIONS[jeu].map(([s, r, x, y, a]) =>
    `<i style="left:${x}px;top:${y}px;transform:rotate(${a}deg)">${Cartes.svg(s, r)}</i>`).join("")}</span>`;

  function accueil(racine) {
    const cartesJeux = ORDRE.map((jeu) => {
      const D = JEUX[jeu], e = etat(jeu);
      const bilan = e.stats.jouees ? `${e.stats.gagnees} gagnée${e.stats.gagnees > 1 ? "s" : ""} sur ${e.stats.jouees}` : "Jamais jouée";
      return `<a class="rs-choix" href="#/reussites/${jeu}">
          ${illustration(jeu)}
          <span class="rs-choix-texte">
            <span class="carte-nom">${D.nom}</span>
            <span class="carte-sous">${D.resume}</span>
            <span class="carte-etat">${e.enCours ? "Partie en cours · " : ""}${bilan}</span>
          </span>
        </a>`;
    }).join("");
    racine.innerHTML = `
      <div class="page">
        <header class="barre">
          <a class="btn btn-retour" href="#/">← Accueil</a>
          <h1>Réussites</h1>
        </header>
        <p class="pz-consigne">Choisissez une réussite</p>
        <div class="rs-choix-liste">${cartesJeux}</div>
      </div>`;
  }

  // Tuile du portail : trois cartes en éventail.
  const tuile = () => `<span class="t-rs2">${[[0, 1], [1, 13], [2, 12]].map(([s, r]) => `<i>${Cartes.svg(s, r)}</i>`).join("")}</span>`;

  window.Reussites = { JEUX, ORDRE, ouvrir, accueil, tuile, etat, _test: { donneFreeCell, nouvelleDonne } };
})();
