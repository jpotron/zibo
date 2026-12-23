// Jeu disponible hors ligne. Changer JEU à chaque mise à jour ; LOURD seulement si modele/ ou lib/ changent.
const JEU = 'zibo-jeu-5', LOURD = 'zibo-lourd-1';
const FICHIERS = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'js/jeu.js', 'js/zibo.js', 'js/contenu.js', 'js/niveau.js', 'js/voix.js', 'js/ecoute.js', 'js/ecoute-worker.js', 'js/prononciation.js', 'icones/icone-192.png', 'icones/icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(JEU).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache:'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('zibo-') && x !== JEU && x !== LOURD).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Ces en-têtes autorisent l'analyse de la voix sur plusieurs cœurs, donc plus rapide.
const isoler = r => { if (!r || r.status !== 200) return r; const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'require-corp'); h.set('Cross-Origin-Resource-Policy', 'same-origin'); return new Response(r.body, { status:200, headers:h }); };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const lourd = /\/(modele|lib|voix)\//.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(lourd ? LOURD : JEU);
    if (lourd) {
      const d = await c.match(u.pathname); if (d) return isoler(d);
      const r = await fetch(e.request); if (r.status === 200) e.waitUntil(c.put(u.pathname, r.clone()).catch(() => {}));
      return isoler(r);
    }
    try { const r = await fetch(e.request); if (r.status === 200) e.waitUntil(c.put(e.request, r.clone())); return isoler(r); }
    catch { return isoler(await c.match(e.request, { ignoreSearch:true }) || await c.match('./')); }
  })());
});
