const VERSION='6.9.0';
const CACHE=`velqor-${VERSION}`;
const CORE=['./','./index.html','./styles-v52.css','./mvp-beta.css','./prelaunch-v61.css','./polyfills-v52.js','./auth-client.js','./api-client.js','./data.js','./core-v52.js','./platform-v6.js','./app-v52.js','./a11y-v52.js','./mvp-beta.js','./prelaunch-v61.js','./home-experience-polish.js','./home-experience-polish.css','./decision-lens.js','./decision-lens.css','./velqor-ten.js','./velqor-ten.css','./match-engine.js','./match-engine.css','./match-detail.js','./match-detail.css','./velqor-experience.js','./velqor-experience.css','./velqor-page-polish.css','./regional-intelligence-v67.css','./velqor-world-ui.js','./velqor-world-design.css','./velqor-tactical-lab.js','./velqor-tactical-lab.css','./velqor-match-briefing.js','./velqor-match-briefing.css','./i18n-v67.js','./match-engine-v67.js','./match-intelligence-ui-v67.js','./match-intelligence-v69.js','./match-intelligence-v69.css','./geo-recommendations-v67.js','./velqor-world-ui.js','./velqor-world-design.css','./manifest.webmanifest','./icon.svg','./about.html','./privacy.html','./terms.html'];
const NETWORK_ONLY=pathname=>pathname==='/runtime-config.js'||pathname==='/health'||pathname==='/ready'||pathname.startsWith('/v1/')||pathname.startsWith('/auth/');
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);for(const asset of CORE){try{await cache.add(asset)}catch(error){if(['./','./index.html','./core-v52.js','./platform-v6.js','./app-v52.js','./styles-v52.css','./auth-client.js','./api-client.js','./prelaunch-v61.js','./prelaunch-v61.css','./home-experience-polish.js','./home-experience-polish.css','./decision-lens.js','./decision-lens.css','./velqor-ten.js','./velqor-ten.css','./match-engine.js','./match-engine.css','./match-detail.js','./match-detail.css','./velqor-experience.js','./velqor-experience.css','./velqor-page-polish.css','./regional-intelligence-v67.css','./i18n-v67.js','./match-engine-v67.js','./match-intelligence-ui-v67.js','./match-intelligence-v69.js','./match-intelligence-v69.css','./geo-recommendations-v67.js'].includes(asset))throw error;console.warn('Optional asset failed',asset)}}await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Runtime-cache the approved photo CDN. The cache is shared with same-origin
  // assets so existing version cleanup also removes old external image entries.
  if (url.origin !== self.location.origin) {
    if (url.hostname === 'images.unsplash.com' && request.destination === 'image') {
      event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response && (response.ok || response.type === 'opaque')) {
            try {
              await cache.put(request, response.clone());
              const keys = await cache.keys();
              if (keys.length > 48) {
                await Promise.all(keys.slice(0, keys.length - 48).map(key => cache.delete(key)));
              }
            } catch (error) {
              console.warn('VELQOR image cache unavailable', error?.message || error);
            }
          }
          return response;
        } catch {
          return new Response('', { status: 503, statusText: 'Image unavailable offline' });
        }
      })());
    }
    return;
  }

  if (NETWORK_ONLY(url.pathname)) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: 'no-store' });
        if (response.ok) (await caches.open(CACHE)).put(request, response.clone());
        return response;
      } catch {
        return (await caches.match(request)) || (await caches.match('./index.html')) || new Response('VELQOR offline', { status: 503 });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    const network = fetch(request).then(async response => {
      if (response.ok) (await caches.open(CACHE)).put(request, response.clone());
      return response;
    }).catch(() => null);
    return cached || await network || new Response('', { status: 503, statusText: 'Offline' });
  })());
});
