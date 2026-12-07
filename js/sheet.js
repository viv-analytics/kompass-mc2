/* Kartenblatt: Auswahl (Nummer, Name, Standort) und gemeinsamer Kartenaufbau */
const SH={scale:null,sel:null};
try{const v=JSON.parse(localStorage.getItem('mc2-sheet')||'null');if(v&&v.bbox&&v.bbox.length===4&&(v.scale===25||v.scale===50)){SH.sel=v;SH.scale=v.scale}}catch(e){}
function group(res){const g={};(res||[]).forEach(r=>{const a=r.attributes||{},k=a.tileid;if(!k||!r.bbox)return;const y=+a.year||+a.releasekey||0;if(!g[k])g[k]={nr:String(k),name:String(a.lk_name||a.label||''),bbox:r.bbox.map(Number),year:y};else g[k].year=Math.max(g[k].year,y)});return Object.values(g).sort((x,y)=>x.nr.localeCompare(y.nr))}
function needScale(){if(!SH.scale){$('shRes').innerHTML='<p class="warn">Wähle zuerst den Massstab deiner Karte.</p>';return true}return false}
async function shSearch(q){
  q=q.trim();if(needScale())return;if(!q){$('shRes').innerHTML='<p class="warn">Gib eine Blattnummer oder einen Namen ein.</p>';return}
  $('shRes').innerHTML='<p class="note">Suche bei swisstopo …</p>';
  const num=/^\d+$/.test(q);
  try{const r=await fetch(`${API}/find?layer=ch.swisstopo.pixelkarte-pk${SH.scale}.metadata&searchText=${encodeURIComponent(q)}&searchField=${num?'tileid':'lk_name'}&returnGeometry=true&sr=2056&contains=${num?'false':'true'}`).then(r=>r.json());
    const g=group(r.results);
    if(!g.length){$('shRes').innerHTML=`<p class="warn">Kein Blatt 1:${SH.scale===25?'25 000':'50 000'} gefunden für «${esc(q)}».</p>`;return}
    if(g.length===1){shPick(g[0]);return}
    $('shRes').innerHTML=`<div class="shlist">${g.slice(0,24).map((x,i)=>`<button data-i="${i}"><b>${esc(x.nr)}</b>${esc(x.name)}</button>`).join('')}</div>`;
    $('shRes').querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>shPick(g[+b.dataset.i])));
  }catch(e){$('shRes').innerHTML='<p class="warn">swisstopo ist gerade nicht erreichbar. Internetverbindung prüfen.</p>'}
}
function shGeo(){
  if(needScale())return;
  if(!navigator.geolocation){$('shRes').innerHTML='<p class="warn">Standort wird nicht unterstützt.</p>';return}
  $('shRes').innerHTML='<p class="note">Suche GPS …</p>';
  navigator.geolocation.getCurrentPosition(async pos=>{
    const[E,N]=lv95(pos.coords.latitude,pos.coords.longitude);
    try{const r=await fetch(`${API}/identify?geometry=${Math.round(E)},${Math.round(N)}&geometryType=esriGeometryPoint&layers=all:ch.swisstopo.pixelkarte-pk${SH.scale}.metadata&tolerance=0&sr=2056&returnGeometry=true&mapExtent=${Math.round(E-1000)},${Math.round(N-1000)},${Math.round(E+1000)},${Math.round(N+1000)}&imageDisplay=500,500,96`).then(r=>r.json());
      const g=group(r.results);if(!g.length){$('shRes').innerHTML='<p class="warn">An deinem Standort gibt es kein Landeskartenblatt (ausserhalb der Schweiz?).</p>';return}shPick(g[0]);
    }catch(e){$('shRes').innerHTML='<p class="warn">swisstopo ist gerade nicht erreichbar.</p>'}
  },err=>{$('shRes').innerHTML=`<p class="warn">${geoErr(err)}</p>`},{enableHighAccuracy:true,timeout:20000});
}
function shPick(x){SH.sel={scale:SH.scale,nr:x.nr,name:x.name,bbox:x.bbox,year:x.year};try{localStorage.setItem('mc2-sheet',JSON.stringify(SH.sel))}catch(e){}$('shRes').innerHTML='';sheetChanged();sheetOpen(false)}
function shRender(){
  document.querySelectorAll('input[name=sc]').forEach(r=>r.checked=+r.value===SH.scale);
  const s=SH.sel;$('exCard').hidden=!s;$('mbar2').hidden=!s;$('mapEmpty').hidden=!!s;$('mbadge').hidden=!s;
  $('shSel').innerHTML=s?`<div class="shsel"><b>LK${s.scale} Blatt ${esc(s.nr)} ${esc(s.name)}</b><br><span class="note">E ${kmx(s.bbox[0])}–${kmx(s.bbox[2])} km · N ${kmx(s.bbox[1])}–${kmx(s.bbox[3])} km${s.year?` · neueste Ausgabe bei swisstopo: ${s.year}`:''}</span><div class="row"><button class="btn" id="shClr">Anderes Blatt</button></div></div>`:'';
  if(s)$('shClr').addEventListener('click',()=>{SH.sel=null;try{localStorage.removeItem('mc2-sheet')}catch(e){}sheetChanged();$('shQ').focus()});
}
const sden=()=>SH.sel?SH.sel.scale*1000:25000;
const mfmt=m=>m>=1000?(m/1000).toFixed(2).replace(/\.?0+$/,'')+' km':Math.round(m)+' m';
const cmfmt=m=>(m/(sden()/100)).toFixed(1)+' cm';
document.querySelectorAll('input[name=sc]').forEach(r=>r.addEventListener('change',()=>{SH.scale=+r.value;$('shRes').innerHTML='';if(SH.sel&&SH.sel.scale!==SH.scale){SH.sel=null;try{localStorage.removeItem('mc2-sheet')}catch(e){}shRender()}}));
$('shForm').addEventListener('submit',e=>{e.preventDefault();shSearch($('shQ').value)});
$('shGeo').addEventListener('click',shGeo);
/* Globale Blattwahl im Kopf: Knopf, Panel, Overlays */
function sheetUI(){const s=SH.sel,b=$('sheetBtn');b.innerHTML=s?`Kartenblatt: <b>LK${s.scale} ${esc(s.nr)} ${esc(s.name)}</b>`:'Kartenblatt wählen';b.classList.toggle('pri',!s)}
function sheetOpen(o){const p=$('sheetPanel');p.hidden=!o;$('sheetBtn').setAttribute('aria-expanded',String(o));if(o){shRender();if(typeof offUI==='function')offUI();setTimeout(()=>(SH.scale?$('shQ'):p.querySelector('input[name=sc]')).focus(),0)}}
function sheetChanged(){shRender();sheetUI();if(typeof route==='function')route();if(typeof offUI==='function')offUI()}
$('sheetBtn').addEventListener('click',()=>sheetOpen($('sheetPanel').hidden));
$('sheetClose').addEventListener('click',()=>{sheetOpen(false);$('sheetBtn').focus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('sheetPanel').hidden){sheetOpen(false);$('sheetBtn').focus()}});
document.addEventListener('click',e=>{if(e.target.closest('[data-open-sheet]')){sheetOpen(true);$('sheetPanel').scrollIntoView({block:'nearest'})}});
sheetUI();

