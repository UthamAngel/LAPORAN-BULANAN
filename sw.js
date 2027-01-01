// ============================================================================
// SERVICE WORKER — PWA LAPORAN BULANAN SEKOLAH
// - Cache-first / stale-while-revalidate untuk file lokal & CDN statis
//   agar loading jauh lebih cepat dan aplikasi tetap bisa dibuka saat offline.
// - Network-only untuk API Firebase Firestore / Auth agar data selalu real-time.
// ============================================================================

const CACHE_NAME = "lbs-smpn07-pwa-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./manifest.json",
  "./firebase-config.js",
  "./admin.js",
  "./data-store.js",
  "./pdf-print.js",
  "./excel-export.js",
  "./views-cover.js",
  "./views-pengantar.js",
  "./views-charts.js",
  "./views-general.js",
  "./views-identity.js",
  "./views-recap.js",
  "./views-facilities.js",
  "./views-mutations.js",
  "./import-bulk.js",
  "./activity-log.js",
  "./views-admin.js",
  "./auth-gate.js",
  "./app.js",
  "./1.jpg",
  "./2.jpg",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        APP_SHELL.map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => null)
        )
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = req.url;
  // Jangan cache request API Firestore / Auth agar data selalu live
  if (
    url.includes("firestore.googleapis.com") ||
    url.includes("identitytoolkit.googleapis.com") ||
    url.includes("securetoken.googleapis.com") ||
    url.includes("firebaseinstallations.googleapis.com") ||
    url.includes("google-analytics.com")
  ) {
    return;
  }

  // Untuk navigasi halaman (index.html): Network-first dengan fallback cache cepat
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put("./index.html", copy));
          }
          return res;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Untuk file lokal & CDN statis (JS, CSS, Font, Gambar): Cache-first + update di belakang
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((networkRes) => {
          if (networkRes && (networkRes.ok || networkRes.type === "opaque")) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return networkRes;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
