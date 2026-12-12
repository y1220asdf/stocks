/* The game is delivered by one public HTML page plus immutable Next.js assets. */
const CACHE_PREFIX = "baigujing-pwa-";
// 需要淘汰離線資源時調整版本。啟用新版本時只清理本專案的舊快取。
const CACHE_NAME = `${CACHE_PREFIX}2`;
const HOME = "/";
const PUBLIC_ASSETS = [
  "/assets/hero-path-line.svg",
  "/assets/map-path-line.svg",
  "/assets/mascot-spirit.svg",
  "/assets/mascot-growth-arrow.svg",
  "/assets/mascot-holding-hand.svg",
  "/assets/mascot-mint-sparkle.svg",
  "/fonts/huninn.woff2",
  "/fonts/noto-sans-tc.woff2",
  "/fonts/space-grotesk.woff2",
  "/fonts/jetbrains-mono.woff2",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/manifest.webmanifest",
];

async function cacheShell(cache, response) {
  const html = await response.clone().text();
  const assets = new Set(
    Array.from(html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g), (match) => match[1])
  );
  // Commit HTML only once its scripts and styles are available offline.
  const missing = (await Promise.all(
    Array.from(assets, async (asset) => (await cache.match(asset)) ? null : asset)
  )).filter(Boolean);
  if (missing.length) await cache.addAll(missing);
  await cache.put(HOME, response);
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const home = await fetch(HOME, { cache: "reload" });
    if (!home.ok) throw new Error("Unable to load the game shell");
    await cache.addAll(PUBLIC_ASSETS);
    await cacheShell(cache, home);
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // 首頁優先走網路取得新版；斷線或伺服器出錯時才回退到已備妥的離線首頁。
  if (request.mode === "navigate" && url.pathname === HOME) {
    const network = fetch(request);
    event.waitUntil(network.then(async (response) => {
      if (response.ok && !response.redirected && response.headers.get("Content-Type")?.includes("text/html")) {
        const copy = response.clone();
        const cache = await caches.open(CACHE_NAME);
        await cacheShell(cache, copy);
      }
    }).catch(() => {}));
    event.respondWith((async () => {
      try {
        const response = await network;
        if (response.status < 500) return response;
        return (await (await caches.open(CACHE_NAME)).match(HOME)) ?? response;
      } catch {
        return (await (await caches.open(CACHE_NAME)).match(HOME)) ?? Response.error();
      }
    })());
    return;
  }

  // Cache game assets only. AI requests and other endpoints stay on the network.
  if (!url.pathname.startsWith("/_next/static/") && !PUBLIC_ASSETS.includes(url.pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && !response.redirected && response.status !== 206) {
      await cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  })());
});
