/* ---------- Modul 3: Distanz messen ---------- */
const D3={legs:{},ww:null,map:null,key:null,layers:[],pts:[],route:null,marks:[],task:null,ab:[],mode:'mess',stat:{n:0,sum:0},ps:{a:null}};
try{const v=JSON.parse(localStorage.getItem('mc2-d3')||'{}');if(v.stat&&typeof v.stat.n==='number')D3.stat=v.stat;if(v.ps){if(v.ps.d)$('psD').value=v.ps.d;if(v.ps.n)$('psN').value=v.ps.n}}catch(e){}
const d3Save=()=>{try{localStorage.setItem('mc2-d3',JSON.stringify({stat:D3.stat,ps:{d:$('psD').value,n:$('psN').value}}))}catch(e){}};
function d3Setup(){
  const s=SH.sel;$('mapEmpty3').hidden=!!s;$('mbadge3').hidden=!s;$('mbar3').hidden=!s;
  document.querySelectorAll('#scTab td:nth-child(2),#scTab td:nth-child(3)').forEach((td,i)=>td.style.fontWeight=s&&((i%2===0&&s.scale===25)||(i%2===1&&s.scale===50))?'600':'');
  if(!s||!LF)return;
  const key=s.scale+'-'+s.nr;
  if(!D3.map){D3.map=LF.map('map3',{zoomControl:false,attributionControl:true,scrollWheelZoom:true,wheelPxPerZoomLevel:90,boxZoom:false,doubleClickZoom:false});D3.map.attributionControl.setPrefix(false);D3.map.attributionControl.addAttribution('© <a href="https://www.swisstopo.admin.ch" target="_blank" rel="noopener">swisstopo</a> · Routen: BRouter, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a> (ODbL)');D3.map.on('click',d3Click);D3.map.on('zoomend moveend resize',d3Bar)}
  if(D3.key===key){setTimeout(()=>{D3.map.invalidateSize();d3Bar()},50);return}
  D3.key=key;D3.layers.forEach(l=>l.remove());D3.layers=[];d3Clear();d3ClearTask();
  D3.layers.push(...sheetBase(D3.map,s,{weight:1,opacity:.7,frame:true}));
  D3.ww=LF.tileLayer('https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swisstlm3d-wanderwege/default/current/3857/{z}/{x}/{y}.png',{maxZoom:18,minZoom:11,opacity:.95});D3.layers.push(D3.ww);if($('tWw').checked)D3.ww.addTo(D3.map);
  $('mbadge3').textContent=`LK${s.scale} ${s.nr} ${s.name}`;
  setTimeout(()=>{D3.map.invalidateSize();d3Bar()},50);
}
function d3Bar(){
  if(!D3.map||!SH.sel)return;const c=D3.map.getCenter(),[E,N]=lv95(c.lat,c.lng);
  const p1=D3.map.latLngToContainerPoint(wgs(E,N)),p2=D3.map.latLngToContainerPoint(wgs(E+1000,N));
  const pxkm=Math.hypot(p2.x-p1.x,p2.y-p1.y),cm=sden()/100,cmPx=pxkm*cm/1000,W=$('mapbox3').clientWidth*.55;
  let k=1;while(cmPx*k<48&&k<64)k*=2;let n=4;while(n>2&&cmPx*k*n>W)n--;while(n>1&&cmPx*k*n>W)n--;
  const step=cmPx*k,len=step*n,lab=v=>v>=1000?(v/1000).toLocaleString('de-CH')+' km':v+' m';
  let t='';for(let i=0;i<=n;i++)t+=`<line x1="${(i*step).toFixed(1)}" x2="${(i*step).toFixed(1)}" y1="10" y2="${i%n?18:22}" stroke="#111" stroke-width="1.5"/><text x="${(i*step).toFixed(1)}" y="34" font-size="11" text-anchor="${i?i===n?'end':'middle':'start'}" font-family="Barlow" fill="#111">${i?lab(i*k*cm):'0'}</text>`;
  const cap=`1 Feld = ${k} cm auf deiner Karte = ${lab(k*cm)} im Gelände`,bw=Math.max(len+16,cap.length*5.6+16);
  $('sbar').setAttribute('width',Math.ceil(bw));$('sbar').setAttribute('height','58');
  $('sbar').innerHTML=`<rect x="-8" y="-4" width="${bw.toFixed(1)}" height="58" rx="6" fill="rgba(255,255,255,.9)"/>${Array.from({length:n},(_,i)=>`<rect x="${(i*step).toFixed(1)}" y="10" width="${step.toFixed(1)}" height="5" fill="${i%2?'#fff':'#111'}" stroke="#111"/>`).join('')}${t}<text x="0" y="48" font-size="10.5" font-family="Barlow" fill="#444">${cap}</text>`;
}
function d3Click(e){
  if(D3.mode!=='mess')return;const[E,N]=lv95(e.latlng.lat,e.latlng.lng);
  if(SH.sel){const b=SH.sel.bbox;if(E<b[0]||E>b[2]||N<b[1]||N>b[3]){$('d3Out').innerHTML='<p class="warn">Der Punkt liegt ausserhalb deines Kartenblatts.</p>';return}}
  D3.pts.push([E,N]);$('d3Out').innerHTML='';d3Draw();d3Legs();
}
const rtMode=()=>(document.querySelector('input[name=rt]:checked')||{}).value||'trail';
D3.cache=new Map();
function legKey(a,b){return a.map(Math.round).join(',')+'|'+b.map(Math.round).join(',')}
async function legFetch(a,b){
  const k=legKey(a,b);if(D3.cache.has(k))return D3.cache.get(k);
  const A=wgs(a[0],a[1]),B=wgs(b[0],b[1]);
  const pr=fetch(`https://brouter.de/brouter?lonlats=${A[1].toFixed(6)},${A[0].toFixed(6)}|${B[1].toFixed(6)},${B[0].toFixed(6)}&profile=hiking-mountain&alternativeidx=0&format=geojson`)
    .then(r=>{if(!r.ok)throw new Error(r.status);return r.json()})
    .then(j=>{const c=j.features[0].geometry.coordinates.map(x=>lv95(x[1],x[0]));if(c.length<2)throw new Error('leer');c[0]=a.slice();c.push(b.slice());return c});
  D3.cache.set(k,pr);pr.catch(()=>D3.cache.delete(k));return pr;
}
async function d3Legs(){
  if(rtMode()!=='trail'){d3Draw();return}
  const pts=D3.pts.slice();
  for(let i=1;i<pts.length;i++){
    const k=legKey(pts[i-1],pts[i]);if(D3.legs[k]&&D3.legs[k].st!=='fail')continue;
    D3.legs[k]={st:'pend'};d3Draw();
    try{D3.legs[k]={st:'ok',c:await legFetch(pts[i-1],pts[i])}}catch(e){D3.legs[k]={st:'fail'}}
    d3Draw();
  }
}
function legCoords(i){const a=D3.pts[i-1],b=D3.pts[i];if(rtMode()!=='trail')return{c:[a,b],st:'air'};const L=D3.legs[legKey(a,b)];return L&&L.st==='ok'?{c:L.c,st:'ok'}:{c:[a,b],st:L?L.st:'pend'}}
function d3Draw(){
  if(D3.route)D3.route.remove();D3.marks.forEach(m=>m.remove());D3.marks=[];
  const gl=[],seg=[];let tot=0,pend=0,fail=0;
  for(let i=1;i<D3.pts.length;i++){const L=legCoords(i),d=plen(L.c),air=plen([D3.pts[i-1],D3.pts[i]]);tot+=d;if(L.st==='pend')pend++;if(L.st==='fail')fail++;
    {const ll=L.c.map(p=>wgs(p[0],p[1])),okk=L.st==='ok'||L.st==='air';gl.push(LF.polyline(ll,{color:'#0b3d0b',weight:7,opacity:okk?.85:.5,interactive:false}),LF.polyline(ll,{color:'#39ff14',weight:4,opacity:okk?1:.8,dashArray:okk?null:'6 6',interactive:false}))}seg.push([i,d,tot,air,L.st])}
  D3.route=LF.layerGroup(gl).addTo(D3.map);
  D3.pts.forEach((p,i)=>D3.marks.push(LF.marker(wgs(p[0],p[1]),{icon:LF.divIcon({className:'ptlab',html:String(i+1),iconSize:[22,22]}),interactive:false}).addTo(D3.map)));
  const tr=rtMode()==='trail';
  $('d3Seg').innerHTML=seg.length?`<table><thead><tr><th>Abschnitt</th><th>${tr?'Weg':'Gelände'}</th>${tr?'<th>Luftlinie</th>':''}<th>Karte</th><th>Total</th></tr></thead><tbody>${seg.map(([i,d,t,air,st])=>`<tr><td>${i} → ${i+1}${st==='pend'?' …':st==='fail'?' ⚠':''}</td><td>${mfmt(d)}</td>${tr?`<td>${mfmt(air)}</td>`:''}<td>${cmfmt(d)}</td><td>${mfmt(t)}</td></tr>`).join('')}</tbody></table>
    <div class="stat" style="margin-top:10px"><span class="big">${mfmt(tot)}</span><span>${tr?'Weglänge, ':''}auf deiner Karte ${cmfmt(tot)} · ohne Höhenmeter ${hm(tot/1000*15)}</span></div>
    ${pend?'<p class="note">Route wird entlang der Wege berechnet …</p>':''}${fail?'<p class="warn">⚠ Für markierte Abschnitte fand der Routendienst keinen Weg oder ist nicht erreichbar. Sie zählen als Luftlinie.</p>':''}
    ${tr&&!pend?'<p class="note">Wege aus OpenStreetMap (BRouter, Profil Bergwandern). Sie können von den signalisierten Wanderwegen abweichen. Setze bei Bedarf Zwischenpunkte auf den gewünschten Weg.</p>':''}`
   :`<p class="note">${D3.pts.length?'Noch einen Punkt antippen.':'Noch keine Punkte.'}</p>`;
}
function d3Line(){const c=[];for(let i=1;i<D3.pts.length;i++){const L=legCoords(i).c;(i===1?L:L.slice(1)).forEach(p=>c.push(p))}return c}
function d3Clear(){D3.pts=[];$('d3Out').innerHTML='';if(D3.map)d3Draw();else $('d3Seg').innerHTML=''}
async function d3Prof(){
  if(D3.pts.length<2){$('d3Out').innerHTML='<p class="warn">Mindestens zwei Punkte setzen.</p>';return}
  if(rtMode()==='trail'&&[...Array(D3.pts.length-1)].some((_,k)=>legCoords(k+1).st==='pend')){$('d3Out').innerHTML='<p class="warn">Route wird noch berechnet. Gleich nochmals versuchen.</p>';return}
  let line=d3Line();const tot=plen(line);if(line.length>3000){const st=Math.ceil(line.length/3000);line=line.filter((_,i)=>i%st===0||i===line.length-1)}
  const nb=Math.max(50,Math.min(400,Math.round(tot/15)));
  $('d3Out').innerHTML='<p class="note">Lade Höhenprofil von swisstopo …</p>';
  try{
    const geom=JSON.stringify({type:'LineString',coordinates:line.map(p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10])});
    const r=await fetch(`https://api3.geo.admin.ch/rest/services/profile.json?sr=2056&nb_points=${nb}`,{method:'POST',headers:{'Content-Type':'application/json'},body:geom}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
    const P=(r||[]).map(x=>[+x.dist,+(x.alts&&(x.alts.COMB??x.alts.DTM2??x.alts.DTM25))]).filter(x=>isFinite(x[0])&&isFinite(x[1]));
    if(P.length<2)throw new Error('leer');
    let up=0,dn=0,hu=0,hd=0;const f=tot/Math.max(1,P[P.length-1][0]);
    for(let i=1;i<P.length;i++){const d=P[i][1]-P[i-1][1],h=(P[i][0]-P[i-1][0])*f;if(d>0){up+=d;hu+=h}else{dn-=d;hd+=h}}
    const km=tot/1000;
    const tBfu=15*(km+up/100+dn/200),tB=[15*km,15*up/100,15*dn/200];
    const din=(h,v)=>Math.max(h,v)+Math.min(h,v)/2,tUp=din(hu/1000/4*60,up/300*60),tDn=din(hd/1000/4*60,dn/500*60),tDin=tUp+tDn;
    const zs=P.map(x=>x[1]),zmin=Math.min(...zs),zmax=Math.max(...zs),W=600,H=170,l=44,b=24,t=10,rr=8;
    const X=d=>l+(W-l-rr)*d/P[P.length-1][0],Y=z=>t+(H-t-b)*(1-(z-zmin)/Math.max(1,zmax-zmin));
    const path=P.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ');
    $('d3Out').innerHTML=`<svg class="prof" viewBox="0 0 ${W} ${H}" role="img" aria-label="Höhenprofil der Route">
      <path d="${path} L${X(P[P.length-1][0]).toFixed(1)} ${H-b} L${l} ${H-b}Z" fill="light-dark(#e6e4de,#2a2c2e)" style="fill:var(--line)"/>
      <path d="${path}" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
      <line x1="${l}" x2="${W-rr}" y1="${H-b}" y2="${H-b}" stroke="var(--mut)" stroke-width=".8"/>
      <text x="${l-6}" y="${Y(zmax)+4}" text-anchor="end" font-size="11" fill="var(--mut)" font-family="Barlow">${Math.round(zmax)} m</text>
      <text x="${l-6}" y="${Y(zmin)+4}" text-anchor="end" font-size="11" fill="var(--mut)" font-family="Barlow">${Math.round(zmin)} m</text>
      <text x="${l}" y="${H-6}" font-size="11" fill="var(--mut)" font-family="Barlow">0</text>
      <text x="${W-rr}" y="${H-6}" text-anchor="end" font-size="11" fill="var(--mut)" font-family="Barlow">${km.toFixed(2)} km</text></svg>
      <table class="kv"><thead><tr><th>Grösse</th><th>Wert</th></tr></thead><tbody>
      <tr><td>Weglänge (horizontal)</td><td>${km.toFixed(2)} km</td></tr><tr><td>Aufstieg</td><td>${Math.round(up)} m</td></tr><tr><td>Abstieg</td><td>${Math.round(dn)} m</td></tr>
      <tr><td><b>Gehzeit Faustregel bfu / Wanderwege</b></td><td><b>${hm(tBfu)}</b></td></tr><tr><td>Gehzeit DIN 33466</td><td>${hm(tDin)}</td></tr></tbody></table>
      <p class="note" style="margin-top:8px">Aufteilung bfu: Distanz ${hm(tB[0])}, Aufstieg ${hm(tB[1])}, Abstieg ${hm(tB[2])}. Aufteilung DIN: Aufstiegsabschnitte ${hm(tUp)}, Abstiegsabschnitte ${hm(tDn)}.</p>
      <p class="note">Faustregel bfu/Schweizer Wanderwege: je 15 min pro km, pro 100 m Aufstieg und pro 200 m Abstieg, addiert. DIN 33466: 4 km/h, 300 m/h Aufstieg, 500 m/h Abstieg; je für Auf- und Abstiegsabschnitte die kürzere Zeit halbiert und zur längeren addiert. Beide ohne Pausen. Höhen aus dem swisstopo-Höhenmodell ${rtMode()==='trail'?'entlang der berechneten Route':'entlang der Luftlinie zwischen deinen Punkten, nicht entlang des Wegs'}.</p>`;
  }catch(e){$('d3Out').innerHTML='<p class="warn">Höhenprofil nicht verfügbar. Internetverbindung prüfen.</p>'}
}
function d3ClearTask(){D3.ab.forEach(m=>m.remove());D3.ab=[];D3.task=null;$('d3Fb').innerHTML=''}
function d3New(){
  if(!D3.map||!SH.sel)return;d3ClearTask();
  const bb=D3.map.getBounds(),sw=lv95(bb.getSouth(),bb.getWest()),ne=lv95(bb.getNorth(),bb.getEast()),b=SH.sel.bbox;
  const ex0=Math.max(b[0],sw[0]),ex1=Math.min(b[2],ne[0]),ny0=Math.max(b[1],sw[1]),ny1=Math.min(b[3],ne[1]);
  const w=ex1-ex0,h=ny1-ny0;if(w<400||h<400){$('d3Fb').innerHTML='<p class="warn">Zu wenig Karte sichtbar. Verschiebe oder verkleinere die Ansicht.</p>';return}
  let A,B,d,k=0;do{A=[ex0+w*(.15+.7*Math.random()),ny0+h*(.15+.7*Math.random())];B=[ex0+w*(.15+.7*Math.random()),ny0+h*(.15+.7*Math.random())];d=Math.hypot(B[0]-A[0],B[1]-A[1]);k++}while((d<300||d>3500)&&k<200);
  D3.task={A,B,d};
  D3.ab.push(LF.polyline([wgs(...A),wgs(...B)],{color:'#1b1b1b',weight:1.5,dashArray:'4 6',interactive:false}).addTo(D3.map));
  [['A',A],['B',B]].forEach(([t,p])=>D3.ab.push(LF.marker(wgs(...p),{icon:LF.divIcon({className:'ptlab ab',html:t,iconSize:[22,22]}),interactive:false}).addTo(D3.map)));
  $('d3In').value='';$('d3In').focus();
}
function d3Chk(){
  const T=D3.task;if(!T){$('d3Fb').innerHTML='<p class="warn">Zuerst «Neue Aufgabe».</p>';return}
  const v=+$('d3In').value;if(!(v>0)){$('d3Fb').innerHTML='<p class="warn">Gib deine Schätzung in Metern ein.</p>';return}
  const err=(v-T.d)/T.d*100,ab=Math.abs(err);D3.stat.n++;D3.stat.sum+=ab;d3Save();
  $('d3Fb').innerHTML=`<div class="stat ${ab<=10?'good':''}" style="margin-top:10px"><span class="big">${mfmt(T.d)}</span><span>Deine Schätzung: ${mfmt(v)} (${err>0?'+':''}${err.toFixed(0)} %). ${ab<=10?'Sehr gut.':ab<=25?'Brauchbar.':'Daneben: zähle die Gitterquadrate.'}</span></div><p class="note">Lösungsweg: Auf deiner Karte sind es ${cmfmt(T.d)}. ${cmfmt(T.d).replace(' cm','')} × ${sden()/100} m ≈ ${Math.round(T.d)} m.</p>`;
  d3Stat();
}
function d3Stat(){$('d3Stat').textContent=D3.stat.n?`Bisher ${D3.stat.n} ${D3.stat.n===1?'Schätzung':'Schätzungen'}, mittlere Abweichung ${(D3.stat.sum/D3.stat.n).toFixed(0)} %.`:''}
function d3Mode(m){D3.mode=m;$('d3Hint').textContent=m==='mess'?'Ausschnitt wählen: Karte ziehen (Handy: mit einem Finger), zoomen mit Mausrad, − / + oder zwei Fingern. Antippen setzt einen Routenpunkt.':'Ausschnitt wählen: Karte ziehen und zoomen. «Neue Aufgabe» setzt A und B in den sichtbaren Ausschnitt.';document.querySelector('#mbar3 .rgrp').hidden=m!=='mess';$('d3Mess').setAttribute('aria-pressed',m==='mess');$('d3Est').setAttribute('aria-pressed',m==='est');$('d3MessPane').hidden=m!=='mess';$('d3EstPane').hidden=m!=='est';
  if(m==='est'){if(D3.route)D3.route.remove();D3.marks.forEach(x=>x.remove());if(!D3.task)d3New()}else{D3.ab.forEach(x=>x.remove());D3.ab=[];D3.task=null;d3Draw()}}
