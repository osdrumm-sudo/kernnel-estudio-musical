/* Practiland Estudio musical · recursos para uso sin conexión · OSS/26 */
importScripts('./device-capabilities.js');
const CACHE_NAME = 'kernnel-shell-20261226-practiland-brand-v2';
const SHELL = ['./brand/identity.css?v=20261226-brand', './brand/practiland_logo_horizontal_transparente.webp', './brand/practiland_app_icon.webp', './icons/icon-maskable-512.png', './minimal-interface.css?v=20261222-inline-notes', './minimal-interface.js?v=20261222-inline-notes', './sketch-visual.css?v=20261223-basico', './bienvenida.html', './portada.js', './portada-demo.js?v=20261226-brand', './portada-demo.css?v=20261222-study-demo', './admin-plans.js?v=20261221', './ui3-layout.css?v=20261218-admin', './ui3-layout.js?v=20261218-admin', './admin-panel.css?v=20261221-plans', './admin-panel.js?v=20261221-plans', './admin-onboarding.js?v=20261218-onboarding', './menu-tutorials-core.js?v=20261223-backups', './menu-tutorials.js', './onboarding-spotlight.js', './onboarding.css', './onboarding-core.js', './onboarding-store.js', './onboarding-ui.js', './', './index.html', './ui-v2.css', './ui-v2.js?v=20261223-rep-colors', './metriqa-amber.js?v=20261222-score', './metronome-audio.js', './music-core.js', './music-clock.js', './device-capabilities.js', './metriqa-amber.css', './mobile-usability.css?v=20261222-inline-notes', './study-mode.css?v=20261217-touch-large', './design-theme.css', './design-layout.css?v=20261223-rep-colors', './design-theme.js', './display-profile.js', './study-aids.js', './study-comments.js?v=20261222-inline-notes', './study-touch.js', './study-score.js?v=20261222-inline-notes', './study-score.css?v=20261222-inline-notes', './manifest.webmanifest', './cloud.js', './usage-admin.js', './sync-core.js', './sync-engine.js', './sync-store.js', './access.css', './firebase-config.js', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
const ADVANCED = ['./sketch-visual.js?v=20261223-basico', './metriqa-player-bridge.js', './metriqa-player-v02.html'];
if(!self.MetriqaDevice.phone) SHELL.push(...ADVANCED);
const SCOPE = new URL(self.registration.scope);
const APP_DOCUMENT = new URL('./index.html', SCOPE).href;
const APP_ENTRIES = new Set([SCOPE.pathname, new URL(APP_DOCUMENT).pathname]);
const SHELL_PATHS = new Set(SHELL.map(path => new URL(path, SCOPE).pathname));
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('kernnel-shell-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  // Evaluaciones, administración y API siempre conservan su propia ruta y política de red.
  const relativePath = url.pathname.slice(SCOPE.pathname.length);
  if (relativePath === 'admin-onboarding' || relativePath.startsWith('admin-onboarding/')) return;
  if (relativePath === 'evaluacion' || relativePath.startsWith('evaluacion/') || relativePath === 'api' || relativePath.startsWith('api/')) return;
  if (request.mode === 'navigate') {
    if (relativePath === 'bienvenida.html') {
      const welcome=new URL('./bienvenida.html',SCOPE).href;
      event.respondWith(fetch(request).catch(async()=> (await (await caches.open(CACHE_NAME)).match(welcome)) || Response.error()));
      return;
    }
    if (!APP_ENTRIES.has(url.pathname)) return;
    // Solo el documento de la aplicación puede reemplazar su copia sin conexión.
    event.respondWith(fetch(request).then(response => {
      const destination = new URL(response.url || request.url);
      if (response.ok && destination.origin === SCOPE.origin && APP_ENTRIES.has(destination.pathname)) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(APP_DOCUMENT, copy)));
      }
      return response;
    }).catch(async () => (await (await caches.open(CACHE_NAME)).match(APP_DOCUMENT)) || Response.error()));
    return;
  }
  if (!SHELL_PATHS.has(url.pathname)) return;
  if (url.pathname.endsWith('/firebase-config.js') || url.pathname.endsWith('/cloud.js')) {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
      }
      return response;
    }).catch(async () => (await (await caches.open(CACHE_NAME)).match(request)) || Response.error()));
    return;
  }
  event.respondWith(caches.open(CACHE_NAME).then(cache => cache.match(request)).then(cached => cached || fetch(request)));
});


