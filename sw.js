// Service worker : l'application fonctionne hors connexion.
// Changer VERSION à chaque mise en ligne pour forcer la mise à jour.
const VERSION = "mes-jeux-v48";
const FICHIERS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/app.css",
  "js/app.js",
  "js/chasse-croise.js",
  "js/puzzle.js",
  "js/data-puzzle.js",
  "js/bibliotheque.js",
  "js/mots-codes.js",
  "js/mot-mysterieux.js",
  "js/alphamot.js",
  "js/mots-cases.js",
  "js/puzzlettres.js",
  "js/sudoku.js",
  "js/mahjong.js",
  "img/mahjong/Man1.svg",
  "img/mahjong/Man2.svg",
  "img/mahjong/Man3.svg",
  "img/mahjong/Man4.svg",
  "img/mahjong/Man5.svg",
  "img/mahjong/Man6.svg",
  "img/mahjong/Man7.svg",
  "img/mahjong/Man8.svg",
  "img/mahjong/Man9.svg",
  "img/mahjong/Pin1.svg",
  "img/mahjong/Pin2.svg",
  "img/mahjong/Pin3.svg",
  "img/mahjong/Pin4.svg",
  "img/mahjong/Pin5.svg",
  "img/mahjong/Pin6.svg",
  "img/mahjong/Pin7.svg",
  "img/mahjong/Pin8.svg",
  "img/mahjong/Pin9.svg",
  "img/mahjong/Sou1.svg",
  "img/mahjong/Sou2.svg",
  "img/mahjong/Sou3.svg",
  "img/mahjong/Sou4.svg",
  "img/mahjong/Sou5.svg",
  "img/mahjong/Sou6.svg",
  "img/mahjong/Sou7.svg",
  "img/mahjong/Sou8.svg",
  "img/mahjong/Sou9.svg",
  "img/mahjong/Ton.svg",
  "img/mahjong/Nan.svg",
  "img/mahjong/Shaa.svg",
  "img/mahjong/Pei.svg",
  "img/mahjong/Chun.svg",
  "img/mahjong/Hatsu.svg",
  "img/mahjong/Haku.svg",
  "img/mahjong/Front.svg",
  "js/cartes.js",
  "js/reussites.js",
  "img/cartes-paris/King_of_spades_fr.svg",
  "img/cartes-paris/King_of_hearts_fr.svg",
  "img/cartes-paris/King_of_diamonds_fr.svg",
  "img/cartes-paris/King_of_clubs_fr.svg",
  "img/cartes-paris/Queen_of_spades_fr.svg",
  "img/cartes-paris/Queen_of_hearts_fr.svg",
  "img/cartes-paris/Queen_of_diamonds_fr.svg",
  "img/cartes-paris/Queen_of_clubs_fr.svg",
  "img/cartes-paris/Jack_of_spades_fr.svg",
  "img/cartes-paris/Jack_of_hearts_fr.svg",
  "img/cartes-paris/Jack_of_diamonds_fr.svg",
  "img/cartes-paris/Jack_of_clubs_fr.svg",
  "js/tutoriel.js",
  "js/tutoriels.js",
  "js/recadrage.js",
  "js/couverture.js",
  "fonts/DejaVuSerif-Bold-latin.woff2",
  "js/google-photos.js",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-512-maskable.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Réseau d'abord (pour recevoir les nouvelles versions), cache si hors ligne.
// cache: "no-cache" oblige à revalider auprès du site, sans passer par le cache HTTP
// du navigateur (GitHub Pages le garde 10 minutes).
self.addEventListener("fetch", (e) => {
  // Seuls les fichiers de l'appli passent par ici ; les contenus de la Bibliothèque
  // (autre site) sont conservés par l'appli elle-même dans IndexedDB.
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(new Request(e.request, { cache: "no-cache" }))
      .then((rep) => {
        const copie = rep.clone();
        caches.open(VERSION).then((c) => c.put(e.request, copie));
        return rep;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
