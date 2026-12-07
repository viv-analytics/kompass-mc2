/* ---------- Modul 9: Hangneigung ---------- */
const H9={th:30,map:null,key:null,layers:[],ov:null,pts:[],mk:[]};
function h9New(){H9.th=12+Math.round(Math.random()*36);$('h9In').value='';$('h9Fb').innerHTML='';h9Fig()}
function h9Fig(){
  const th=H9.th,C=[200,150],R=66,rad=a=>a*Math.PI/180;
  const gx=C[0]+R*1.25*Math.sin(rad(th)),gy=C[1]+R*1.25*Math.cos(rad(th)),dx=Math.cos(rad(th)),dy=-Math.sin(rad(th));
  let sc='';for(let d=-90;d<=90;d+=2){const q=rad(d),r1=R,r2=d%10?R-6:R-11,x1=r1*Math.sin(q),y1=r1*Math.cos(q),x2=r2*Math.sin(q),y2=r2*Math.cos(q);sc+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#d42a20" stroke-width="${d%10?.8:1.3}"/>`;
    if(d%20===0&&d!==0)sc+=`<text x="${((R-20)*Math.sin(q)).toFixed(1)}" y="${((R-20)*Math.cos(q)+4).toFixed(1)}" text-anchor="middle" font-size="10" fill="#d42a20" font-family="Barlow">${Math.abs(d)}</text>`}
  sc+=`<text x="0" y="${R-20}" text-anchor="middle" font-size="10" fill="#d42a20" font-family="Barlow">0</text>`;
  $('h9f').innerHTML=`<path d="M${(gx-dx*260).toFixed(1)} ${(gy-dy*260).toFixed(1)} L${(gx+dx*260).toFixed(1)} ${(gy+dy*260).toFixed(1)} L${(gx+dx*260).toFixed(1)} 420 L${(gx-dx*260).toFixed(1)} 420Z" fill="#dfe6da" stroke="#6b7b62" stroke-width="2"/>
   <g transform="translate(${C[0]} ${C[1]}) rotate(${-th})">
     <rect x="-125" y="${-R-14}" width="250" height="${R*2.25+14}" rx="10" fill="rgba(214,226,232,.55)" stroke="#5c666c" stroke-width="1.5"/><path d="M104 ${R*1.25-24} l12 0 -6 -12Z" fill="#d42a20"/>
     <circle r="${R+10}" fill="#ebe5d4" stroke="#9c9585"/><circle r="${R}" fill="#f6f6f2" stroke="#2a2a2a" stroke-width="2"/>${sc}</g>
   <line x1="${C[0]}" y1="${C[1]}" x2="${C[0]}" y2="${C[1]+R-4}" stroke="#1b1b1b" stroke-width="2.5"/><path d="M${C[0]-5} ${C[1]+R-16} L${C[0]} ${C[1]+R-2} L${C[0]+5} ${C[1]+R-16}Z" fill="#1b1b1b"/><circle cx="${C[0]}" cy="${C[1]}" r="5" fill="#333"/>
   <text x="12" y="290" font-size="12" fill="var(--mut)" font-family="Barlow">Seitenansicht: Kompass auf der Seite, Index auf 270°</text>`;
}
function h9Chk(){const v=+$('h9In').value;if($('h9In').value===''){$('h9Fb').innerHTML='<p class="warn">Wert eingeben.</p>';return}
  const e=v-H9.th,ok=Math.abs(e)<=1;
  $('h9Fb').innerHTML=`<div class="stat ${ok?'good':''}" style="margin-top:10px"><span class="big">${H9.th}°</span><span>${ok?'Richtig abgelesen.':`Du hast ${v}° abgelesen (${e>0?'+':''}${e}°). Zähle die 2°-Striche ab der nächsten Zahl.`} ${tiltText(H9.th)}.</span></div>`}
