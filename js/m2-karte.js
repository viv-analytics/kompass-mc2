/* ---------- Modul 2: Karte einnorden auf dem eigenen Kartenblatt ---------- */
const M={map:null,theta:0,tiles:null,grid:null,frame:null,mer:null,pan:false};
let m2Live=null;
function curConv(){if(!M.map)return 0;const c=M.map.getCenter();return convAt([c.lat,c.lng])}
function m2Setup(){
  shRender();const s=SH.sel;if(!s)return;M.key=s.scale+'-'+s.nr;
  if(!LF){$('mMsg').textContent='Die Kartenbibliothek konnte nicht geladen werden (offline?).';return}
  if(!M.map){M.map=LF.map('lmap',{zoomControl:false,dragging:false,scrollWheelZoom:'center',wheelPxPerZoomLevel:90,touchZoom:'center',doubleClickZoom:false,boxZoom:false,keyboard:false,attributionControl:false});M.map.on('moveend zoomend',()=>{m2Mer();m2Draw()});m2Drag()}
  [M.tiles,M.grid,M.frame].forEach(l=>l&&l.remove());
  {const[a0,b0,a1,b1]=s.bbox;M.map.setMaxBounds(null);M.map.setView(wgs((a0+a1)/2,(b0+b1)/2),s.scale===25?14:13,{animate:false})}
  M.tiles=LF.tileLayer(`https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe-pk${s.scale}.noscale/default/current/3857/{z}/{x}/{y}.jpeg`,{maxZoom:18,minZoom:11}).on('tileerror',()=>{$('mMsg').textContent='Kartenkacheln von swisstopo konnten nicht geladen werden.'}).addTo(M.map);
  const[x0,y0,x1,y1]=s.bbox,g=[],lab={className:'glab',iconAnchor:[0,16]};
  for(let E=Math.ceil(x0/1000)*1000;E<=x1;E+=1000){const a=[];for(let N=y0;N<=y1;N+=500)a.push(wgs(E,Math.min(N,y1)));g.push(LF.polyline(a,{color:'#1f5fbf',weight:1.2,opacity:.8,interactive:false}),LF.marker(wgs(E+60,y0+250),{icon:LF.divIcon({...lab,html:km(E)}),interactive:false}))}
  for(let N=Math.ceil(y0/1000)*1000;N<=y1;N+=1000){const a=[];for(let E=x0;E<=x1;E+=500)a.push(wgs(Math.min(E,x1),N));g.push(LF.polyline(a,{color:'#1f5fbf',weight:1.2,opacity:.8,interactive:false}),LF.marker(wgs(x0+150,N+60),{icon:LF.divIcon({...lab,html:km(N)}),interactive:false}))}
  M.grid=LF.layerGroup(g);if($('tGrid').checked)M.grid.addTo(M.map);
  const fr=[];[[x0,y0,x1,y0],[x1,y0,x1,y1],[x1,y1,x0,y1],[x0,y1,x0,y0]].forEach(([a,b,c,d])=>{for(let t=0;t<=20;t++)fr.push(wgs(a+(c-a)*t/20,b+(d-b)*t/20))});
  M.frame=LF.polyline(fr,{color:'#111',weight:2.5,interactive:false}).addTo(M.map);
  const sw=wgs(x0,y0),ne=wgs(x1,y1);M.map.setMaxBounds(LF.latLngBounds([Math.min(sw[0],wgs(x1,y0)[0]),Math.min(sw[1],wgs(x0,y1)[1])],[Math.max(ne[0],wgs(x0,y1)[0]),Math.max(ne[1],wgs(x1,y0)[1])]).pad(.15));
  setTimeout(()=>{M.map.invalidateSize();m2New()},60);
}
/* Verschieben trotz gedrehter Karte: Bildschirmbewegung in Kartenrichtung zurückdrehen */
function m2Drag(){
  const box=$('mapbox'),P=new Map();let last=null;
  box.addEventListener('pointerdown',e=>{if(e.target.closest('button,input'))return;P.set(e.pointerId,1);if(P.size===1){last=[e.clientX,e.clientY];box.setPointerCapture(e.pointerId);box.classList.add('drag')}else last=null});
  box.addEventListener('pointermove',e=>{if(!last||P.size!==1||!M.map)return;const dx=e.clientX-last[0],dy=e.clientY-last[1];last=[e.clientX,e.clientY];
    const t=M.theta*Math.PI/180,mx=dx*Math.cos(t)+dy*Math.sin(t),my=-dx*Math.sin(t)+dy*Math.cos(t);M.map.panBy([-mx,-my],{animate:false})});
  const end=e=>{P.delete(e.pointerId);if(!P.size){last=null;box.classList.remove('drag')}};
  box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
}
function m2Mer(){if(!M.map)return;const c=M.map.getCenter();if(M.mer)M.mer.remove();M.mer=LF.polyline([[c.lat-.08,c.lng],[c.lat+.08,c.lng]],{color:'#111',weight:1.6,dashArray:'6 5',interactive:false});if($('tMer').checked)M.mer.addTo(M.map);
  const cv=convAt([c.lat,c.lng]);$('northTab').innerHTML=`<tr><td data-l="Nordrichtung">Geografisch Nord</td><td data-l="Bezug">Meridian, Richtung Nordpol</td><td data-l="Abweichung">0°</td></tr>
  <tr><td data-l="Nordrichtung">Gitternord</td><td data-l="Bezug">senkrechte Linien der Landeskarte (LV95)</td><td data-l="Abweichung">${cv>0?'+':''}${cv.toFixed(2)}° (${cv>0?'östlich':'westlich'})</td></tr>
  <tr><td data-l="Nordrichtung">Magnetisch Nord</td><td data-l="Bezug">wohin die Kompassnadel zeigt</td><td data-l="Abweichung">wenige Grad östlich, genauer Wert in Modul 4</td></tr>`}
