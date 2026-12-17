// Service worker « Affiches en ville » (version 202612162207)
const V = "aev-202612162207";
const COEUR = ["./", "index.html", "manifest.json", "css/app.css", "css/polices.css", "js/agenda.js", "js/app.js", "js/base.js", "js/carte.js", "js/compte.js", "js/avis.js", "js/decouvrir.js", "js/donnees.js", "js/favoris.js", "js/fiche.js", "js/horaires.js", "js/leaflet.js", "js/legal.js", "js/menus.js", "js/parcours.js", "js/partage.js", "js/perso.js", "js/pratique.js", "js/restos.js", "js/retour.js", "js/saisons.js", "js/scan.js", "js/seances.js", "js/soiree.js", "js/sponso.js", "js/stories.js", "js/velo.js", "js/voyage.js", "fonts/1Ptgg87LROyAm3K8-C8QSw.woff2", "fonts/1Ptgg87LROyAm3K9-C8QSw.woff2", "fonts/1Ptgg87LROyAm3Kz-C8.woff2", "fonts/fonts.css", "fonts/k3kPo8UDI-1M0wlSV9XAw6lQkqWY8Q82sLySOxK-vA.woff2", "fonts/k3kPo8UDI-1M0wlSV9XAw6lQkqWY8Q82sLyTOxK-vA.woff2", "fonts/k3kPo8UDI-1M0wlSV9XAw6lQkqWY8Q82sLydOxI.woff2", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-192.png", "icons/maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(COEUR)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // Réseau d'abord (données à jour), cache si hors ligne. Les affiches par ville sont gardées après la 1re visite.
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
// Notifications des favoris (envoyées par la fonction Supabase « alertes »)
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.titre || "Affiches en ville", { body: d.texte || "", icon: "icons/icon-192.png", badge: "icons/icon-192.png", data: { url: d.url || "./" } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const u = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(L => { for (const c of L) if ("focus" in c) { c.navigate(u); return c.focus(); } return clients.openWindow(u); }));
});
