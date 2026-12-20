importScripts("versao.js");
const V = "mi-v" + APP_VERSION;
const SHELL = ["./", "index.html", "estilo.css", "firebase-config.js", "versao.js", "tema.js", "app.js", "manifest.json", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-512-maskable.png", "icons/apple-touch-icon.png", "fonts/inter-latin.woff2"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  const same = u.origin === location.origin;
  if (!same && u.hostname !== "www.gstatic.com") return;
  if (r.headers.has("range")) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: same });
    const net = fetch(r).then(res => { if (res && ((res.ok && res.status === 200) || res.type === "opaque")) c.put(r, res.clone()); return res; });
    const fallback = () => hit || (r.mode === "navigate" ? c.match("index.html") : null) || Response.error();
    if (same && r.mode === "navigate") return hit ? Promise.race([net, new Promise(ok => setTimeout(() => ok(hit), 2500))]).catch(fallback) : net.catch(fallback);
    if (same) { if (hit) { net.catch(() => {}); return hit; } return net.catch(fallback); }
    return hit || net.catch(fallback);
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow("./")));
});