function needleA(){return $('tLive').checked&&SENS.got?-heading():0}
function m2Draw(){
  if(!M.map||!SH.sel)return;
  const conv=curConv();
  $('mapRot').style.transform=`rotate(${M.theta}deg)`;
  $('miniC').style.transform=`rotate(${conv}deg)`;
  $('miniC').style.display=$('tCmp').checked&&!M.pan?'':'none';
  const nA=needleA();$('ndl2').style.display=M.pan?'none':'';$('ndl2').style.transform=`rotate(${nA}deg)`;
  $('rM').value=Math.round(norm(M.theta));$('oM').textContent=Math.round(norm(M.theta))+'°';$('rM').disabled=M.pan;
  $('mbadge').textContent=`LK${SH.sel.scale} ${SH.sel.nr} ${SH.sel.name} · Zoom ${M.map.getZoom()}`;
  const st=$('mst');
  if(M.pan){st.classList.remove('good');st.innerHTML='<span>Die Karte ist jetzt genordet. Ziehe sie zu einem Ausschnitt, den du im Gelände kennst. Dann «Übung starten», oder «Zurück ohne Änderung» für den vorherigen Ausschnitt.</span>';return}
  const e=norm(M.theta+conv-nA),ok=Math.abs(e)<=2;st.classList.toggle('good',ok);
  st.innerHTML=$('tLive').checked?`<span class="big">${SENS.got?Math.round(heading())+'°':'–'}</span><span>${SENS.got?'Live: Die Karte dreht gegen dein iPhone und bleibt so eingenordet.':'Live braucht aktive Sensoren: Modul 1 › Live mit iPhone › Sensoren aktivieren.'}</span>`
   :`<span class="big">${ok?'0°':Math.abs(Math.round(e))+'°'}</span><span>${ok?'Eingenordet: Rot in Rot. Kartennord zeigt nach Norden.':'Noch '+Math.abs(Math.round(e))+'° daneben. Karte '+(e>0?'nach links':'nach rechts')+' drehen.'}</span>`;
}
function m2New(){M.theta=(Math.random()<.5?-1:1)*(40+Math.floor(Math.random()*130));m2Draw()}
m2Live=()=>{if(M.map&&SH.sel&&!M.pan&&$('tLive').checked&&!$('m2').hidden){M.theta=norm(-heading()-curConv());m2Draw()}};
$('rM').addEventListener('input',e=>{if($('tLive').checked)$('tLive').checked=false;M.theta=+e.target.value;m2Draw()});
document.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{if(M.pan)return;$('tLive').checked=false;M.theta=norm(M.theta+ +b.dataset.m);m2Draw()}));
$('mHome').addEventListener('click',()=>{const s=SH.sel;if(!M.map||!s)return;const b=s.bbox;M.map.setView(wgs((b[0]+b[2])/2,(b[1]+b[3])/2),s.scale===25?14:13)});
$('mNew').addEventListener('click',()=>{$('tLive').checked=false;m2New()});
$('mZin').addEventListener('click',()=>{M.map&&M.map.setZoom(Math.min(18,M.map.getZoom()+1))});
$('mZout').addEventListener('click',()=>{M.map&&M.map.setZoom(Math.max(11,M.map.getZoom()-1))});
$('tGrid').addEventListener('change',e=>{if(M.grid&&M.map)e.target.checked?M.grid.addTo(M.map):M.grid.remove()});
$('tMer').addEventListener('change',e=>{if(M.mer&&M.map)e.target.checked?M.mer.addTo(M.map):M.mer.remove()});
$('tCmp').addEventListener('change',m2Draw);
$('tLive').addEventListener('change',()=>{$('mMsg').textContent=$('tLive').checked&&!SENS.got?'Zuerst in Modul 1 › Live mit iPhone die Sensoren aktivieren.':'';m2Live();m2Draw()});
function m2Init(){shRender();const s=SH.sel;if(s&&(!M.map||M.key!==s.scale+'-'+s.nr))m2Setup()}
