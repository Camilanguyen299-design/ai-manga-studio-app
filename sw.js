/*
 * Service worker của AI Manga Studio (bản web).
 * Chỉ lưu đệm VỎ ỨNG DỤNG (HTML/JS/CSS/WASM/biểu tượng) để mở được khi không có mạng.
 * KHÔNG lưu dữ liệu tác phẩm (nằm trong IndexedDB) và KHÔNG chặn/lưu request tới nhà cung cấp AI (khác origin).
 *  - Cài đặt: lưu sẵn TOÀN BỘ file của bản build (danh sách sinh lúc build) ⇒ lần mở đầu tiên xong là dùng offline được.
 *  - Trang (navigate): mạng trước, mất mạng thì dùng bản đã lưu ⇒ luôn nhận bản mới khi online.
 *  - assets/ (tên có mã băm, không đổi nội dung): bộ đệm trước.
 *  - Còn lại cùng origin: mạng trước, lỗi thì dùng bộ đệm.
 */
// scripts/sw-precache.mjs thay hai dòng dưới khi build: danh sách MỌI file của bản build + mã phiên bản
const PRECACHE = ["./","./assets/base64-CnK8Lz8t.js","./assets/capacitorSqliteDriver-BkDVFXVu.js","./assets/esm-CucJMzPc.js","./assets/index-DwmftDcg.css","./assets/index-lOEyUsS2.js","./assets/keystoreSecretStore-D_lCw5u5.js","./assets/nativeHttpClient-BoNyP1y7.js","./assets/nativePlugins-B_WtJL7I.js","./assets/safFileStore-C-KKAceK.js","./assets/sql-wasm-Bu87Kycj.wasm","./assets/web-B6jNd6DG.js","./assets/web-CtgBA5MY.js","./assets/webPlatform-CaCMBq4q.js","./fonts/bangers-LICENSE.txt","./fonts/bangers-latin-400-normal.woff2","./fonts/bangers-vietnamese-400-normal.woff2","./fonts/be-vietnam-pro-LICENSE.txt","./fonts/be-vietnam-pro-latin-400-normal.woff2","./fonts/be-vietnam-pro-latin-700-normal.woff2","./fonts/be-vietnam-pro-latin-900-normal.woff2","./fonts/be-vietnam-pro-vietnamese-400-normal.woff2","./fonts/be-vietnam-pro-vietnamese-700-normal.woff2","./fonts/be-vietnam-pro-vietnamese-900-normal.woff2","./fonts/manifest.json","./fonts/pangolin-LICENSE.txt","./fonts/pangolin-latin-400-normal.woff2","./fonts/pangolin-vietnamese-400-normal.woff2","./fonts/patrick-hand-LICENSE.txt","./fonts/patrick-hand-latin-400-normal.woff2","./fonts/patrick-hand-vietnamese-400-normal.woff2","./icons/apple-touch-180.png","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./index.html","./manifest.webmanifest"];
const CACHE = 'ams-shell-b4825e3fc62f';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ams-shell-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function networkFirst(req, fallbackUrl) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(fallbackUrl ?? req, res.clone());
    return res;
  } catch (e) {
    const hit = await cache.match(fallbackUrl ?? req);
    if (hit) return hit;
    throw e;
  }
}
async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // AI provider, CDN… không đụng tới
  if (req.mode === 'navigate') { e.respondWith(networkFirst(req, new URL('./index.html', self.registration.scope).href)); return; }
  if (url.pathname.includes('/assets/')) { e.respondWith(cacheFirst(req)); return; }
  e.respondWith(networkFirst(req));
});
