// Offline support for the F193 revision site.
// Pages are fetched fresh when online (so updates appear), and fall back to the saved copy offline.
const V = "f193-v1";
const CORE = [
  "./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js",
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(x => { const y = x.clone(); caches.open(V).then(c => c.put(r, y)); return x; })
      .catch(() => caches.match(r).then(m => m || caches.match("./index.html"))));
  } else if (u.hostname === "www.gstatic.com") {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => { const y = x.clone(); caches.open(V).then(c => c.put(r, y)); return x; })));
  }
  // Firebase sign-in and database traffic is never intercepted.
});
