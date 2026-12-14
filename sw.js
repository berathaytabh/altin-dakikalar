// Altın Dakikalar: çevrimdışı önbellek. Oyun güncellenince SURUM'u artır.
const SURUM = 'ad-v17';
const DOSYALAR = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SURUM).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Önce ağ, olmazsa önbellek: internet varken hep en yeni sürüm gelir.
// Zayıf çekimde ağ 5 sn içinde cevap vermezse önbellekteki kopya açılır (oyun takılı kalmaz).
const BEKLE_MS = 5000;
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Videolar ve altyazılar önbelleğe alınmaz (büyük dosyalar, parça parça yüklenir).
  if (new URL(e.request.url).pathname.includes('/video/')) return;
  // Sayfanın kendisi her açılışta sunucuya sorulur; tarayıcı önbelleği eski kopyayı vermesin.
  const ag = (e.request.mode === 'navigate' ? fetch(e.request.url, {cache: 'no-cache'}) : fetch(e.request)).then(r => {
    if (r.ok) { const kopya = r.clone(); caches.open(SURUM).then(c => c.put(e.request, kopya)); }
    return r;
  });
  const yedek = () => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./index.html'));
  e.respondWith(
    Promise.race([ag, new Promise((_, red) => setTimeout(() => red(new Error('zaman aşımı')), BEKLE_MS))])
      .catch(() => yedek().then(r => r || ag))
  );
});
