const V='kompass-v25';
const TILES='tiles-v1',MAXT=2500;   // Laufzeit-Cache für Kacheln, begrenzt; Offline-Blätter liegen in 'sheet-…' und werden nie gekürzt
const CORE=['./','index.html','css/app.css','js/app.js','js/core.js','js/offline.js','js/m1-aufbau.js','js/m2-karte.js','js/m3-distanz.js','js/m4-deklination.js','js/m5-navigieren.js','js/m6-anpeilen.js','js/m7-standort.js','js/m8-signale.js','js/m9-hangneigung.js','js/sensors.js','js/sheet.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','lib/leaflet.js','lib/leaflet.css','lib/wmm2025.min.js','fonts/barlow-latin-400-normal.woff2','fonts/barlow-latin-500-normal.woff2','fonts/barlow-latin-600-normal.woff2','fonts/barlow-latin-700-normal.woff2','fonts/barlow-condensed-latin-600-normal.woff2','fonts/barlow-condensed-latin-700-normal.woff2'];
const keep=k=>k===V||k===TILES||k.startsWith('sheet-');
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>!keep(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
let puts=0,trimming=false;
async function trim(){
  if(trimming)return;trimming=true;
  try{const c=await caches.open(TILES),ks=await c.keys();   // keys() liefert Einfügereihenfolge: älteste zuerst
    for(let i=0;i<ks.length-MAXT;i++)await c.delete(ks[i]);}catch(e){}
  trimming=false;
}
async function tile(req){
  const hit=await caches.match(req.url);if(hit)return hit;
  // CORS-Abruf, damit der Cache keine undurchsichtigen (stark aufgeblähten) Antworten speichert; sonst wie vom Browser verlangt
  let r;try{r=await fetch(req.url,{mode:'cors',credentials:'omit'})}catch(e){r=await fetch(req)}
  if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(TILES).then(x=>x.put(req.url,c)).then(()=>{if(++puts%50===0)trim()})}
  return r;
}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin===location.origin){
    // Netz zuerst, damit Updates ankommen; offline aus dem Cache
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
  }else if(u.hostname==='wmts.geo.admin.ch'){
    e.respondWith(tile(e.request));
  }
});
