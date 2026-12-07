/* ---------- Modul 6: Anpeilen ---------- */
const P6={map:null,key:null,layers:[],P:null,T:null,az:null,dist:0,H:0,B:0,mk:[],line:null,shown:false,seed:Math.random()*1000};
function p6D(){const V=d4Vals();const gm=V?V.gm:0,set=Math.round(gm*2)/2;return{gm,set,D:(document.querySelector('input[name=p6d]:checked')||{}).value==='zero'?0:set}}
function p6Setup(){
  const s=SH.sel;$('mapEmpty6').hidden=!!s;$('mbadge6').hidden=!s;$('mbar6').hidden=!s;if(!s||!LF){p6Draw();return}
  const key=s.scale+'-'+s.nr;
  if(!P6.map){P6.map=LF.map('map6',{zoomControl:false,attributionControl:false,scrollWheelZoom:true,wheelPxPerZoomLevel:90,boxZoom:false,doubleClickZoom:false});P6.map.on('click',e=>p6SetP(lv95(e.latlng.lat,e.latlng.lng)))}
  if(P6.key!==key){P6.key=key;P6.layers.forEach(l=>l.remove());P6.layers=[];p6Reset();
    P6.layers.push(...sheetBase(P6.map,s));    $('mbadge6').textContent=`LK${s.scale} ${s.nr} ${s.name}`}
  setTimeout(()=>{P6.map.invalidateSize();p6Draw()},50);
}
function p6Reset(){P6.P=P6.T=P6.az=null;P6.shown=false;P6.mk.forEach(m=>m.remove());P6.mk=[];if(P6.line){P6.line.remove();P6.line=null}$('p6Fb').innerHTML='';$('p6In').value='';p6Draw()}
function p6SetP(p){
  const b=SH.sel&&SH.sel.bbox;if(b&&(p[0]<b[0]||p[0]>b[2]||p[1]<b[1]||p[1]>b[3])){$('s61n').textContent='Der Standort liegt ausserhalb deines Kartenblatts.';return}
  p6Reset();P6.P=p;let T,k=0;do{const r=600+Math.random()*2400,t=Math.random()*2*Math.PI;T=[p[0]+r*Math.sin(t),p[1]+r*Math.cos(t)];k++}while(b&&(T[0]<b[0]||T[0]>b[2]||T[1]<b[1]||T[1]>b[3])&&k<60);
  P6.T=T;P6.az=gridAz(p,T);P6.dist=Math.hypot(T[0]-p[0],T[1]-p[1]);P6.seed=Math.random()*1000;
  P6.H=Math.round(((P6.az+70+Math.random()*200)%360)*2)/2;P6.B=0;
  P6.mk.push(LF.marker(wgs(...p),{icon:LF.divIcon({className:'ptlab ab',html:'S',iconSize:[22,22]}),interactive:false}).addTo(P6.map));p6Draw();
}
const hill2=(w,seed)=>{const a=w*Math.PI/180;return 12*Math.sin(5*a+seed)+7*Math.sin(11*a+seed*1.3)+3*Math.sin(19*a+seed*2.1)};
const hill=(w,seed)=>{const a=w*Math.PI/180;return 34*Math.sin(3*a+seed)+18*Math.sin(7*a+seed*1.7)+9*Math.sin(13*a+seed*2.3)+4*Math.sin(29*a+seed*.7)};
function p6Pano(gm){
  const sv=$('pano');if(!P6.P){sv.innerHTML=`<rect width="600" height="230" fill="var(--line)" opacity=".35"/><text x="300" y="120" text-anchor="middle" font-size="16" fill="var(--mut)" font-family="Barlow">Zuerst Standort auf der Karte antippen</text>`;return}
  /* Welt-Azimut (magnetisch) eines Bildpunkts: H − 30° … H + 30° */
  const X=w=>300+norm(w-P6.H)*10,base=150;let d='M0 230';
  for(let x=0;x<=600;x+=3){const w=P6.H+(x-300)/10;d+=` L${x} ${(base-40-hill(w,P6.seed)).toFixed(1)}`}d+=' L600 230Z';
  let d2='M0 230';for(let x=0;x<=600;x+=3){const w=P6.H+(x-300)/10;d2+=` L${x} ${(base+10-hill2(w,P6.seed+3)).toFixed(1)}`}d2+=' L600 230Z';
  const tm=(P6.az-gm+360)%360,obj=[];
  const put=(w,svg)=>{const r=norm(w-P6.H);if(Math.abs(r)<=32)obj.push(`<g transform="translate(${X(w).toFixed(1)} ${(base+12-hill2(w,P6.seed+3)).toFixed(1)})">${svg}</g>`)};
  put(tm,'<rect x="-5" y="-34" width="10" height="34" fill="#5a4f45"/><path d="M-7 -34 L0 -56 L7 -34Z" fill="#7a2e22"/><line x1="0" y1="-56" x2="0" y2="-64" stroke="#333" stroke-width="1.2"/><line x1="-3" y1="-61" x2="3" y2="-61" stroke="#333" stroke-width="1.2"/><rect x="-14" y="-14" width="10" height="14" fill="#8b7d6b"/><rect x="4" y="-12" width="12" height="12" fill="#8b7d6b"/>');
  put(tm+17.5,'<line x1="0" y1="0" x2="0" y2="-50" stroke="#555" stroke-width="2"/><path d="M-8 0 L0 -50 L8 0" fill="none" stroke="#555"/>');
  put(tm-24,'<rect x="-1.5" y="-10" width="3" height="10" fill="#5b4632"/><circle cx="0" cy="-20" r="11" fill="#3f6b3a"/>');
  put(tm+41,'<rect x="-1.5" y="-10" width="3" height="10" fill="#5b4632"/><circle cx="0" cy="-17" r="9" fill="#4a7a43"/>');
  sv.innerHTML=`<defs><linearGradient id="sky6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0ec"/><stop offset="1" stop-color="#eef3f6"/></linearGradient></defs>
   <rect width="600" height="230" fill="url(#sky6)"/><path d="${d}" fill="#9fb0b8"/><path d="${d2}" fill="#b7c7a4"/>${obj.join('')}
   <line x1="300" y1="0" x2="300" y2="230" stroke="#111" stroke-width="1" stroke-dasharray="3 4" opacity=".6"/><path d="M282 0 L300 26 L318 0Z" fill="rgba(20,20,20,.75)"/>
`;
}
function p6Mirror(D){
  let t='';for(let d=0;d<360;d+=10){const q=d*Math.PI/180,r2=d%30?60:56;t+=`<line x1="${(64*Math.sin(q)).toFixed(1)}" y1="${(-64*Math.cos(q)).toFixed(1)}" x2="${(r2*Math.sin(q)).toFixed(1)}" y2="${(-r2*Math.cos(q)).toFixed(1)}" stroke="#1b1b1b"/>`}
  const L4=['N','E','S','W'].map((c,i)=>`<text x="0" y="-44" font-size="11" font-weight="700" text-anchor="middle" fill="#1b1b1b" font-family="Barlow" transform="rotate(${i*90})">${c}</text>`).join('');
  $('mir6').innerHTML=`<circle r="78" fill="url(#mirG6)" stroke="#8d9aa0"/><defs><linearGradient id="mirG6" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c5cfd4"/><stop offset=".5" stop-color="#eef2f4"/><stop offset="1" stop-color="#aab6bc"/></linearGradient></defs>
   <g transform="scale(1,-1)"><g transform="rotate(${-P6.B})"><circle r="66" fill="#ebe5d4" stroke="#9c9585"/>${t}<circle r="40" fill="#f6f6f2"/>${L4}<path transform="rotate(${D})" d="M-7 22 V-22 L0 -32 L7 -22 V22Z" fill="none" stroke="#d42a20" stroke-width="2.5"/></g>
   <g transform="rotate(${-P6.H})"><path d="M-4 0 L0 -38 L4 0Z" fill="#d42a20"/><path d="M-4 0 L0 38 L4 0Z" fill="#2b2b2b"/></g><circle r="4" fill="#333"/><rect x="-1.5" y="-76" width="3" height="10" fill="#111"/></g>
   <line x1="0" y1="-78" x2="0" y2="78" stroke="#111" stroke-width=".8" opacity=".7"/>`;
}
function p6Draw(){
  const{gm,set,D}=p6D();$('p6Dv').textContent=`(≈ ${Math.abs(set).toFixed(1)}° ${set>=0?'E':'W'})`;
  if($('p6Live').checked&&SENS.got)P6.H=Math.round(heading()*2)/2%360;
  $('p6H').value=P6.H;$('p6Ho').textContent=P6.H.toFixed(1)+'°';$('p6B').value=P6.B;$('p6Bo').textContent=P6.B+'°';
  $('s61').classList.toggle('done',!!P6.P);$('s61n').textContent=P6.P?'Ziel versteckt. Dreh dich, bis du den Kirchturm siehst.':'';
  p6Pano(gm);p6Mirror(D);
  const st=$('p6St');if(!P6.P){st.className='stat';st.innerHTML='<span>Tippe auf der Karte deinen Standort an.</span>';['s62','s63','s64'].forEach(i=>$(i).classList.remove('done'));$('s64n').textContent='';return}
  const tm=(P6.az-gm+360)%360,aim=norm(tm-P6.H),diff=norm(D-P6.B+P6.H),okA=Math.abs(aim)<=1,okR=Math.abs(diff)<=1;
  $('s62').classList.toggle('done',okA);$('s63').classList.toggle('done',okA&&okR);$('s64').classList.toggle('done',okA&&okR);
  st.className='stat'+(okA&&okR?' good':'');
  st.innerHTML=okA&&okR?`<span class="big">${P6.B}°</span><span>Peilung steht: Kirchturm in der Kimme und Rot in Rot.</span>`
   :!okA?`<span>${Math.abs(aim)>32?'Der Kirchturm ist nicht im Blickfeld. Dreh dich weiter.':`Kirchturm ${Math.abs(aim).toFixed(1)}° ${aim>0?'rechts':'links'} der Kimme.`}</span>`
   :`<span>Ziel in der Kimme. Nadel noch ${Math.abs(Math.round(diff))}° neben dem Nordpfeil: Ring drehen.</span>`;
  $('s64n').textContent=okA&&okR?`Am Index: ${P6.B}°${D===0?' (magnetisch, noch ohne Korrektur)':' (bereits Kartenrichtung)'}.`:'';
}
function p6Line(){
  if(!P6.P){$('p6Fb').innerHTML='<p class="warn">Zuerst Standort setzen und peilen.</p>';return}
  const v=+$('p6In').value;if($('p6In').value===''||!(v>=0&&v<=360)){$('p6Fb').innerHTML='<p class="warn">Richtung in Grad eingeben.</p>';return}
  if(P6.line)P6.line.remove();const L0=5000,E=[P6.P[0]+L0*Math.sin(v*Math.PI/180),P6.P[1]+L0*Math.cos(v*Math.PI/180)];
  P6.line=LF.layerGroup([LF.polyline([wgs(...P6.P),wgs(...E)],{color:'#0b3d0b',weight:7,opacity:.85,interactive:false}),LF.polyline([wgs(...P6.P),wgs(...E)],{color:'#39ff14',weight:4,interactive:false})]).addTo(P6.map);
  P6.map.fitBounds(LF.latLngBounds([wgs(...P6.P),wgs(P6.P[0]+P6.dist*1.1*Math.sin(v*Math.PI/180),P6.P[1]+P6.dist*1.1*Math.cos(v*Math.PI/180))]).pad(.3));
  $('p6Fb').innerHTML='<p class="note">Suche entlang der grünen Linie den Kirchturm auf der Karte. Dann «Ziel aufdecken».</p>';if(P6.shown)p6Show();
}
function p6Show(){
  if(!P6.T)return;P6.shown=true;const{gm,D}=p6D();
  P6.mk.push(LF.marker(wgs(...P6.T),{icon:LF.divIcon({className:'ptlab ab',html:'Z',iconSize:[22,22]}),interactive:false}).addTo(P6.map));
  const v=+$('p6In').value,has=$('p6In').value!=='';
  if(!has){$('p6Fb').innerHTML=`<p>Richtung zum Ziel auf der Karte: <b>${P6.az.toFixed(1)}°</b>, Distanz ${mfmt(P6.dist)}.</p>`;return}
  const e=norm(v-P6.az),miss=P6.dist*Math.sin(e*Math.PI/180),good=Math.abs(e)<=2;
  const hint=!good&&D===0&&Math.abs(norm(v-(P6.az-gm)))<=2?` Du hast den Peilwert ohne Korrektur übernommen: ${gm>=0?'+':'−'}${Math.abs(gm).toFixed(1)}° addieren.`:'';
  $('p6Fb').innerHTML=`<div class="stat ${good?'good':''}" style="margin-top:10px"><span class="big">${Math.round(Math.abs(miss))} m</span><span>${good?'Die Linie führt praktisch durch den Kirchturm.':`Die Linie verfehlt den Kirchturm um ${Math.round(Math.abs(miss))} m (${e>0?'rechts':'links'} vorbei).`} Richtig wären ${P6.az.toFixed(1)}°, du hast ${v}° gezeichnet (${e>=0?'+':'−'}${Math.abs(e).toFixed(1)}°).${hint}</span></div>`;
}
$('p6H').addEventListener('input',e=>{$('p6Live').checked=false;P6.H=+e.target.value;p6Draw()});
document.querySelectorAll('[data-p6h]').forEach(b=>b.addEventListener('click',()=>{$('p6Live').checked=false;P6.H=((P6.H+ +b.dataset.p6h)%360+360)%360;p6Draw()}));
$('p6B').addEventListener('input',e=>{P6.B=+e.target.value;p6Draw()});
document.querySelectorAll('[data-p6b]').forEach(b=>b.addEventListener('click',()=>{P6.B=((P6.B+ +b.dataset.p6b)%360+360)%360;p6Draw()}));
document.querySelectorAll('input[name=p6d]').forEach(r=>r.addEventListener('change',p6Draw));
$('p6Live').addEventListener('change',()=>{if($('p6Live').checked&&!SENS.got){$('p6Live').checked=false;$('p6St').innerHTML='<span>Zuerst in Modul 1 › Live mit iPhone die Sensoren aktivieren.</span>'}else p6Draw()});
$('p6Draw').addEventListener('click',p6Line);$('p6Show').addEventListener('click',p6Show);$('p6In').addEventListener('keydown',e=>{if(e.key==='Enter')p6Line()});
zoomButtons('p6Zin','p6Zout',()=>P6.map);
homeButton('p6Home',()=>P6.map);
$('p6Gps').addEventListener('click',()=>{if(!navigator.geolocation)return;navigator.geolocation.getCurrentPosition(p=>{const q=lv95(p.coords.latitude,p.coords.longitude);p6SetP(q);if(P6.map)P6.map.setView(wgs(...q),15)},e=>{$('s61n').textContent=geoErr(e)},{enableHighAccuracy:true,timeout:20000})});
