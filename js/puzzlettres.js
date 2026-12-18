// Puzzlettres : une grille de mots croisés complète, sans définitions, découpée en pièces de
// 3 × 3 cases. Le joueur la reconstitue comme un puzzle : il fait glisser chaque pièce du bac
// vers sa place (ou touche la pièce, puis la place). Les pièces ne tournent pas.
// Grille (format interne) : { id, nom, niveau, largeur, hauteur, solution: ["DOM#TOILETTE", …],
//   pieces: [{ lignes: ["DOM", "ERO", "VAN"], x, y }] } — pièces dans l'ordre du bac ; x, y : leur
//   place, en pièces. Deux pièces identiques sont interchangeables : une place est juste quand le
//   contenu de la pièce posée est celui de la solution.
(function () {
  "use strict";

  const P = 3;

  function analyser(g) {
    const cols = g.largeur / P, rangs = g.hauteur / P;
    // Contenu attendu de chaque place (ordre de lecture) et contenu de chaque pièce du bac.
    const attendu = [];
    for (let y = 0; y < rangs; y++) for (let x = 0; x < cols; x++) {
      attendu.push(Array.from({ length: P }, (_, j) => g.solution[y * P + j].slice(x * P, x * P + P)).join(""));
    }
    const contenu = g.pieces.map((p) => p.lignes.join(""));
    return { cols, rangs, attendu, contenu };
  }

  function valider(g) {
    const err = [];
    try {
      const W = g.largeur, H = g.hauteur;
      if (!Number.isInteger(W) || !Number.isInteger(H) || W % P || H % P || W < 6 || H < 6 || W > 18 || H > 24) err.push("dimensions");
      const S = g.solution;
      if (!Array.isArray(S) || S.length !== H || S.some((l) => typeof l !== "string" || l.length !== W || !/^[A-Z#]+$/.test(l))) err.push("lignes");
      if (!err.length) {
        const A = analyser(g);
        if (g.pieces.length !== A.cols * A.rangs) err.push("nombre de pièces");
        const vues = new Set();
        g.pieces.forEach((p) => {
          const k = p.y * A.cols + p.x;
          if (!(p.x >= 0 && p.x < A.cols && p.y >= 0 && p.y < A.rangs) || vues.has(k) || p.lignes.join("") !== A.attendu[k]) err.push("pièce");
          vues.add(k);
        });
      }
    } catch (e) {
      err.push("grille illisible");
    }
    return err;
  }

  const cle = (g) => "pl-" + g.id;
  // État : p = { place: indice de la pièce posée } ; o = ordre des pièces dans le bac (le joueur le
  // change en glissant une pièce entre deux autres) ; f = grille terminée.
  function charger(g, A) {
    const s = UI.Store.get(cle(g), null) || {};
    const place = new Map(), prises = new Set();
    if (s.p && typeof s.p === "object") {
      Object.entries(s.p).forEach(([k, i]) => {
        k = +k;
        if (!(k >= 0 && k < A.attendu.length) || !Number.isInteger(i) || !g.pieces[i] || prises.has(i)) return;
        place.set(k, i); prises.add(i);
      });
    }
    const n = g.pieces.length;
    const ordre = Array.isArray(s.o) && s.o.length === n && new Set(s.o).size === n && s.o.every((i) => Number.isInteger(i) && i >= 0 && i < n)
      ? s.o.slice() : g.pieces.map((_, i) => i);
    return { place, ordre, fini: !!s.f };
  }
  function progression(g) {
    const A = analyser(g);
    const st = charger(g, A);
    return { posees: st.place.size, total: A.attendu.length, fini: st.fini };
  }
  function reinitialiser(g) { UI.Store.del(cle(g)); }

  const htmlPiece = (lignes) => [...lignes.join("")].map((c) => (c === "#" ? '<i class="n"></i>' : `<i>${c}</i>`)).join("");

  // base : adresse du carnet (retour).
  function ouvrir(racine, g, base = "#/puzzlettres") {
    const A = analyser(g);
    const { cols, rangs, attendu, contenu } = A;
    const N = attendu.length;
    const st = charger(g, A);
    const { place, ordre } = st;        // place -> pièce ; ordre du bac
    const ou = () => new Map([...place].map(([k, i]) => [i, k])); // pièce -> place
    let choix = null;                    // pièce choisie (indice), au bac ou posée
    UI.Historique.suivre(cle(g));
    const erreurs = new Set();           // places signalées fausses par « Vérifier »
    let victoireAffichee = st.fini;

    racine.innerHTML = `
      <div class="pl">
        ${UI.barre({ retour: base, titre: UI.echap(g.nom), actions: '<button class="btn" data-act="verifier" aria-label="Vérifier"><span class="court">✓</span><span class="long2">Vérifier</span></button>', menu: ["aide", "Aide"], tuto: "puzzlettres" })}
        <div class="pl-zone"><div class="pl-plateau"></div></div>
        <div class="pl-bac"></div>
      </div>`;
    const elPL = racine.querySelector(".pl");
    const elZone = racine.querySelector(".pl-zone");
    const elPlateau = racine.querySelector(".pl-plateau");
    const elBac = racine.querySelector(".pl-bac");
    const elBarre = racine.querySelector(".pl .barre");

    elPlateau.style.gridTemplateColumns = `repeat(${cols}, auto)`;
    const elPlaces = attendu.map((_, k) => {
      const d = document.createElement("div");
      d.className = "pl-place";
      d.dataset.k = k;
      elPlateau.appendChild(d);
      return d;
    });

    const juste = (k) => place.has(k) && contenu[place.get(k)] === attendu[k];
    const resolu = () => place.size === N && attendu.every((_, k) => juste(k));
    const sauver = () => UI.Store.set(cle(g), { p: Object.fromEntries(place), o: ordre, f: resolu() });

    function majTout() {
      elPlaces.forEach((d, k) => {
        const i = place.get(k);
        d.innerHTML = i === undefined ? "" : `<div class="pl-piece" data-i="${i}">${htmlPiece(g.pieces[i].lignes)}</div>`;
        d.classList.toggle("vide", i === undefined);
        d.classList.toggle("choisie", i !== undefined && i === choix);
        d.classList.toggle("err", erreurs.has(k));
      });
      const o = ou();
      // Le bac garde son ordre (celui du joueur) : une pièce retirée retrouve sa place dans le bac.
      elBac.innerHTML = ordre.map((i) => (o.has(i) ? "" : `<div class="pl-piece${i === choix ? " choisie" : ""}" data-i="${i}">${htmlPiece(g.pieces[i].lignes)}</div>`)).join("")
        || `<p class="pl-bac-vide">${resolu() ? "" : "Toutes les pièces sont posées."}</p>`;
      elPL.classList.toggle("termine", resolu());
      elPL.classList.toggle("avec-choix", choix !== null);
    }

    // Pose la pièce i à la place k. Une pièce déjà là prend la place d'origine de i (échange),
    // ou retourne au bac si i venait du bac.
    function poser(i, k) {
      const depuis = ou().get(i);
      if (depuis === k) { choix = null; majTout(); return; }
      const occupant = place.get(k);
      if (depuis !== undefined) place.delete(depuis);
      if (occupant !== undefined && depuis !== undefined) { place.set(depuis, occupant); erreurs.delete(depuis); }
      place.set(k, i);
      erreurs.delete(k);
      choix = null;
      sauver();
      majTout();
      verifierFin();
    }
    // Retour au bac ; avec voisine (pièce j du bac, apres), la pièce s'y range juste avant ou juste
    // après elle : c'est ainsi qu'on réorganise le bac.
    function auBac(i, voisine) {
      const depuis = ou().get(i);
      let change = false;
      if (depuis !== undefined) { place.delete(depuis); erreurs.delete(depuis); change = true; }
      if (voisine && voisine.j !== i) {
        ordre.splice(ordre.indexOf(i), 1);
        ordre.splice(ordre.indexOf(voisine.j) + (voisine.apres ? 1 : 0), 0, i);
        change = true;
      }
      if (change) sauver();
      choix = null;
      majTout();
    }

    function verifierFin() {
      if (!resolu()) {
        if (place.size === N) UI.toast("Toutes les pièces sont posées, mais certaines ne sont pas à leur place.");
        return;
      }
      sauver();
      if (victoireAffichee) return;
      victoireAffichee = true;
      setTimeout(() => UI.modal({
        titre: "Bravo ! Grille reconstituée",
        html: "<p>Toutes les pièces sont à leur place.</p>",
        boutons: [
          { label: "Retour aux grilles", classe: "btn-principal", action: () => { location.hash = base; } },
          { label: "Rester sur la grille" },
        ],
      }), 400);
    }

    // ---------- Gestes : toucher (choisir puis poser) ou glisser ----------
    let geste = null; // { i, x0, y0, fantome, el }
    function cible(x, y) {
      const el = document.elementFromPoint(x, y);
      if (!el) return null;
      const p = el.closest(".pl-place");
      if (p) return { place: +p.dataset.k };
      if (el.closest(".pl-bac")) return { bac: true, voisine: voisineBac(x, y) };
      return null;
    }
    // Pièce du bac la plus proche du doigt (hors pièce soulevée) : on se rangera avant elle si le
    // doigt est sur sa moitié gauche, après sinon.
    function voisineBac(x, y) {
      let mieux = null;
      elBac.querySelectorAll(".pl-piece:not(.souleve)").forEach((el) => {
        const r = el.getBoundingClientRect();
        const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom);
        const d = dx * dx + 4 * dy * dy; // une rangée plus haute ou plus basse compte davantage
        if (!mieux || d < mieux.d) mieux = { d, j: +el.dataset.i, el, apres: x > r.left + r.width / 2 };
      });
      return mieux;
    }
    function debutGlisser(e) {
      const el = geste.el, r = el.getBoundingClientRect();
      // Le fantôme a la taille d'une pièce du plateau, pour juger de sa place.
      const f = document.createElement("div");
      f.className = "pl-piece pl-fantome";
      f.innerHTML = el.innerHTML;
      elPL.appendChild(f);
      const cote = f.getBoundingClientRect().width;
      geste.dx = cote * ((geste.x0 - r.left) / r.width);
      geste.dy = cote * ((geste.y0 - r.top) / r.height);
      geste.fantome = f;
      el.classList.add("souleve");
      choix = null;
      elPL.classList.remove("avec-choix");
      deplacer(e);
    }
    function deplacer(e) {
      const f = geste.fantome;
      f.style.transform = `translate(${e.clientX - geste.dx}px, ${e.clientY - geste.dy}px)`;
      const c = cible(e.clientX, e.clientY);
      elPlaces.forEach((d, k) => d.classList.toggle("survol", !!c && c.place === k));
      // Repère d'insertion dans le bac.
      const v = c && c.voisine;
      elBac.querySelectorAll(".pl-piece").forEach((el) => {
        el.classList.toggle("avant", !!v && v.el === el && !v.apres);
        el.classList.toggle("apres", !!v && v.el === el && v.apres);
      });
    }
    function finGeste(e) {
      window.removeEventListener("pointermove", surMouvement);
      window.removeEventListener("pointerup", finGeste);
      window.removeEventListener("pointercancel", annulerGeste);
      const gst = geste; geste = null;
      if (!gst) return;
      if (gst.fantome) {
        gst.fantome.remove();
        elPlaces.forEach((d) => d.classList.remove("survol"));
        const c = cible(e.clientX, e.clientY);
        if (c && c.place !== undefined) poser(gst.i, c.place);
        else if (c && c.bac) auBac(gst.i, c.voisine);
        else majTout();
        return;
      }
      toucher(gst.i, gst.k);
    }
    function annulerGeste() {
      window.removeEventListener("pointermove", surMouvement);
      window.removeEventListener("pointerup", finGeste);
      window.removeEventListener("pointercancel", annulerGeste);
      if (geste && geste.fantome) geste.fantome.remove();
      elPlaces.forEach((d) => d.classList.remove("survol"));
      geste = null;
      majTout();
    }
    function surMouvement(e) {
      if (!geste) return;
      if (!geste.fantome) {
        if (geste.i === null || Math.hypot(e.clientX - geste.x0, e.clientY - geste.y0) < 8) return;
        debutGlisser(e);
      }
      e.preventDefault();
      deplacer(e);
    }
    // Toucher sans glisser : sur une pièce, la choisir (ou l'abandonner) ; sur une place, y poser la
    // pièce choisie ; sur le bac, y ranger la pièce choisie.
    function toucher(i, k) {
      if (k !== undefined) {
        if (choix !== null && choix !== i) { poser(choix, k); return; }
        if (i !== null) { choix = choix === i ? null : i; majTout(); return; }
        return;
      }
      if (i !== null) { choix = choix === i ? null : i; majTout(); return; }
      if (choix !== null && ou().has(choix)) auBac(choix);
    }
    elPL.addEventListener("pointerdown", (e) => {
      if (geste || e.button > 0) return;
      const piece = e.target.closest(".pl-piece");
      const pl = e.target.closest(".pl-place");
      const bac = e.target.closest(".pl-bac");
      if (!piece && !pl && !bac) return;
      geste = { i: piece ? +piece.dataset.i : null, k: pl ? +pl.dataset.k : undefined, x0: e.clientX, y0: e.clientY, el: piece, fantome: null };
      window.addEventListener("pointermove", surMouvement, { passive: false });
      window.addEventListener("pointerup", finGeste);
      window.addEventListener("pointercancel", annulerGeste);
    });

    function verifier() {
      erreurs.clear();
      place.forEach((i, k) => { if (!juste(k)) erreurs.add(k); });
      majTout();
      UI.toast(erreurs.size ? `${erreurs.size} pièce${erreurs.size > 1 ? "s" : ""} mal placée${erreurs.size > 1 ? "s" : ""} (en rouge).` : "Aucune erreur pour l'instant.");
    }

    // Aide : pose une bonne pièce sur une place encore fausse ou vide (une pièce fausse qui
    // l'occupait retourne au bac).
    function poserUnePiece() {
      const fausses = attendu.map((_, k) => k).filter((k) => !juste(k));
      if (!fausses.length) return;
      const k = fausses[Math.floor(Math.random() * fausses.length)];
      const o = ou();
      // Une pièce de ce contenu qui n'est pas déjà sur une place juste.
      const i = g.pieces.findIndex((p, j) => contenu[j] === attendu[k] && !(o.has(j) && juste(o.get(j))));
      if (i < 0) return;
      const occupant = place.get(k);
      if (o.has(i)) place.delete(o.get(i));
      if (occupant !== undefined) place.delete(k);
      place.set(k, i);
      erreurs.delete(k);
      choix = null;
      sauver(); majTout(); verifierFin();
    }

    function aide() {
      UI.modal({
        titre: "Aide",
        boutons: [
          { label: "Poser une pièce", classe: "btn-principal", action: poserUnePiece },
          { label: "Effacer toute la grille", classe: "btn-danger", action: () => {
            UI.modal({
              titre: "Effacer toute la grille ?",
              html: "<p>Toutes les pièces retourneront dans le bac.</p>",
              boutons: [
                { label: "Non, garder" },
                { label: "Oui, effacer", classe: "btn-danger", action: () => {
                  place.clear(); erreurs.clear(); choix = null; victoireAffichee = false; sauver(); majTout();
                } },
              ],
            });
          } },
          { label: "Comment jouer ?", action: () => window.Tutoriel.ouvrir("puzzlettres") },
          { label: "Fermer" },
        ],
      });
    }

    elBarre.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      if (b.dataset.act === "verifier") verifier();
      else if (b.dataset.act === "aide") aide();
    });

    // ---------- Taille : le bac garde la place de toutes les pièces, le plateau prend le reste ----------
    // Le bac a une hauteur fixe (celle de toutes les pièces) : quand il se vide, la grille ne bouge pas.
    const ECART = 3, ECART_BAC = 10;
    function dimensionner() {
      const L = elPL.clientWidth - 16;
      const H = elPL.clientHeight - elBarre.offsetHeight - 16;
      let s = 12, t = 12, hb = 0;
      for (let c = 64; c >= 12; c--) {
        const b = Math.max(14, Math.round(c * 0.62));
        const cotePiece = P * b + 4;
        const parRang = Math.max(1, Math.floor((L + ECART_BAC) / (cotePiece + ECART_BAC)));
        const hBac = Math.ceil(N / parRang) * (cotePiece + ECART_BAC) + 12;
        const lPlateau = cols * (P * c + 4) + (cols - 1) * ECART + 8;
        const hPlateau = rangs * (P * c + 4) + (rangs - 1) * ECART + 8;
        hb = hBac;
        if (lPlateau <= L && hPlateau + hBac <= H) { s = c; t = b; break; }
      }
      elBac.style.height = hb + "px";
      elPL.style.setProperty("--pl", s + "px");
      elPL.style.setProperty("--plb", t + "px");
    }
    const ro = new ResizeObserver(() => dimensionner());
    ro.observe(elPL);

    majTout();
    dimensionner();
    return () => { ro.disconnect(); annulerGeste(); };
  }

  window.Puzzlettres = { valider, progression, reinitialiser, ouvrir };
})();
