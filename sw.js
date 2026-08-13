/* BTM SPLIT — service worker
   Stratégie : cache d'abord, réseau en secours.
   L'app est un fichier unique sans dépendance externe : une fois les 6 fichiers
   en cache, elle démarre sans réseau, ce qui est le cas d'usage réel — une salle
   de sport en sous-sol.

   Rien de ce que tu saisis ne passe ici. Le service worker ne met en cache que
   le CODE de l'app ; tes séances vivent dans le localStorage du navigateur, qui
   n'est ni touché ni lu par ce fichier, et survit donc aux mises à jour.

   Pour publier une nouvelle version : incrémenter VERSION. L'ancien cache est
   supprimé à l'activation, et la nouvelle version prend la main au prochain
   démarrage à froid — jamais en pleine séance.
*/
const VERSION = "btm-split-v2.1.0";
const ASSETS = [
  "./",
  "./index.html",
  "./INSTALLATION.html",
  "./manifest.webmanifest",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png",
  "./icons/favicon-64.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(VERSION).then(cache =>
      /* addAll échoue en bloc si un seul fichier manque : on met chaque entrée
         séparément pour qu'une icône absente ne casse pas toute l'installation */
      Promise.all(ASSETS.map(url =>
        cache.add(new Request(url, { cache: "reload" })).catch(() => {})
      ))
    )
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* Navigation : on sert l'app depuis le cache immédiatement, et on rafraîchit
     la copie en arrière-plan pour le lancement suivant. */
  if (req.mode === "navigate") {
    event.respondWith(
      caches.match("./index.html").then(hit => {
        const net = fetch(req).then(res => {
          if (res && res.ok) caches.open(VERSION).then(c => c.put("./index.html", res.clone()));
          return res;
        });
        return hit || net.catch(() => caches.match("./"));
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok && res.type === "basic") {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => hit))
  );
});
