const V='kompass-v24';
const CORE=['./','index.html','css/app.css','js/app.js','js/core.js','js/m1-aufbau.js','js/m2-karte.js','js/m3-distanz.js','js/m4-deklination.js','js/m5-navigieren.js','js/m6-anpeilen.js','js/m7-standort.js','js/m8-signale.js','js/m9-hangneigung.js','js/sensors.js','js/sheet.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','lib/leaflet.js','lib/leaflet.css','lib/wmm2025.min.js','fonts/barlow-latin-400-normal.woff2','fonts/barlow-latin-500-normal.woff2','fonts/barlow-latin-600-normal.woff2','fonts/barlow-latin-700-normal.woff2','fonts/barlow-condensed-latin-600-normal.woff2','fonts/barlow-condensed-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin===location.origin){
    // Netz zuerst, damit Updates ankommen; offline aus dem Cache
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
  }else if(/(wmts\.geo\.admin\.ch)$/.test(u.hostname)){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const c=n.clone();caches.open(V).then(x=>x.put(e.request,c));return n})));
  }
});