/* Gemeinsamer Kartenaufbau für die Module 3, 5, 6, 7 und 9 */
const sheetCenter=s=>wgs((s.bbox[0]+s.bbox[2])/2,(s.bbox[1]+s.bbox[3])/2);
const sheetZoom=(s,dz=0)=>(s.scale===25?14:13)+dz;
const tileUrl=(layer,ext)=>`https://wmts.geo.admin.ch/1.0.0/${layer}/default/current/3857/{z}/{x}/{y}.${ext}`;
const baseLayer=s=>LF.tileLayer(tileUrl(`ch.swisstopo.pixelkarte-farbe-pk${s.scale}.noscale`,'jpeg'),{maxZoom:18,minZoom:11});
function gridLayer(s,o={}){
  const[x0,y0,x1,y1]=s.bbox,g=[],st={color:'#1f5fbf',weight:o.weight||1.2,opacity:o.opacity||.8,interactive:false};
  for(let E=Math.ceil(x0/1000)*1000;E<=x1;E+=1000){const a=[];for(let N=y0;N<=y1;N+=500)a.push(wgs(E,Math.min(N,y1)));g.push(LF.polyline(a,st))}
  for(let N=Math.ceil(y0/1000)*1000;N<=y1;N+=1000){const a=[];for(let E=x0;E<=x1;E+=500)a.push(wgs(Math.min(E,x1),N));g.push(LF.polyline(a,st))}
  if(o.frame){const fr=[];[[x0,y0,x1,y0],[x1,y0,x1,y1],[x1,y1,x0,y1],[x0,y1,x0,y0]].forEach(([a,b,c,d])=>{for(let t=0;t<=20;t++)fr.push(wgs(a+(c-a)*t/20,b+(d-b)*t/20))});g.push(LF.polyline(fr,{color:'#111',weight:2.5,interactive:false}))}
  return LF.layerGroup(g);
}
/* Setzt Ausschnitt und fügt Landeskarte + Gitter hinzu; gibt die Ebenen zurück */
function sheetBase(map,s,o={}){map.setMaxBounds(null);map.setView(sheetCenter(s),sheetZoom(s,o.dz||0),{animate:false});return[baseLayer(s).addTo(map),gridLayer(s,o).addTo(map)]}
function homeButton(id,getMap,dz=0){$(id).addEventListener('click',()=>{const m=getMap(),s=SH.sel;if(m&&s)m.setView(sheetCenter(s),sheetZoom(s,dz))})}
function zoomButtons(inId,outId,getMap){$(inId).addEventListener('click',()=>{const m=getMap();m&&m.setZoom(Math.min(18,m.getZoom()+1))});$(outId).addEventListener('click',()=>{const m=getMap();m&&m.setZoom(Math.max(11,m.getZoom()-1))})}
