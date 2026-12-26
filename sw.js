/* Siteyi cihazda tutar: internet yokken de açılır. Sayfa her açılışta önce ağdan istenir, yeni sürüm hiç beklemez.
   Dosyaların adında içeriklerinin özeti var, bu yüzden bir kez inen bir daha inmez. Yapay zekâ istekleri buradan geçmez. */
const AD = 'fikir-arenasi-1', KOK = new URL('./', self.location).href, SABIR = 4000;
const parcalar = s => [...new Set([...s.matchAll(/\.\/assets\/[\w.-]+/g)].map(m => new URL(m[0], KOK).href))];
async function doldur(html) {
  const k = await caches.open(AD), L = parcalar(html);
  await Promise.all(L.map(async u => { if (await k.match(u)) return; const r = await fetch(u); if (r.ok) { if (u.endsWith('.css')) { const css = await r.clone().text(); await Promise.all([...css.matchAll(/url\((?:\.\/)?([\w.-]+\.woff2)\)/g)].map(async m => { const f = new URL('assets/' + m[1], KOK).href; if (!(await k.match(f))) await k.add(f); })); } await k.put(u, r); } }));
  // eski sürümün büyük dosyaları yer tutmasın
  for (const q of await k.keys()) if (/\/assets\/(index|motor)-[\w-]+\.(js|css)$/.test(q.url) && !L.includes(q.url)) await k.delete(q);
}
async function sayfa() {
  const k = await caches.open(AD), ag = fetch(KOK, { cache: 'no-cache' }).then(async r => { if (!r.ok) throw new Error(String(r.status)); await k.put(KOK, r.clone()); doldur(await r.clone().text()).catch(() => {}); return r; });
  const eldeki = await k.match(KOK); if (!eldeki) return ag; return Promise.race([ag.catch(() => eldeki), new Promise(t => setTimeout(() => t(eldeki), SABIR))]);
}
self.addEventListener('install', e => e.waitUntil((async () => { const k = await caches.open(AD), r = await fetch(KOK, { cache: 'no-cache' }), s = await r.clone().text(); await k.put(KOK, r); await doldur(s); await k.addAll(['manifest.webmanifest', 'simge-192.png', 'simge-180.png'].map(u => new URL(u, KOK).href)); self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const n of await caches.keys()) if (n.startsWith('fikir-arenasi-') && n !== AD) await caches.delete(n); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || !q.url.startsWith(KOK)) return;
  if (q.mode === 'navigate') { e.respondWith(sayfa()); return; }
  e.respondWith((async () => { const k = await caches.open(AD), v = await k.match(q, { ignoreSearch: true }); if (v) return v; const r = await fetch(q); if (r.ok && r.status === 200) await k.put(q, r.clone()); return r; })());
});
