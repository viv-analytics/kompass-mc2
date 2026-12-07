/* ---------- Modul 7: Standort bestimmen (Rückwärtseinschnitt) ---------- */
const R7={map:null,key:null,layers:[],mode:'u',S:null,lm:[],ov:[],guess:null,revealed:false};
const R7N=['Kirchturm','Sendemast','Gipfelkreuz'];
function r7D(){const V=d4Vals();const gm=V?V.gm:0,set=Math.round(gm*2)/2;return{gm,set,D:(document.querySelector('input[name=r7d]:checked')||{}).value==='zero'?0:set}}
function r7Setup(){
  const s=SH.sel;$('mapEmpty7').hidden=!!s;$('mbadge7').hidden=!s;$('mbar7').hidden=!s;if(!s||!LF){r7UI();return}
  const key=s.scale+'-'+s.nr;
  if(!R7.map){R7.map=LF.map('map7',{zoomControl:false,attributionControl:false,scrollWheelZoom:true,wheelPxPerZoomLevel:90,boxZoom:false,doubleClickZoom:false});R7.map.on('click',r7Click)}
  if(R7.key!==key){R7.key=key;R7.layers.forEach(l=>l.remove());R7.layers=[];
    R7.layers.push(...sheetBase(R7.map,s));    $('mbadge7').textContent=`LK${s.scale} ${s.nr} ${s.name}`;r7Clear()}
  setTimeout(()=>{R7.map.invalidateSize();r7Draw()},50);
}
function r7Clear(){R7.S=null;R7.lm=[];R7.guess=null;R7.revealed=false;$('r7Out').innerHTML='';r7Draw();r7UI()}
function r7New(){
  if(!R7.map||!SH.sel)return;r7Clear();const b=SH.sel.bbox,bb=R7.map.getBounds(),sw=lv95(bb.getSouth(),bb.getWest()),ne=lv95(bb.getNorth(),bb.getEast());
  const x0=Math.max(b[0],sw[0]),x1=Math.min(b[2],ne[0]),y0=Math.max(b[1],sw[1]),y1=Math.min(b[3],ne[1]);
  const{D,gm}=r7D();
  for(let k=0;k<200;k++){
    const S=[x0+(x1-x0)*(.3+.4*Math.random()),y0+(y1-y0)*(.3+.4*Math.random())],a0=Math.random()*360,lm=[];
    [0,1,2].forEach(i=>{const a=(a0+i*(55+Math.random()*15))%360,r=700+Math.random()*1800;lm.push({p:[S[0]+r*Math.sin(a*Math.PI/180),S[1]+r*Math.cos(a*Math.PI/180)],az:a})});
    if(lm.every(l=>l.p[0]>b[0]&&l.p[0]<b[2]&&l.p[1]>b[1]&&l.p[1]<b[3])){
      R7.S=S;R7.lm=lm.map((l,i)=>({...l,name:R7N[i],read:Math.round(((l.az-(D===0?gm:0)+0.8*gauss())%360+360)%360),inp:'',line:null}));break}
  }
  if(!R7.S){$('r7Out').innerHTML='<p class="warn">Zu wenig Platz im Ausschnitt. Verkleinere die Karte.</p>';return}
  R7.map.fitBounds(LF.latLngBounds(R7.lm.map(l=>wgs(...l.p)).concat([wgs(...R7.S)])).pad(.25));r7Draw();r7UI();
}
function r7Click(e){
  const p=lv95(e.latlng.lat,e.latlng.lng);
  if(R7.mode==='f'){if(R7.lm.length>=3){$('r7Out').innerHTML='<p class="note">Höchstens drei Punkte. «Neu beginnen» zum Zurücksetzen.</p>';return}
    R7.lm.push({p,name:`Punkt ${R7.lm.length+1}`,read:null,inp:'',line:null});r7UI();r7Draw();return}
  if(!R7.S||R7.revealed)return;
  if(R7.lm.filter(l=>l.line!=null).length<2){$('r7Out').innerHTML='<p class="note">Zeichne zuerst mindestens zwei Linien.</p>';return}
  R7.guess=p;r7Draw();$('r7Out').innerHTML='<p class="note">Dein Standort ist markiert. «Auflösen» zeigt, wo du wirklich stehst.</p>';
}
function r7UI(){
  const f=R7.mode==='f',{set}=r7D();$('r7Dv').textContent=`(≈ ${Math.abs(set).toFixed(1)}° ${set>=0?'E':'W'})`;
  $('r7TabU').setAttribute('aria-pressed',!f);$('r7TabF').setAttribute('aria-pressed',f);$('r7UBtns').hidden=f;
  $('r7Title').textContent=f?'Eigene Peilungen auswerten':'Wo stehe ich?';
  $('r7Intro').innerHTML=f?'Tippe auf der Karte bis zu drei Punkte an, die du im Gelände siehst, und trage deinen Peilwert vom MC-2 ein.':'Du stehst irgendwo auf der Karte. Du siehst drei markante Punkte und hast sie mit dem MC-2 angepeilt. Übertrage jede Peilung als Linie durch den Punkt. Tippe dann auf der Karte an, wo du stehst.';
  $('r7Hint').textContent=f?'Tippe Punkte an, die du siehst. Kartendaten © swisstopo.':'Nach zwei oder drei Linien: auf der Karte antippen, wo du stehst. Kartendaten © swisstopo.';
  $('r7List').innerHTML=R7.lm.map((l,i)=>`<div class="r7row"><span class="ptlab ab" style="position:static;display:grid">${i+1}</span>
    <span><b>${esc(l.name)}</b>${f?'':`<span class="note">Am Index abgelesen: ${l.read}°</span>`}</span>
    <input type="number" min="0" max="360" step="1" inputmode="numeric" data-r7="${i}" value="${esc(l.inp)}" placeholder="${f?'Peilwert':'Karte °'}" aria-label="${f?'Peilwert':'Richtung auf der Karte'} für ${esc(l.name)}">
    <button class="btn" data-r7b="${i}">Linie</button></div>`).join('')+(R7.lm.length?'':`<p class="note" style="margin:10px 0 0">${f?'Noch keine Punkte. Tippe auf der Karte.':'Starte mit «Neue Übung».'}</p>`)+(f&&R7.lm.length?'<div class="row"><button class="btn" id="r7Gps">GPS-Kontrolle</button></div>':'');
  $('r7List').querySelectorAll('[data-r7]').forEach(inp=>{inp.addEventListener('input',()=>{R7.lm[+inp.dataset.r7].inp=inp.value});inp.addEventListener('keydown',e=>{if(e.key==='Enter')r7Line(+inp.dataset.r7)})});
  $('r7List').querySelectorAll('[data-r7b]').forEach(b=>b.addEventListener('click',()=>r7Line(+b.dataset.r7b)));
  if($('r7Gps'))$('r7Gps').addEventListener('click',r7Gps);
}
function r7Line(i){
  const l=R7.lm[i],v=+l.inp;if(l.inp===''||!(v>=0&&v<=360)){$('r7Out').innerHTML='<p class="warn">Richtung in Grad eingeben.</p>';return}
  const{D,gm}=r7D();
  l.line=R7.mode==='f'?((v+(D===0?gm:0))%360+360)%360:v;
  if(R7.mode==='u'){const want=((l.read+(D===0?gm:0))%360+360)%360,e=norm(v-want);let h='';
    if(Math.abs(e)>2){if(Math.abs(norm(v-l.read))<=1&&D===0)h=`Linie ${i+1}: Ohne Korrektur am Kompass musst du ${gm>=0?'+':'−'}${Math.abs(gm).toFixed(1)}° addieren.`;
      else if(Math.abs(Math.abs(e)-180)<=3)h=`Linie ${i+1}: Gib die Richtung <b>zum</b> Punkt ein; die App zieht die Linie selbst durch den Punkt zu dir zurück.`;
      else h=`Linie ${i+1}: ${Math.abs(e).toFixed(0)}° neben der Kartenrichtung zum Punkt.`}
    $('r7Out').innerHTML=h?`<p class="warn">${h}</p>`:''}
  r7Draw();
}
function xLines(a,az1,b,az2){const d1=[Math.sin(az1*Math.PI/180),Math.cos(az1*Math.PI/180)],d2=[Math.sin(az2*Math.PI/180),Math.cos(az2*Math.PI/180)],den=d1[0]*d2[1]-d1[1]*d2[0];if(Math.abs(den)<.05)return null;const t=((b[0]-a[0])*d2[1]-(b[1]-a[1])*d2[0])/den;return[a[0]+t*d1[0],a[1]+t*d1[1]]}
function r7Est(){
  const L2=R7.lm.filter(l=>l.line!=null);if(L2.length<2)return null;const X=[];
  for(let i=0;i<L2.length;i++)for(let j=i+1;j<L2.length;j++){const x=xLines(L2[i].p,L2[i].line,L2[j].p,L2[j].line);if(x)X.push(x)}
  if(!X.length)return null;const c=[X.reduce((a,p)=>a+p[0],0)/X.length,X.reduce((a,p)=>a+p[1],0)/X.length];
  let size=0;for(let i=0;i<X.length;i++)for(let j=i+1;j<X.length;j++)size=Math.max(size,Math.hypot(X[i][0]-X[j][0],X[i][1]-X[j][1]));
  return{X,c,size};
}
function r7Draw(){
  if(!R7.map)return;R7.ov.forEach(o=>o.remove());R7.ov=[];const add=x=>{R7.ov.push(x.addTo(R7.map))};
  R7.lm.forEach((l,i)=>{if(l.line!=null){const back=(l.line+180)%360,L0=6000,A=[l.p[0]+L0*Math.sin(back*Math.PI/180),l.p[1]+L0*Math.cos(back*Math.PI/180)],B=[l.p[0]+600*Math.sin(l.line*Math.PI/180),l.p[1]+600*Math.cos(l.line*Math.PI/180)];
      add(LF.polyline([wgs(...B),wgs(...A)],{color:'#0b3d0b',weight:6,opacity:.8,interactive:false}));add(LF.polyline([wgs(...B),wgs(...A)],{color:'#39ff14',weight:3.5,interactive:false}))}
    add(LF.marker(wgs(...l.p),{icon:LF.divIcon({className:'ptlab ab',html:String(i+1),iconSize:[22,22]}),interactive:false}))});
  const E=r7Est();
  if(E&&E.X.length===3)add(LF.polygon(E.X.map(p=>wgs(...p)),{color:'#d42a20',weight:1.5,fillColor:'#d42a20',fillOpacity:.25,interactive:false}));
  if(E&&R7.mode==='f'){add(LF.circleMarker(wgs(...E.c),{radius:6,color:'#111',weight:2,fillColor:'#fff',fillOpacity:1,interactive:false}));
    $('r7Out').innerHTML=`<div class="stat" style="margin-top:10px"><span class="big" style="font-size:24px">E ${fmt(E.c[0])}<br>N ${fmt(E.c[1])}</span><span>Geschätzter Standort${E.X.length===3?`, Fehlerdreieck ${Math.round(E.size)} m`:''}.</span></div>`}
  if(R7.guess)add(LF.marker(wgs(...R7.guess),{icon:LF.divIcon({className:'ptlab',html:'?',iconSize:[22,22]}),interactive:false}));
  if(R7.revealed&&R7.S)add(LF.marker(wgs(...R7.S),{icon:LF.divIcon({className:'ptlab ab',html:'S',iconSize:[22,22]}),interactive:false}));
}
function r7Reveal(){
  if(!R7.S)return;R7.revealed=true;r7Draw();const E=r7Est();const out=[];
  if(R7.guess){const d=Math.hypot(R7.guess[0]-R7.S[0],R7.guess[1]-R7.S[1]);out.push(`<div class="stat ${d<=100?'good':''}" style="margin-top:10px"><span class="big">${Math.round(d)} m</span><span>${d<=100?'Sehr gut getroffen.':d<=250?'Brauchbar.':'Daneben. Prüfe die Linien.'} Dein Tipp ist «?», der wahre Standort «S».</span></div>`)}
  if(E)out.push(`<p class="note">Schnittpunkt der Linien: ${Math.round(Math.hypot(E.c[0]-R7.S[0],E.c[1]-R7.S[1]))} m vom wahren Standort${E.X.length===3?`; Fehlerdreieck ${Math.round(E.size)} m gross. Die Peilwerte enthalten absichtlich kleine Ablesefehler wie im Gelände`:''}.</p>`);
  out.push(`<p class="note">Richtige Kartenrichtungen: ${R7.lm.map((l,i)=>`${i+1}: ${l.az.toFixed(0)}°`).join(' · ')}.</p>`);
  $('r7Out').innerHTML=out.join('');
}
function r7Gps(){if(!navigator.geolocation)return;$('r7Out').insertAdjacentHTML('beforeend','<p class="note" id="r7g">Suche GPS …</p>');
  navigator.geolocation.getCurrentPosition(p=>{const g=lv95(p.coords.latitude,p.coords.longitude),E=r7Est();
    R7.ov.push(LF.marker(wgs(...g),{icon:LF.divIcon({className:'ptlab',html:'G',iconSize:[22,22]}),interactive:false}).addTo(R7.map));
    const t=E?`GPS (±${Math.round(p.coords.accuracy)} m): ${Math.round(Math.hypot(E.c[0]-g[0],E.c[1]-g[1]))} m von deinem Schnittpunkt entfernt.`:`GPS (±${Math.round(p.coords.accuracy)} m) markiert mit «G».`;
    const el=$('r7g');if(el)el.textContent=t},e=>{const el=$('r7g');if(el)el.textContent=geoErr(e)},{enableHighAccuracy:true,timeout:20000,maximumAge:0})}
$('r7TabU').addEventListener('click',()=>{R7.mode='u';r7Clear()});$('r7TabF').addEventListener('click',()=>{R7.mode='f';r7Clear()});
$('r7New').addEventListener('click',r7New);$('r7Reveal').addEventListener('click',r7Reveal);$('r7Clr').addEventListener('click',r7Clear);
document.querySelectorAll('input[name=r7d]').forEach(r=>r.addEventListener('change',()=>{if(R7.mode==='u'&&R7.S)r7New();else{R7.lm.forEach(l=>{if(l.inp!=='')r7Line(R7.lm.indexOf(l))});r7UI()}}));
zoomButtons('r7Zin','r7Zout',()=>R7.map);
homeButton('r7Home',()=>R7.map);
