// Mahjong (réussite de tuiles) : vider le tableau en retirant des paires de tuiles identiques.
// Une tuile se prend si elle est libre : rien posé dessus, et son côté gauche ou son côté droit dégagé.
//
// Chaque donne est fabriquée à rebours, ce qui garantit qu'elle peut être vidée : sur le motif plein,
// on retire au hasard deux tuiles libres, on leur donne la même figure, et ainsi de suite jusqu'au bout
// (impasse : on recommence). L'ordre des retraits est une solution. « Mélanger » refait la même chose
// sur les tuiles restantes, avec leurs figures.
//
// Tuiles : jeu « riichi-mahjong-tiles » de FluffyStuff, domaine public (CC0), img/mahjong/.
(function () {
  "use strict";

  // 34 figures : caractères, cercles, bambous (1 à 9), vents, dragons. Chacune existe en 4 exemplaires.
  const FIGURES = [
    ..."123456789".split("").map((n) => "Man" + n),
    ..."123456789".split("").map((n) => "Pin" + n),
    ..."123456789".split("").map((n) => "Sou" + n),
    "Ton", "Nan", "Shaa", "Pei", "Chun", "Hatsu", "Haku",
  ];
  const IMG = (f) => `img/mahjong/${f}.svg`;

  // ---------- Motifs ----------
  // Coordonnées en demi-tuiles : une tuile couvre [x, x+2) × [y, y+2) à l'étage z.
  // couches : { dx, dy, rangs } ; « X » = une tuile, « . » = rien ; un rang qui commence par « + »
  // est décalé d'une demi-tuile vers la droite.
  const MOTIFS = [
    {
      id: "jardin", nom: "Le Jardin", etoiles: 1, desc: "Petit et peu épais, pour commencer.",
      couches: [
        { dx: 0, dy: 0, rangs: ["XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX"] },
        { dx: 4, dy: 4, rangs: ["XX", "XX", "XX"] },
      ],
    },
    {
      id: "papillon", nom: "Le Papillon", etoiles: 2, desc: "Deux grandes ailes à dégager.",
      couches: [
        { dx: 0, dy: 0, rangs: ["XX....XX", "XXX..XXX", "XXXXXXXX", ".XXXXXX.", "..XXXX..", ".XXXXXX.", "XXXXXXXX", "XXX..XXX", "XX....XX"] },
        { dx: 0, dy: 4, rangs: ["XX....XX", "...XX...", "...XX...", "...XX...", "XX....XX"] },
        { dx: 6, dy: 6, rangs: ["XX", "XX", "XX"], z: 2 },
      ],
    },
    {
      id: "forteresse", nom: "La Forteresse", etoiles: 3, desc: "Quatre tours et un donjon.",
      couches: [
        { dx: 0, dy: 0, rangs: ["XXXXXXXX", "XXXXXXXX", "XX....XX", "XX.XX.XX", "XX.XX.XX", "XX.XX.XX", "XX....XX", "XXXXXXXX", "XXXXXXXX"] },
        { dx: 0, dy: 0, rangs: ["XXXXXXXX", "XX....XX", "........", "...XX...", "...XX...", "...XX...", "........", "XX....XX", "XXXXXXXX"] },
        { dx: 1, dy: 1, rangs: ["X.....X"], z: 2 },
        { dx: 1, dy: 15, rangs: ["X.....X"], z: 2 },
        { dx: 6, dy: 8, rangs: ["XX"], z: 2 },
      ],
    },
    {
      id: "pyramide", nom: "La Pyramide", etoiles: 4, desc: "Quatre étages, du large au sommet.",
      couches: [
        { dx: 0, dy: 0, rangs: ["XXXXXXX", "XXXXXXX", "XXXXXXX", "XXXXXXX", "XXXXXXX", "XXXXXXX", "XXXXXXX", "XXXXXXX"] },
        { dx: 2, dy: 2, rangs: ["XXXXX", "XXXXX", "XXXXX", "XXXXX", "XXXXX", "XXXXX"] },
        { dx: 4, dy: 4, rangs: ["XXX", "XXX", "XXX", "XXX"] },
        { dx: 6, dy: 6, rangs: ["X", "X"] },
      ],
    },
    {
      id: "montagne", nom: "La Montagne", etoiles: 5, desc: "Toutes les tuiles du jeu, sur quatre étages.",
      couches: [
        { dx: 0, dy: 0, rangs: [".XXXXXX.", "XXXXXXXX", "XXXXXXXX", "XXXXXXXX", "XXXXXXXX", "XXXXXXXX", "XXXXXXXX", "XXXXXXXX", ".XXXXXX."] },
        { dx: 2, dy: 2, rangs: ["XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX"] },
        { dx: 4, dy: 4, rangs: ["XXXX", "XXXX", "XXXX", "XXXX", "XXXX"] },
        { dx: 6, dy: 6, rangs: ["XX", "XX", "XX"] },
      ],
    },
  ];

  // Positions d'un motif, triées par étage puis par rang, et relations entre elles.
  const cacheMotifs = {};
  function plan(id) {
    if (cacheMotifs[id]) return cacheMotifs[id];
    const M = MOTIFS.find((m) => m.id === id);
    if (!M) return null;
    const pos = [];
    M.couches.forEach((c, i) => {
      const z = c.z !== undefined ? c.z : i;
      c.rangs.forEach((r, l) => {
        const dec = r[0] === "+" ? 1 : 0;
        [...r.slice(dec)].forEach((ch, col) => {
          if (ch === "X") pos.push({ x: c.dx + dec + 2 * col, y: c.dy + 2 * l, z });
        });
      });
    });
    pos.sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
    const recouvre = (a, b) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
    const dessus = pos.map((p) => pos.map((q, j) => (q.z > p.z && recouvre(p, q) ? j : -1)).filter((j) => j >= 0));
    const gauche = pos.map((p) => pos.map((q, j) => (q.z === p.z && q.x === p.x - 2 && Math.abs(q.y - p.y) < 2 ? j : -1)).filter((j) => j >= 0));
    const droite = pos.map((p) => pos.map((q, j) => (q.z === p.z && q.x === p.x + 2 && Math.abs(q.y - p.y) < 2 ? j : -1)).filter((j) => j >= 0));
    const P = {
      M, pos, dessus, gauche, droite,
      largeur: Math.max(...pos.map((p) => p.x)) + 2,
      hauteur: Math.max(...pos.map((p) => p.y)) + 2,
      etages: Math.max(...pos.map((p) => p.z)) + 1,
    };
    cacheMotifs[id] = P;
    return P;
  }

  // Une tuile présente est libre : rien de présent dessus, et un côté (gauche ou droit) dégagé.
  function libre(P, present, i) {
    if (!present[i]) return false;
    if (P.dessus[i].some((j) => present[j])) return false;
    return !P.gauche[i].some((j) => present[j]) || !P.droite[i].some((j) => present[j]);
  }
  const libres = (P, present) => present.map((_, i) => i).filter((i) => libre(P, present, i));

  const melanger = (t) => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };

  // Retraits à rebours depuis l'état « present » : liste de paires de positions, ou null (impasse).
  // On préfère retirer les tuiles qui en bloquent d'autres (hautes, ou au bout d'une longue rangée),
  // ce qui évite la plupart des impasses.
  function retraits(P, present0) {
    const present = present0.slice();
    let reste = present.filter(Boolean).length;
    const paires = [];
    while (reste > 0) {
      const F = libres(P, present);
      if (F.length < 2) return null;
      const poids = F.map((i) => 1 + P.pos[i].z * 2 + Math.random() * 3);
      const tirer = (exclu) => {
        let tot = 0;
        F.forEach((i, k) => { if (i !== exclu) tot += poids[k]; });
        let r = Math.random() * tot;
        for (let k = 0; k < F.length; k++) {
          if (F[k] === exclu) continue;
          r -= poids[k];
          if (r <= 0) return F[k];
        }
        return F.find((i) => i !== exclu);
      };
      const a = tirer(-1), b = tirer(a);
      present[a] = present[b] = false;
      reste -= 2;
      paires.push([a, b]);
    }
    return paires;
  }

  // Donne neuve : figures par position. Chaque figure tirée sert à deux paires (4 tuiles).
  function donner(id) {
    const P = plan(id);
    const n = P.pos.length;
    for (let essai = 0; essai < 500; essai++) {
      const paires = retraits(P, new Array(n).fill(true));
      if (!paires) continue;
      const figs = melanger(FIGURES.map((_, f) => f));
      const parPaire = [];
      for (let k = 0; parPaire.length < paires.length; k++) parPaire.push(figs[Math.floor(k / 2) % figs.length]);
      melanger(parPaire);
      const k = new Array(n).fill(-1);
      paires.forEach(([a, b], i) => { k[a] = k[b] = parPaire[i]; });
      return { k, solution: paires };
    }
    throw new Error("Mahjong : aucune donne pour " + id);
  }

  // Redistribue les figures restantes pour que la suite soit possible. null si aucune
  // disposition des tuiles restantes ne peut se vider (rare : tuiles empilées seules).
  function rebattre(id, k0) {
    const P = plan(id);
    const present = k0.map((f) => f >= 0);
    const figs = k0.filter((f) => f >= 0).sort((a, b) => a - b);
    const pairesFig = [];
    for (let i = 0; i < figs.length; i += 2) pairesFig.push(figs[i]);
    for (let essai = 0; essai < 500; essai++) {
      const paires = retraits(P, present);
      if (!paires) continue;
      melanger(pairesFig);
      const k = k0.map((f) => (f >= 0 ? -2 : -1));
      paires.forEach(([a, b], i) => { k[a] = k[b] = pairesFig[i]; });
      // Pas la même donne qu'avant si on peut l'éviter.
      if (essai < 20 && k.every((f, i) => f === k0[i])) continue;
      return { k, solution: paires };
    }
    return null;
  }

  // Mélange qui marche toujours : si les tuiles restantes ne peuvent pas se vider, on remet en jeu
  // les dernières paires retirées (historique h : [a, b, figure]) jusqu'à ce qu'un mélange réussisse.
  function debloquer(id, k0, h0) {
    const k = k0.slice(), h = (h0 || []).slice();
    let rendues = 0;
    for (;;) {
      const r = rebattre(id, k);
      if (r) return { k: r.k, h, rendues, solution: r.solution };
      const d = h.pop();
      if (!d) return null;
      k[d[0]] = k[d[1]] = d[2];
      rendues++;
    }
  }

  // Paires jouables tout de suite : [[a, b], …].
  function pairesJouables(P, k) {
    const present = k.map((f) => f >= 0);
    const F = libres(P, present);
    const r = [];
    for (let u = 0; u < F.length; u++) for (let v = u + 1; v < F.length; v++) if (k[F[u]] === k[F[v]]) r.push([F[u], F[v]]);
    return r;
  }

  // Le tableau peut-il encore être vidé ? Recherche en profondeur avec mémoire des états déjà vus,
  // bornée en nombre d'états (au-delà : réponse inconnue, null). Renvoie la suite de paires qui vide
  // le tableau. Retirer une tuile ne bloque jamais rien : une figure dont les exemplaires restants
  // sont tous libres (2 ou 4) se retire sans risque, sans essayer d'autre choix.
  function chercher(id, k0, budget = 20000) {
    const P = plan(id);
    const vus = new Set();
    let n = 0;
    const k = k0.slice();
    // Nombre de tuiles que chaque position empêche de bouger (dessous ou à côté).
    const gene = P.pos.map((_, i) => P.pos.reduce((t, __, j) => t + (P.dessus[j].includes(i) || P.gauche[j].includes(i) || P.droite[j].includes(i) ? 1 : 0), 0));
    function rec() {
      if (k.every((f) => f < 0)) return [];
      const cle = k.map((f) => (f >= 0 ? 1 : 0)).join("");
      if (vus.has(cle)) return false;
      if (++n > budget) return null;
      vus.add(cle);
      const present = k.map((f) => f >= 0);
      const F = libres(P, present);
      const parFig = {};
      F.forEach((i) => { (parFig[k[i]] = parFig[k[i]] || []).push(i); });
      const restants = {};
      k.forEach((f) => { if (f >= 0) restants[f] = (restants[f] || 0) + 1; });
      // Coup sûr : tous les exemplaires restants de la figure sont libres.
      for (const f in parFig) {
        const L = parFig[f];
        if (L.length === restants[f] && L.length % 2 === 0) {
          const coups = [];
          for (let u = 0; u < L.length; u += 2) coups.push([L[u], L[u + 1]]);
          coups.forEach(([a, b]) => { k[a] = k[b] = -1; });
          const r = rec();
          coups.forEach(([a, b]) => { k[a] = k[b] = +f; });
          return r === null ? null : r ? [...coups, ...r] : false;
        }
      }
      const ps = [];
      for (const f in parFig) {
        const L = parFig[f];
        for (let u = 0; u < L.length; u++) for (let v = u + 1; v < L.length; v++) ps.push([L[u], L[v], gene[L[u]] + gene[L[v]]]);
      }
      ps.sort((x, y) => y[2] - x[2]);
      for (const [a, b] of ps) {
        const f = k[a];
        k[a] = k[b] = -1;
        const r = rec();
        k[a] = k[b] = f;
        if (r === null) return null;
        if (r) return [[a, b], ...r];
      }
      return false;
    }
    return rec();
  }

  // ---------- Parties enregistrées (une par motif) ----------
  const cle = (id) => "mj-" + id;
  function charger(id) {
    const P = plan(id);
    const s = UI.Store.get(cle(id), null);
    if (!P || !s || !Array.isArray(s.k) || s.k.length !== P.pos.length) return null;
    return { k: s.k, fini: !!s.f, melanges: s.m || 0, h: Array.isArray(s.h) ? s.h : [] };
  }
  function sauver(id, p) { UI.Store.set(cle(id), { k: p.k, f: p.fini, m: p.melanges, h: p.h }); }
  function nouvelle(id) {
    const p = { k: donner(id).k, fini: false, melanges: 0, h: [] };
    sauver(id, p);
    return p;
  }
  function etat(id) {
    const P = plan(id), p = charger(id);
    const reussies = (UI.Store.get("mj-stats", {})[id]) || 0;
    if (!p) return { existe: false, reussies, total: P.pos.length };
    const reste = p.k.filter((f) => f >= 0).length;
    return { existe: true, fini: p.fini, reste, total: P.pos.length, reussies };
  }

  // Petit dessin d'un motif (vu de dessus, étages plus clairs).
  function silhouette(id, larg = 96) {
    const P = plan(id);
    const u = larg / P.largeur, v = u * 4 / 3;
    const h = P.hauteur * v;
    const teintes = ["#c9b78f", "#ddd0b0", "#ece4cf", "#f7f2e6"];
    return `<svg class="mj-silhouette" viewBox="-1 -1 ${larg + 2} ${h + 2}" width="${larg}" aria-hidden="true">${P.pos.map((p) =>
      `<rect x="${(p.x * u).toFixed(1)}" y="${(p.y * v).toFixed(1)}" width="${(2 * u - 1).toFixed(1)}" height="${(2 * v - 1).toFixed(1)}" rx="1.5" fill="${teintes[Math.min(p.z, 3)]}" stroke="#7a6a48" stroke-width="0.6"/>`).join("")}</svg>`;
  }

  // ---------- Écran de jeu ----------
  function ouvrir(racine, id, base = "#/mahjong") {
    const P = plan(id);
    const M = P.M;
    const p = charger(id) || nouvelle(id);
    let sel = -1, indice = null, minuteurIndice = 0, victoireAffichee = p.fini, blocageAffiche = false;
    const reglages = UI.Store.get("mj-reglages", { sombre: true });
    const vue = UI.Historique.reprise() && UI.Historique.reprise().vue;
    if (vue && vue.sel >= 0 && p.k[vue.sel] >= 0) sel = vue.sel;
    UI.Historique.suivre(cle(id), { vue: () => ({ sel }) });

    racine.innerHTML = `
      <div class="mj">
        ${UI.barre({ retour: base, titre: `Mahjong — ${M.nom}`, menu: ["aide", "Aide"], tuto: "mahjong" })}
        <p class="mj-info" aria-live="polite"></p>
        <div class="mj-zone"><div class="mj-plateau"></div></div>
      </div>`;
    const elM = racine.querySelector(".mj");
    const elZone = racine.querySelector(".mj-zone");
    const elPlateau = racine.querySelector(".mj-plateau");
    const elInfo = racine.querySelector(".mj-info");

    const elT = P.pos.map((q, i) => {
      const t = document.createElement("button");
      t.className = "mj-t";
      t.dataset.i = i;
      t.style.zIndex = q.z * 10000 + (q.x + q.y) * 100 + q.x;
      elPlateau.appendChild(t);
      return t;
    });

    const enregistrer = () => sauver(id, p);

    function majTout() {
      const present = p.k.map((f) => f >= 0);
      const reste = present.filter(Boolean).length;
      elT.forEach((t, i) => {
        const f = p.k[i];
        t.hidden = f < 0;
        if (f < 0) return;
        if (t.dataset.f !== String(f)) {
          t.dataset.f = f;
          t.style.backgroundImage = `url("${IMG(FIGURES[f])}"), url("${IMG("Front")}")`;
          t.setAttribute("aria-label", nomFigure(f));
        }
        t.classList.toggle("bloque", reglages.sombre && !libre(P, present, i));
        t.classList.toggle("sel", i === sel);
        t.classList.toggle("indice", !!indice && indice.includes(i));
      });
      const jouables = pairesJouables(P, p.k).length;
      elInfo.textContent = p.fini ? "Tableau vidé !"
        : `${reste} tuile${reste > 1 ? "s" : ""} · ${jouables ? `${jouables} paire${jouables > 1 ? "s" : ""} possible${jouables > 1 ? "s" : ""}` : "aucune paire possible"}`;
      elInfo.classList.toggle("alerte", !p.fini && !jouables);
      elM.classList.toggle("termine", p.fini);
      return jouables;
    }

    function effacerIndice() { indice = null; clearTimeout(minuteurIndice); }

    function toucher(i) {
      if (p.fini || p.k[i] < 0) return;
      const present = p.k.map((f) => f >= 0);
      if (!libre(P, present, i)) {
        const t = elT[i];
        t.classList.remove("secoue"); void t.offsetWidth; t.classList.add("secoue");
        UI.toast("Cette tuile est bloquée : elle n'est pas libre.");
        return;
      }
      if (sel === i) { sel = -1; majTout(); return; }
      if (sel >= 0 && p.k[sel] === p.k[i]) {
        const a = sel, b = i;
        sel = -1;
        effacerIndice();
        elT[a].classList.add("part"); elT[b].classList.add("part");
        setTimeout(() => {
          elT[a].classList.remove("part"); elT[b].classList.remove("part");
          p.h.push([a, b, p.k[a]]);
          p.k[a] = p.k[b] = -1;
          if (p.k.every((f) => f < 0)) p.fini = true;
          enregistrer();
          apresCoup();
        }, 220);
        return;
      }
      if (sel >= 0) UI.toast("Ces deux tuiles ne sont pas pareilles.");
      sel = i;
      majTout();
    }

    function apresCoup() {
      const jouables = majTout();
      if (p.fini) { victoire(); return; }
      if (!jouables && !blocageAffiche) { blocageAffiche = true; setTimeout(proposerMelange, 350); }
      if (jouables) blocageAffiche = false;
    }

    function victoire() {
      if (victoireAffichee) return;
      victoireAffichee = true;
      const stats = UI.Store.get("mj-stats", {});
      stats[id] = (stats[id] || 0) + 1;
      UI.Store.set("mj-stats", stats);
      setTimeout(() => UI.modal({
        titre: "Bravo ! Tableau vidé",
        html: `<p>Vous avez retiré toutes les tuiles du motif <b>${M.nom}</b>.</p>`,
        boutons: [
          { label: "Nouvelle partie", classe: "btn-principal", action: () => nouvellePartie() },
          { label: "Retour aux motifs", action: () => { location.hash = base; } },
        ],
      }), 400);
    }

    function proposerMelange() {
      if (document.querySelector(".modal-fond")) return;
      UI.modal({
        titre: "Plus aucune paire possible",
        html: "<p>Aucune tuile libre n'a sa jumelle libre.</p><p>Mélangez les tuiles qui restent pour continuer, ou annulez vos derniers coups.</p>",
        boutons: [
          { label: "Mélanger les tuiles", classe: "btn-principal", action: melangerTuiles },
          { label: "Annuler le dernier coup", action: () => { const b = racine.querySelector("[data-annuler-geste]"); if (b && !b.disabled) b.click(); } },
          { label: "Nouvelle partie", action: confirmerNouvelle },
        ],
      });
    }

    function melangerTuiles() {
      const r = debloquer(id, p.k, p.h);
      if (!r) {
        UI.modal({
          titre: "Impossible de mélanger",
          html: "<p>Les tuiles qui restent ne peuvent pas toutes partir, même mélangées.</p>",
          boutons: [{ label: "Nouvelle partie", classe: "btn-principal", action: nouvellePartie }, { label: "Fermer" }],
        });
        return;
      }
      sel = -1; effacerIndice();
      p.k = r.k; p.h = r.h; p.melanges = (p.melanges || 0) + 1;
      if (r.rendues) {
        UI.toast(`Les tuiles restantes ne pouvaient pas toutes partir : ${r.rendues} paire${r.rendues > 1 ? "s ont été remises" : " a été remise"} en jeu.`);
      }
      elPlateau.classList.add("melange");
      setTimeout(() => elPlateau.classList.remove("melange"), 400);
      enregistrer();
      apresCoup();
    }

    function montrerPaire() {
      const ps = pairesJouables(P, p.k);
      if (!ps.length) { proposerMelange(); return; }
      // De préférence une paire qui laisse le tableau faisable.
      let choix = null;
      const s = chercher(id, p.k, 4000);
      if (s && s.length) choix = s[0];
      if (!choix) choix = ps[Math.floor(Math.random() * ps.length)];
      sel = -1;
      indice = choix;
      clearTimeout(minuteurIndice);
      minuteurIndice = setTimeout(() => { indice = null; majTout(); }, 4000);
      majTout();
    }

    function nouvellePartie() {
      const q = nouvelle(id);
      p.k = q.k; p.fini = false; p.melanges = 0; p.h = [];
      sel = -1; effacerIndice(); victoireAffichee = false; blocageAffiche = false;
      enregistrer();
      UI.Historique.oublier(); // pas de retour à la partie abandonnée
      majTout();
    }
    function confirmerNouvelle() {
      UI.modal({
        titre: "Commencer une nouvelle partie ?",
        html: "<p>La partie en cours sera abandonnée.</p>",
        boutons: [{ label: "Non, continuer" }, { label: "Oui, nouvelle partie", classe: "btn-danger", action: nouvellePartie }],
      });
    }

    function aide() {
      UI.modal({
        titre: "Aide",
        boutons: [
          { label: "Montrer une paire", classe: "btn-principal", action: montrerPaire },
          { label: "Mélanger les tuiles", action: melangerTuiles },
          { label: `Tuiles bloquées assombries : ${reglages.sombre ? "oui" : "non"}`, action: () => {
            reglages.sombre = !reglages.sombre;
            UI.Store.set("mj-reglages", reglages);
            majTout();
          } },
          { label: "Nouvelle partie", classe: "btn-danger", action: confirmerNouvelle },
          { label: "Comment jouer ?", action: () => window.Tutoriel.ouvrir("mahjong") },
          { label: "Fermer" },
        ],
      });
    }

    // ---------- Événements ----------
    elPlateau.addEventListener("click", (e) => {
      const t = e.target.closest(".mj-t");
      if (t) toucher(+t.dataset.i);
    });
    elZone.addEventListener("click", (e) => {
      if (!e.target.closest(".mj-t") && sel >= 0) { sel = -1; majTout(); }
    });
    racine.querySelector(".mj .barre").addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (b && b.dataset.act === "aide") aide();
    });

    // Taille des tuiles : le motif entier tient dans la zone, étages compris.
    function dimensionner() {
      const r = elZone.getBoundingClientRect();
      const L = P.largeur / 2, H = P.hauteur / 2, E = P.etages - 1;
      const relief = 0.13, ep = 0.09; // décalage par étage, épaisseur (en largeurs de tuile)
      const tw = Math.max(20, Math.min(130,
        (r.width - 12) / (L + E * relief + ep),
        (r.height - 12) / (H * 4 / 3 + E * relief + ep)));
      const th = tw * 4 / 3, d = tw * relief;
      elPlateau.style.width = `${L * tw + E * d + tw * ep}px`;
      elPlateau.style.height = `${H * th + E * d + tw * ep}px`;
      elM.style.setProperty("--mj-w", `${tw}px`);
      elM.style.setProperty("--mj-ep", `${Math.max(2, tw * ep)}px`);
      P.pos.forEach((q, i) => {
        elT[i].style.left = `${(q.x * tw) / 2 + (E - q.z) * d}px`;
        elT[i].style.top = `${(q.y * th) / 2 + (E - q.z) * d}px`;
      });
    }
    const ro = new ResizeObserver(dimensionner);
    ro.observe(elZone);

    dimensionner();
    if (!majTout() && !p.fini) setTimeout(proposerMelange, 600);
    return () => { ro.disconnect(); clearTimeout(minuteurIndice); };
  }

  const NOMS = { Ton: "Vent d'est", Nan: "Vent du sud", Shaa: "Vent d'ouest", Pei: "Vent du nord", Chun: "Dragon rouge", Hatsu: "Dragon vert", Haku: "Dragon blanc" };
  function nomFigure(f) {
    const n = FIGURES[f];
    if (NOMS[n]) return NOMS[n];
    const fam = { Man: "caractères", Pin: "cercles", Sou: "bambous" }[n.slice(0, 3)];
    return `${n.slice(3)} ${fam}`;
  }

  // Tuile de l'accueil : trois tuiles en éventail.
  const tuile = () => `<span class="t-mj2" aria-hidden="true">${["Chun", "Pin5", "Man1"].map((f) =>
    `<i style="background-image:url('${IMG(f)}'),url('${IMG("Front")}')"></i>`).join("")}</span>`;

  window.Mahjong = { FIGURES, MOTIFS, plan, libre, libres, donner, rebattre, debloquer, pairesJouables, chercher, etat, nouvelle, charger, ouvrir, silhouette, tuile };
})();
