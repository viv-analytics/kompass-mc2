/* Offline-Paket: Kacheln des gewählten Blatts in einen eigenen Cache laden (Service Worker liefert sie dann aus) */
const OFF={run:null};
const offKey=s=>'sheet-'+s.scale+'-'+s.nr;
const offMeta=()=>{try{return JSON.parse(localStorage.getItem('mc2-off')||'{}')}catch(e){return{}}};
const offSave=m=>{try{localStorage.setItem('mc2-off',JSON.stringify(m))}catch(e){}};
const mb=b=>(b/1048576).toFixed(b<1048576*10?1:0)+' MB';
function t2xy(lat,lon,z){const n=2**z,r=lat*Math.PI/180;return[Math.floor((lon+180)/360*n),Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n)]}
/* Kachelliste: Landeskarte z12–15 (LK25) bzw. z11–14 (LK50), Wanderwege und Hangneigung ab z13 */
function offTiles(s){
  const[x0,y0,x1,y1]=s.bbox,c=[wgs(x0,y0),wgs(x1,y0),wgs(x0,y1),wgs(x1,y1)];
  const la=c.map(p=>p[0]),lo=c.map(p=>p[1]),N=Math.max(...la),S=Math.min(...la),W=Math.min(...lo),E=Math.max(...lo);
  const zmax=s.scale===25?15:14,L=[[`ch.swisstopo.pixelkarte-farbe-pk${s.scale}.noscale`,'jpeg',zmax-3],['ch.swisstopo.swisstlm3d-wanderwege','png',13],['ch.swisstopo.hangneigung-ueber_30','png',13]],u=[];
  for(const[l,ext,z0]of L)for(let z=z0;z<=zmax;z++){const[a,b]=t2xy(N,W,z),[cc,d]=t2xy(S,E,z);for(let x=a;x<=cc;x++)for(let y=b;y<=d;y++)u.push(tileUrl(l,ext).replace('{z}',z).replace('{x}',x).replace('{y}',y))}
  return u;
}
async function offGo(){
  const s=SH.sel;if(!s||OFF.run)return;
  if(!('caches' in window)||!navigator.serviceWorker||!navigator.serviceWorker.controller){offMsg('<p class="warn">Offline-Speicher braucht den Service Worker. Seite einmal neu laden (nur über https).</p>');return}
  const urls=offTiles(s),key=offKey(s),had=!!offMeta()[key],c=await caches.open(key),run={stop:false,done:0,bytes:0,fail:0};OFF.run=run;
  try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist()}catch(e){}
  offUI();
  // erste Kachel als CORS-Test: ohne CORS-Header würde der Cache undurchsichtige Antworten speichern, die das Speicherkontingent stark belasten
  try{const r=await fetch(urls[0],{mode:'cors',credentials:'omit'});if(!r.ok)throw 0;await c.put(urls[0],r.clone());run.bytes+=(await r.blob()).size;run.done=1}
  catch(e){OFF.run=null;offUI('<p class="warn">swisstopo-Kacheln lassen sich nicht offline speichern (keine Verbindung oder Server erlaubt keinen Direktabruf).</p>');return}
  let i=1;const worker=async()=>{while(!run.stop&&i<urls.length){const u=urls[i++];
      try{if(!(await c.match(u))){const r=await fetch(u,{mode:'cors',credentials:'omit'});if(r.ok){await c.put(u,r.clone());run.bytes+=(await r.blob()).size}else if(r.status!==404)run.fail++}}catch(e){run.fail++}
      run.done++;if(run.done%20===0)offProg(urls.length)}};
  await Promise.all(Array.from({length:6},worker));
  OFF.run=null;
  if(run.stop){if(!had)await caches.delete(key);offUI(`<p class="note">Abgebrochen.${had?'':' Teilweise geladene Kacheln wurden gelöscht.'}</p>`);return}
  const m=offMeta();m[key]={n:urls.length,bytes:run.bytes,fail:run.fail,date:new Date().toISOString().slice(0,10)};offSave(m);
  offUI(run.fail?`<p class="warn">${run.fail} Kacheln fehlen. «Aktualisieren» lädt nur die fehlenden nach.</p>`:'');
}
async function offDel(){const s=SH.sel;if(!s)return;await caches.delete(offKey(s));const m=offMeta();delete m[offKey(s)];offSave(m);offUI()}
const offMsg=h=>{$('shOff').innerHTML=h};
function offProg(n){const r=OFF.run,p=$('offBar');if(!r||!p)return;p.value=r.done;p.max=n;$('offTxt').textContent=`${r.done} / ${n} Kacheln · ${mb(r.bytes)}`}
async function offUI(extra=''){
  const s=SH.sel;if(!s){offMsg('');return}
  const k=offKey(s),m=offMeta()[k],n=offTiles(s).length;
  let est='';try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();est=` · belegt ${mb(e.usage||0)} von ${mb(e.quota||0)}`}}catch(e){}
  const head=`<h3 style="margin:14px 0 4px">Offline</h3>`;
  if(OFF.run){offMsg(`${head}<progress id="offBar" value="${OFF.run.done}" max="${n}" style="width:100%"></progress><p class="note" id="offTxt">Lade …</p><div class="row"><button class="btn" id="offStop">Abbrechen</button></div>`);$('offStop').addEventListener('click',()=>{OFF.run.stop=true});offProg(n);return}
  offMsg(`${head}<p class="note">${m?`Blatt gespeichert am ${m.date}: ${m.n} Kacheln, ${mb(m.bytes)}`:`Lädt ${n} Kacheln (Landeskarte bis Zoomstufe ${s.scale===25?15:14}, Wanderwege, Hangneigung) für die Nutzung ohne Netz. Blattsuche und Routen über Wanderwege brauchen weiterhin Netz.`}${est}</p>${extra}<div class="row"><button class="btn${m?'':' pri'}" id="offGo">${m?'Aktualisieren':'Blatt offline speichern'}</button>${m?'<button class="btn" id="offDel">Offline-Daten löschen</button>':''}</div>`);
  $('offGo').addEventListener('click',offGo);if(m)$('offDel').addEventListener('click',offDel);
}
