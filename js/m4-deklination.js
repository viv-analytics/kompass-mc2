/* ---------- Modul 4: Deklination ---------- */
const D4={gps:null,ex:true,cv:{dir:'k2g',q:null}};
function d4Loc(){
  if(D4.gps)return{lat:D4.gps[0],lon:D4.gps[1],label:'dein Standort (GPS)'};
  if(SH.sel){const b=SH.sel.bbox,[la,lo]=wgs((b[0]+b[2])/2,(b[1]+b[3])/2);return{lat:la,lon:lo,label:`Mitte von LK${SH.sel.scale} ${SH.sel.nr} ${SH.sel.name}`}}
  return null;
}
const sgn=(v,d=2)=>`${Math.abs(v).toFixed(d)}° ${v>=0?'Ost':'West'}`;
function d4Vals(){
  const l=d4Loc();if(!l||!window.WMM)return null;const now=new Date(),ny=new Date(now.getTime()+365.25*864e5);
  const dec=WMM.decl(l.lat,l.lon,now),ch=WMM.decl(l.lat,l.lon,ny)-dec,cv=convAt([l.lat,l.lon]);
  return{l,dec,ch,cv,gm:dec-cv,date:now};
}
function d4Draw(){
  const V=d4Vals();
  $('d4Loc').innerHTML=V?`<p class="note" style="margin:6px 0 0">Ort: ${esc(V.l.label)} · Stand ${V.date.toLocaleDateString('de-CH')}</p>`:`<p class="warn">Wähle ein Kartenblatt in Modul 2 oder verwende deinen Standort. Die Deklination hängt vom Ort ab.</p>`;
  $('n3loc').textContent=V?V.l.label:'';
  if(!V){$('d4Tab').innerHTML='';$('n3').innerHTML='';$('errFig').innerHTML='';$('errOut').innerHTML='';d4Phone(null);cvNew();return}
  const set=Math.round(V.gm*2)/2;
  $('d4Tab').innerHTML=`<table class="kv" style="margin-top:10px"><thead><tr><th>Grösse</th><th>Wert</th></tr></thead><tbody>
   <tr><td>Deklination δ (magnetisch gegenüber geografisch Nord)</td><td>${sgn(V.dec)}</td></tr>
   <tr><td>Unsicherheit des Modells</td><td>± 0.4°</td></tr>
   <tr><td>Jährliche Änderung</td><td>${V.ch>=0?'+':'−'}${Math.abs(V.ch).toFixed(2)}° / Jahr</td></tr>
   <tr><td>Meridiankonvergenz γ (Gitternord gegenüber geografisch Nord)</td><td>${sgn(V.cv)}</td></tr>
   <tr class="hl4"><td>Magnetisch gegenüber Gitternord (δ − γ)</td><td>${sgn(V.gm)}</td></tr>
   <tr class="hl4"><td>MC-2 einstellen</td><td>≈ ${set.toFixed(1)}° ${set>=0?'E':'W'}</td></tr></tbody></table>
   <p class="note">Die Nadel zeigt hier um ${Math.abs(V.gm).toFixed(1)}° ${V.gm>=0?'östlich (rechts)':'westlich (links)'} der Gitterlinien. Ohne Korrektur machst du diesen Winkelfehler bei jeder Richtung, die du von der Karte überträgst.</p>`;
  /* Abbildung drei Nordrichtungen */
  const F=$('n3x').checked?5:1,O=[200,370],R=300,ang=a=>a*F;
  const tip=a=>[O[0]+R*Math.sin(ang(a)*Math.PI/180),O[1]-R*Math.cos(ang(a)*Math.PI/180)];
  const arc=(a0,a1,r)=>{const p=a=>[O[0]+r*Math.sin(ang(a)*Math.PI/180),O[1]-r*Math.cos(ang(a)*Math.PI/180)],[x0,y0]=p(a0),[x1,y1]=p(a1);return`M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 ${a1>a0?1:0} ${x1.toFixed(1)} ${y1.toFixed(1)}`};
  const arr=(a,col,w,lab,dy)=>{const[x,y]=tip(a);return`<line x1="${O[0]}" y1="${O[1]}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${col}" stroke-width="${w}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="${col}"/><text x="${x.toFixed(1)}" y="${(y-10+dy).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="600" fill="${col}" font-family="Barlow">${lab}</text>`};
  const mid=(a0,a1,r)=>{const a=ang((a0+a1)/2)*Math.PI/180;return[O[0]+r*Math.sin(a),O[1]-r*Math.cos(a)]};
  const lb=(a,r,t,col,left)=>{const q=ang(a)*Math.PI/180,x=O[0]+r*Math.sin(q),y=O[1]-r*Math.cos(q);return`<text x="${(x+(left?-8:8)).toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="${left?'end':'start'}" font-size="12" fill="${col}" font-family="Barlow">${t}</text>`};
  $('n3').innerHTML=`<path d="${arc(0,V.cv,110)}" fill="none" stroke="#1f5fbf" stroke-width="1.2"/>${lb(0,110,'γ = '+Math.abs(V.cv).toFixed(2)+'°','#1f5fbf',true)}
   <path d="${arc(V.cv,V.dec,170)}" fill="none" stroke="var(--acc)" stroke-width="1.2"/>${lb(V.dec,170,'δ − γ = '+Math.abs(V.gm).toFixed(2)+'°','var(--acc)',V.dec<0)}
   <path d="${arc(0,V.dec,230)}" fill="none" stroke="var(--mut)" stroke-width="1" stroke-dasharray="3 3"/>${lb(V.dec,230,'δ = '+Math.abs(V.dec).toFixed(2)+'°','var(--mut)',V.dec<0)}
   ${arr(0,'var(--ink)',1.6,'Geografisch',0)}${arr(V.cv,'#1f5fbf',1.6,'Gitter',-16)}${arr(V.dec,'var(--acc)',2.2,'Magnetisch',-32)}
   <circle cx="${O[0]}" cy="${O[1]}" r="4" fill="var(--ink)"/>`;
  d4Err(V);d4Phone(V);if(!D4.cv.q)cvNew();
}
function d4Err(V){
  const km=+$('errD').value,e=Math.abs(V.gm),lat=km*1000*Math.tan(e*Math.PI/180),F=$('n3x').checked?5:1;
  $('errDo').textContent=km.toLocaleString('de-CH')+' km';
  const x0=24,y0=150,L=350,a=Math.min(80,e*F)*Math.PI/180,sg=V.gm>=0?-1:1;
  const x1=x0+L*Math.cos(a),y1=y0+sg*L*Math.sin(a);
  $('errFig').innerHTML=`<line x1="${x0}" y1="${y0}" x2="${x0+L}" y2="${y0}" stroke="var(--ink)" stroke-width="1.6"/><circle cx="${x0+L}" cy="${y0}" r="5" fill="var(--ink)"/><text x="${x0+L}" y="${y0+20}" text-anchor="end" font-size="12" fill="var(--ink)" font-family="Barlow">Ziel</text>
   <line x1="${x0}" y1="${y0}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="var(--acc)" stroke-width="2" stroke-dasharray="6 4"/><circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="4" fill="var(--acc)"/>
   <line x1="${x0+L}" y1="${y0}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="var(--acc)" stroke-width="1"/>
   <text x="${(x1-8).toFixed(1)}" y="${(y1+(sg<0?-8:16)).toFixed(1)}" text-anchor="end" font-size="12" fill="var(--acc)" font-family="Barlow">ohne Korrektur</text>
   <circle cx="${x0}" cy="${y0}" r="4" fill="var(--ink)"/><text x="${x0}" y="${y0+20}" font-size="12" fill="var(--ink)" font-family="Barlow">Start</text>
   <text x="${x0}" y="20" font-size="11" fill="var(--mut)" font-family="Barlow">${F>1?'Winkel 5-fach vergrössert':'massstabsgetreu'}</text>`;
  $('errOut').innerHTML=`<span class="big">${Math.round(lat)} m</span><span>seitlich daneben nach ${km.toLocaleString('de-CH')} km bei ${e.toFixed(1)}° Fehler. Faustregel: 1° ≈ 17 m pro km.</span>`;
}
function d4Phone(V){
  const c=SENS.cmp||[];
  if(!V){$('d4Phone').innerHTML='';return}
  if(c.length<3){$('d4Phone').innerHTML=`<p class="note" style="margin:0">Dafür brauchst du mindestens 3 Vergleichsmessungen in Modul 1 › Live mit iPhone › «MC-2 gegen iPhone», gemessen mit Korrektur 0° am MC-2. Bisher: ${c.length}.</p>`;return}
  const d=c.map(r=>norm(r.i-r.m)),m=d.reduce((a,b)=>a+b,0)/d.length,sd=Math.sqrt(d.reduce((a,b)=>a+(b-m)**2,0)/(d.length-1)),se=sd/Math.sqrt(d.length);
  const dm=Math.abs(m),dt=Math.abs(m-V.dec),verdict=dm<dt?'magnetisch Nord':'geografisch Nord',clear=dm<dt?(dm<=2*se&&dt>2*se):(dt<=2*se&&dm>2*se);
  $('d4Phone').innerHTML=`<table class="kv"><tbody><tr><td>Mittlere Abweichung iPhone − MC-2</td><td>${m>=0?'+':'−'}${Math.abs(m).toFixed(1)}° (± ${se.toFixed(1)}°, n = ${d.length})</td></tr>
   <tr><td>Erwartet bei magnetisch Nord</td><td>0°</td></tr><tr><td>Erwartet bei geografisch Nord</td><td>+${V.dec.toFixed(1)}°</td></tr></tbody></table>
   <p style="margin:8px 0 0"><b>${clear?'Ergebnis':'Tendenz'}: ${verdict}.</b> ${clear?'Der erwartete Wert liegt innerhalb, der andere ausserhalb der doppelten Messunsicherheit.':'Die Streuung ist noch zu gross für ein klares Urteil. Mehr Messungen helfen, am besten zu verschiedenen Zielen.'}</p>
   <p class="note">Angegeben ist der Mittelwert ± Standardfehler. Voraussetzung: Korrektur am MC-2 stand beim Messen auf 0°.</p>`;
}
/* Übung Umrechnen */
function cvNew(){const V=d4Vals();if(!V){$('cvQ').textContent='Zuerst Ort wählen.';D4.cv.q=null;return}
  const a=5*Math.floor(Math.random()*72),g=Math.round(V.gm);D4.cv.q={a,g};$('cvIn').value='';$('cvFb').innerHTML='';
  $('cvQ').textContent=D4.cv.dir==='k2g'?`Karte: ${a}° → am Kompass (Korrektur 0°)?`:`Kompass: ${a}° → Richtung auf der Karte?`}