function h9Setup(){
  const s=SH.sel;$('mapEmpty9').hidden=!!s;$('mbadge9').hidden=!s;$('mbar9').hidden=!s;if(!s||!LF)return;
  const key=s.scale+'-'+s.nr;
  if(!H9.map){H9.map=LF.map('map9',{zoomControl:false,attributionControl:false,scrollWheelZoom:true,wheelPxPerZoomLevel:90,boxZoom:false,doubleClickZoom:false});H9.map.on('click',h9Click)}
  if(H9.key!==key){H9.key=key;H9.layers.forEach(l=>l.remove());H9.layers=[];h9Clear();
    H9.layers.push(baseLayer(s).addTo(H9.map));H9.map.setView(sheetCenter(s),sheetZoom(s),{animate:false});
    H9.ov=LF.tileLayer(tileUrl('ch.swisstopo.hangneigung-ueber_30','png'),{maxZoom:18,minZoom:11,opacity:.7});H9.layers.push(H9.ov);if($('h9Lay').checked)H9.ov.addTo(H9.map);
    $('mbadge9').textContent=`LK${s.scale} ${s.nr} ${s.name}`}
  setTimeout(()=>H9.map.invalidateSize(),50);
}
function h9Clear(){H9.pts=[];H9.mk.forEach(m=>m.remove());H9.mk=[];$('h9M').className='stat';$('h9M').innerHTML='<span>Tippe auf der Karte Ober- und Unterkante eines Hangs an.</span>'}
function h9Click(e){const p=lv95(e.latlng.lat,e.latlng.lng);if(H9.pts.length>=2)h9Clear();H9.pts.push(p);
  H9.mk.push(LF.marker(wgs(...p),{icon:LF.divIcon({className:'ptlab',html:String(H9.pts.length),iconSize:[22,22]}),interactive:false}).addTo(H9.map));
  if(H9.pts.length===2){H9.mk.push(LF.polyline(H9.pts.map(q=>wgs(...q)),{color:'#0b3d0b',weight:6,opacity:.8,interactive:false}).addTo(H9.map),LF.polyline(H9.pts.map(q=>wgs(...q)),{color:'#39ff14',weight:3,interactive:false}).addTo(H9.map));h9Prof()}
  else{$('h9M').innerHTML='<span>Jetzt den zweiten Punkt antippen.</span>'}}
async function h9Prof(){
  const[a,b]=H9.pts,d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<20){$('h9M').innerHTML='<span class="warn">Punkte zu nah beieinander (mindestens 20 m).</span>';return}
  $('h9M').innerHTML='<span>Lade Höhenprofil …</span>';
  try{const nb=Math.max(20,Math.min(300,Math.round(d/2)));
    const r=await fetch(`https://api3.geo.admin.ch/rest/services/profile.json?sr=2056&nb_points=${nb}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'LineString',coordinates:[a,b].map(p=>[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10])})}).then(r=>{if(!r.ok)throw 0;return r.json()});
    const P=r.map(x=>[+x.dist,+(x.alts&&(x.alts.COMB??x.alts.DTM2??x.alts.DTM25))]).filter(x=>isFinite(x[0])&&isFinite(x[1]));if(P.length<2)throw 0;
    const dh=Math.abs(P[P.length-1][1]-P[0][1]),mean=Math.atan2(dh,P[P.length-1][0])*180/Math.PI;let mx=0;
    for(let i=0;i<P.length;i++){let j=i;while(j<P.length-1&&P[j][0]-P[i][0]<20)j++;if(P[j][0]-P[i][0]>=19)mx=Math.max(mx,Math.atan2(Math.abs(P[j][1]-P[i][1]),P[j][0]-P[i][0])*180/Math.PI)}
    if(!mx)mx=mean;
    $('h9M').className='stat'+(Math.round(mx)>=30?'':' good');
    $('h9M').innerHTML=`<span class="big">${mx.toFixed(0)}°</span><span>steilste Stelle (über 20 m) · Mittel ${mean.toFixed(0)}° über ${mfmt(P[P.length-1][0])}, ${Math.round(dh)} m Höhendifferenz. ${tiltText(Math.round(mx))}.</span>`;
  }catch(e){$('h9M').innerHTML='<span class="warn">Höhenprofil nicht verfügbar. Internetverbindung prüfen.</span>'}}
function h9Calc(){const eq=+$('h9Eq').value,n=+$('h9N').value,mm=+$('h9mm').value,den=SH.sel?SH.sel.scale*1000:25000;
  if(!(n>0&&mm>0)){$('h9K').className='stat';$('h9K').innerHTML='<span>Anzahl Abstände und Strecke eingeben.</span>';return}
  const dh=n*eq,dist=mm/1000*den,a=Math.atan2(dh,dist)*180/Math.PI;
  $('h9K').className='stat'+(Math.round(a)>=30?'':' good');$('h9K').innerHTML=`<span class="big">${a.toFixed(0)}°</span><span>${dh} m Höhe auf ${Math.round(dist)} m (1:${den.toLocaleString('de-CH')}). ${tiltText(Math.round(a))}.</span>`}
function h9Tilt(){const t=typeof tilt==='function'?tilt():null;if(t===null)return;$('h9Tilt').textContent=t.toFixed(0)+'°';$('h9TiltT').textContent=tiltText(t)}
$('h9Chk').addEventListener('click',h9Chk);$('h9New').addEventListener('click',h9New);$('h9In').addEventListener('keydown',e=>{if(e.key==='Enter')h9Chk()});
$('h9Lay').addEventListener('change',e=>{if(H9.ov&&H9.map)e.target.checked?H9.ov.addTo(H9.map):H9.ov.remove()});$('h9Clr').addEventListener('click',h9Clear);
['h9Eq','h9N','h9mm'].forEach(id=>$(id).addEventListener('input',h9Calc));
zoomButtons('h9Zin','h9Zout',()=>H9.map);
homeButton('h9Home',()=>H9.map);
h9New();h9Calc();
