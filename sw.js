// Cinematography Bible - offline cache (LeeDev). Change V when you upload a new version.
const V = "cinebible-v0.11.11", LIB = "cinebible-lib";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(FILES.map(f => c.add(new Request(f, {cache: "reload"}))))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== LIB).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// App files: served from the cache instantly (no waiting for the network). pdf.js from the CDN: cached after the first load.
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url), cdn = /^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|tessdata\.projectnaptha\.com)$/.test(u.hostname);
  if (u.origin !== location.origin && !cdn) return;
  e.respondWith(caches.match(r, {ignoreSearch: true}).then(m => {
    if (m) return m;
    return fetch(r).then(x => {
      if (x && (x.ok || x.type === "opaque")) { const c = x.clone(); caches.open((cdn || /\/(tess-[^/]+|eng\.traineddata\.gz)$/.test(u.pathname)) ? LIB : V).then(k => k.put(r, c)); }
      return x;
    }).catch(() => cdn ? Response.error() : caches.match("index.html"));
  }));
});