function cvChk(){const q=D4.cv.q;if(!q)return;const v=+$('cvIn').value;if($('cvIn').value===''){$('cvFb').innerHTML='<p class="warn">Antwort eingeben.</p>';return}
  const want=((D4.cv.dir==='k2g'?q.a-q.g:q.a+q.g)%360+360)%360,ok=Math.abs(norm(v-want))<=1;
  $('cvFb').innerHTML=`<div class="stat ${ok?'good':''}" style="margin-top:10px"><span class="big">${want}°</span><span>${ok?'Richtig.':'Nicht ganz.'} ${D4.cv.dir==='k2g'?`${q.a}° − ${q.g}° = ${want}°: Die Nadel zeigt ${q.g}° ${q.g>=0?'östlich':'westlich'} von Gitternord, darum ist die Kompasszahl ${q.g>=0?'kleiner':'grösser'}.`:`${q.a}° + ${q.g}° = ${want}°.`}</span></div>`}
$('n3x').addEventListener('change',d4Draw);$('errD').addEventListener('input',()=>{const V=d4Vals();if(V)d4Err(V)});
$('d4Gps').addEventListener('click',()=>{if(!navigator.geolocation)return;$('d4Loc').innerHTML='<p class="note">Suche GPS …</p>';
  navigator.geolocation.getCurrentPosition(p=>{D4.gps=[p.coords.latitude,p.coords.longitude];D4.cv.q=null;d4Draw()},e=>{$('d4Loc').innerHTML=`<p class="warn">${geoErr(e)}</p>`},{enableHighAccuracy:false,timeout:20000,maximumAge:600000})});
[['cvK2G','k2g'],['cvG2K','g2k']].forEach(([id,d])=>$(id).addEventListener('click',()=>{D4.cv.dir=d;$('cvK2G').setAttribute('aria-pressed',d==='k2g');$('cvG2K').setAttribute('aria-pressed',d==='g2k');cvNew()}));
$('cvChk').addEventListener('click',cvChk);$('cvNew').addEventListener('click',cvNew);$('cvIn').addEventListener('keydown',e=>{if(e.key==='Enter')cvChk()});