/* Schrittmassstab */
function psCalc(){
  const d=+$('psD').value,n=+$('psN').value;d3Save();
  if(d>0&&n>0){const m=d/n;$('psOut').innerHTML=`<span class="big">${m.toFixed(2)} m</span><span>pro Doppelschritt · ${(100/m).toFixed(0)} Doppelschritte auf 100 m</span>`}else $('psOut').textContent='Strecke und Doppelschritte eingeben.';
  const c=+$('psCv').value;$('psCvOut').textContent=d>0&&n>0&&c>0?`= ${Math.round(c*d/n)} m`:'';
}
function psGps(which){
  if(!navigator.geolocation){$('psGps').textContent='Standort nicht unterstützt.';return}
  $('psGps').textContent='Suche GPS …';
  navigator.geolocation.getCurrentPosition(pos=>{const p=lv95(pos.coords.latitude,pos.coords.longitude),a=Math.round(pos.coords.accuracy);
    if(which==='A'){D3.ps.a={p,a};$('psB').disabled=false;$('psGps').textContent=`Start gesetzt (±${a} m). Geh los und zähle.`}
    else if(D3.ps.a){const d=Math.hypot(p[0]-D3.ps.a.p[0],p[1]-D3.ps.a.p[1]);$('psD').value=Math.round(d);$('psGps').textContent=`Luftlinie ${Math.round(d)} m, Unsicherheit etwa ±${a+D3.ps.a.a} m. Gerade Strecke gehen.`;psCalc()}
  },err=>{$('psGps').textContent=geoErr(err)},{enableHighAccuracy:true,timeout:20000,maximumAge:0});
}
$('d3Mess').addEventListener('click',()=>d3Mode('mess'));$('d3Est').addEventListener('click',()=>d3Mode('est'));
$('d3Undo').addEventListener('click',()=>{D3.pts.pop();$('d3Out').innerHTML='';d3Draw()});
document.querySelectorAll('input[name=rt]').forEach(r=>r.addEventListener('change',()=>{$('d3Out').innerHTML='';d3Draw();d3Legs()}));
$('tWw').addEventListener('change',e=>{if(D3.ww&&D3.map)e.target.checked?D3.ww.addTo(D3.map):D3.ww.remove()});
$('d3Clr').addEventListener('click',d3Clear);$('d3Prof').addEventListener('click',d3Prof);
homeButton('d3Home',()=>D3.map);
zoomButtons('d3Zin','d3Zout',()=>D3.map);
$('d3New').addEventListener('click',d3New);$('d3Chk').addEventListener('click',d3Chk);
$('d3In').addEventListener('keydown',e=>{if(e.key==='Enter')d3Chk()});
['psD','psN','psCv'].forEach(id=>$(id).addEventListener('input',psCalc));
$('psA').addEventListener('click',()=>psGps('A'));$('psB').addEventListener('click',()=>psGps('B'));
psCalc();d3Stat();
