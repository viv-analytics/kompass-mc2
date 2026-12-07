/* ---------- Modul 5: Navigieren ---------- */
const N5={map:null,key:null,layers:[],A:null,B:null,ab:[],walk:null,Bz:0,H:0};
function n5Setup(){
  const s=SH.sel;$('mapEmpty5').hidden=!!s;$('mbadge5').hidden=!s;$('mbar5').hidden=!s;if(!s||!LF){n5Draw();return}
  const key=s.scale+'-'+s.nr;
  if(!N5.map){N5.map=LF.map('map5',{zoomControl:false,attributionControl:false,scrollWheelZoom:true,wheelPxPerZoomLevel:90,boxZoom:false,doubleClickZoom:false});N5.map.on('click',n5Click);N5.map.on('move zoom resize',n5Ov)}
  if(N5.key!==key){N5.key=key;N5.layers.forEach(l=>l.remove());N5.layers=[];n5Clear();
    N5.layers.push(...sheetBase(N5.map,s,{dz:1}));    $('mbadge5').textContent=`LK${s.scale} ${s.nr} ${s.name}`}
  setTimeout(()=>{N5.map.invalidateSize();n5Draw()},50);
}
function n5Clear(){N5.A=N5.B=null;N5.ab.forEach(l=>l.remove());N5.ab=[];if(N5.walk){N5.walk.remove();N5.walk=null}n5Draw()}
function n5Click(e){const p=lv95(e.latlng.lat,e.latlng.lng);if(!N5.A||N5.B){n5Clear();N5.A=p}else N5.B=p;n5Marks();n5Draw()}
function n5Marks(){N5.ab.forEach(l=>l.remove());N5.ab=[];
  if(N5.A&&N5.B)N5.ab.push(LF.polyline([wgs(...N5.A),wgs(...N5.B)],{color:'#111',weight:2,dashArray:'6 6',interactive:false}).addTo(N5.map));
  [['A',N5.A],['B',N5.B]].forEach(([t,p])=>{if(p)N5.ab.push(LF.marker(wgs(...p),{icon:LF.divIcon({className:'ptlab ab',html:t,iconSize:[22,22]}),interactive:false}).addTo(N5.map))})}
function n5Rand(){if(!N5.map||!SH.sel)return;const c=N5.map.getCenter(),C=lv95(c.lat,c.lng),b=SH.sel.bbox;
  const A=N5.A&&!N5.B?N5.A:C;let B,k=0;do{const r=400+Math.random()*1800,t=Math.random()*2*Math.PI;B=[A[0]+r*Math.sin(t),A[1]+r*Math.cos(t)];k++}while((B[0]<b[0]||B[0]>b[2]||B[1]<b[1]||B[1]>b[3])&&k<50);
  n5Clear();N5.A=A;N5.B=B;n5Marks();N5.map.fitBounds(LF.latLngBounds([wgs(...A),wgs(...B)]).pad(.6));n5Draw()}
function n5D(){const V=d4Vals();const gm=V?V.gm:0,set=Math.round(gm*2)/2;return{gm,D:(document.querySelector('input[name=n5d]:checked')||{}).value==='zero'?0:set,set}}
/* Kompass-Überlagerung auf der Karte */
function n5Ov(){
  const sv=$('ov5');if(!N5.map||!N5.A||!N5.B){sv.innerHTML='';return}
  const pa=N5.map.latLngToContainerPoint(wgs(...N5.A)),pb=N5.map.latLngToContainerPoint(wgs(...N5.B));
  const phi=Math.atan2(pb.x-pa.x,-(pb.y-pa.y))*180/Math.PI,len=Math.hypot(pb.x-pa.x,pb.y-pa.y);
  const H=190,Wd=104,cx=pa.x+(pb.x-pa.x)/2,cy=pa.y+(pb.y-pa.y)/2;
  let t='';for(let d=0;d<360;d+=10){const r1=46,r2=d%30?42:39,q=d*Math.PI/180;t+=`<line x1="${(r1*Math.sin(q)).toFixed(1)}" y1="${(-r1*Math.cos(q)).toFixed(1)}" x2="${(r2*Math.sin(q)).toFixed(1)}" y2="${(-r2*Math.cos(q)).toFixed(1)}" stroke="#1b1b1b" stroke-width="1"/>`}
  const L4=['N','E','S','W'].map((c,i)=>`<text x="0" y="-31" font-size="9" font-weight="700" text-anchor="middle" fill="#1b1b1b" font-family="Barlow" transform="rotate(${i*90})">${c}</text>`).join('');
  const{D}=n5D();
  sv.innerHTML=`<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${phi.toFixed(2)}) translate(${Wd/2} 0)">
   <rect x="${-Wd/2}" y="${-H/2}" width="${Wd}" height="${H}" rx="8" fill="rgba(255,255,255,.5)" stroke="#3c4a52" stroke-width="1.2"/>
   <line x1="${-Wd/2}" y1="${-Math.max(H/2,len/2)}" x2="${-Wd/2}" y2="${Math.max(H/2,len/2)}" stroke="#3c4a52" stroke-width=".8" stroke-dasharray="2 4" opacity="${len>H?1:0}"/>
   <path d="M0 ${-H/2+6} L9 ${-H/2+22} L-9 ${-H/2+22}Z" fill="#d42a20"/>
   <rect x="-1.5" y="${-H/2+24}" width="3" height="10" fill="#1b1b1b"/>
   <g transform="translate(0 6) rotate(${-N5.Bz})">
     <circle r="47" fill="#ebe5d4" stroke="#9c9585"/>${t}<circle r="30" fill="rgba(246,246,242,.9)"/>
     <g stroke="#d42a20" stroke-width="1">${[-18,-9,9,18].map(x=>{const h=Math.sqrt(29*29-x*x).toFixed(1);return`<line x1="${x}" x2="${x}" y1="${-h}" y2="${h}"/>`}).join('')}</g>
     <path transform="rotate(${D})" d="M-5 14 V-14 L0 -22 L5 -14 V14Z" fill="none" stroke="#d42a20" stroke-width="2"/>${L4}
   </g></g>`;
  /* Kompass-Mitte soll auf der Linie liegen: Plattenmitte = Linienmitte (Längskante ist Hilfslinie) */
}
function n5Draw(){
  const ok1=!!(N5.A&&N5.B);$('st1').classList.toggle('done',ok1);
  $('st1n').textContent=ok1?`Distanz ${mfmt(Math.hypot(N5.B[0]-N5.A[0],N5.B[1]-N5.A[1]))}.`:(N5.A?'Jetzt das Ziel B antippen.':'Setze A und B auf der Karte.');
  $('n5B').value=N5.Bz;$('n5Bo').textContent=N5.Bz+'°';
  const{gm,D,set}=n5D();$('n5Dv').textContent=`(≈ ${Math.abs(set).toFixed(1)}° ${set>=0?'E':'W'})`;
  let ok2=false,az=null;
  if(ok1){az=gridAz(N5.A,N5.B);const e=norm(N5.Bz-az);ok2=Math.abs(e)<=1.01;const flip=Math.abs(Math.abs(e)-180)<=4;
    $('n5St2').className='stat'+(ok2?' good':'');$('n5St2').innerHTML=ok2?`<span>Nordlinien parallel zum Gitter, N oben.</span>`:flip?`<span>Parallel, aber N zeigt nach unten: Ring um 180° drehen.</span>`:`<span>Noch ${Math.abs(Math.round(e))}° daneben. Ring ${e>0?'zurück (kleinere Zahl)':'weiter (grössere Zahl)'} drehen.</span>`}
  else{$('n5St2').className='stat';$('n5St2').innerHTML='<span>Zuerst A und B setzen.</span>'}
  $('st2').classList.toggle('done',ok2);$('st3').classList.toggle('done',ok2);
  $('n5St3').innerHTML=ok2?`Index: <b>${N5.Bz}°</b> (exakt ${az.toFixed(1)}°; der MC-2 löst 2° auf).`:'';
  n5Ov();n5Sim(ok2,az,gm,D);
}
function n5Sim(ok2,az,gm,D){
  const live=$('n5Live').checked&&SENS.got;if(live)N5.H=Math.round(heading())%360;
  $('n5H').value=N5.H;$('n5Ho').textContent=N5.H+'°';
  const B=N5.Bz,diff=norm(D-B+N5.H),al=Math.abs(diff)<=1;
  /* Kompass von oben: Gerät zeigt nach oben, Kapsel −B, Pfeil +D, Nadel −H */
  let t='';for(let d=0;d<360;d+=10){const q=d*Math.PI/180,r2=d%30?62:58;t+=`<line x1="${(66*Math.sin(q)).toFixed(1)}" y1="${(-66*Math.cos(q)).toFixed(1)}" x2="${(r2*Math.sin(q)).toFixed(1)}" y2="${(-r2*Math.cos(q)).toFixed(1)}" stroke="#1b1b1b"/>`}
  const L4=['N','E','S','W'].map((c,i)=>`<text x="0" y="-46" font-size="11" font-weight="700" text-anchor="middle" fill="#1b1b1b" font-family="Barlow" transform="rotate(${i*90})">${c}</text>`).join('');
  $('n5c').innerHTML=`<rect x="-72" y="-125" width="144" height="240" rx="10" fill="var(--plate)" stroke="var(--edge)"/><path d="M0 -120 L10 -102 L-10 -102Z" fill="#d42a20"/><rect x="-1.5" y="-98" width="3" height="12" fill="var(--ink)"/>
   <g transform="rotate(${-B})"><circle r="68" fill="#ebe5d4" stroke="#9c9585"/>${t}<circle r="42" fill="#f6f6f2"/>${L4}<path transform="rotate(${D})" d="M-7 22 V-22 L0 -32 L7 -22 V22Z" fill="none" stroke="#d42a20" stroke-width="2.5"/></g>
   <g transform="rotate(${-N5.H})"><path d="M-4 0 L0 -40 L4 0Z" fill="#d42a20"/><path d="M-4 0 L0 40 L4 0Z" fill="#2b2b2b"/></g><circle r="4" fill="#333"/>
   <text x="0" y="106" text-anchor="middle" font-size="12" fill="var(--ink)" font-family="Barlow">${B}° am Index</text>`;
  if(N5.walk){N5.walk.remove();N5.walk=null}
  const st=$('n5St4');
  if(!ok2){st.className='stat';st.innerHTML='<span>Zuerst die Marschrichtung auf der Karte bestimmen.</span>';$('n5St5').textContent='';return}
  if(!al){st.className='stat';st.innerHTML=`<span class="big">${Math.abs(Math.round(diff))}°</span><span>Nadel noch neben dem Nordpfeil. ${diff>0?'Nach links':'Nach rechts'} drehen.</span>`;$('n5St5').textContent='';return}
  const W=(B-D+gm+720)%360,dist=Math.hypot(N5.B[0]-N5.A[0],N5.B[1]-N5.A[1]),err=norm(W-az),lat=dist*Math.sin(err*Math.PI/180);
  const E=[N5.A[0]+dist*Math.sin(W*Math.PI/180),N5.A[1]+dist*Math.cos(W*Math.PI/180)],good=Math.abs(err)<=1.5;
  N5.walk=LF.layerGroup([LF.polyline([wgs(...N5.A),wgs(...E)],{color:good?'#0b3d0b':'#7a1010',weight:7,opacity:.85,interactive:false}),LF.polyline([wgs(...N5.A),wgs(...E)],{color:good?'#39ff14':'#ff4d4d',weight:4,dashArray:good?null:'8 6',interactive:false})]).addTo(N5.map);
  st.className='stat'+(good?' good':'');
  st.innerHTML=`<span class="big">${Math.round(Math.abs(lat))} m</span><span>${good?'Rot in Rot: Du gehst genau aufs Ziel zu.':`Rot in Rot, aber du landest ${Math.round(Math.abs(lat))} m ${lat>0?'rechts':'links'} vom Ziel.`}</span>`;
  const f1=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(1)+'°',cR=norm(B-az),cA=diff,cD=gm-D;
  $('n5St5').innerHTML=`<table class="kv" style="margin-top:6px"><thead><tr><th>Fehlerquelle</th><th>Beitrag</th></tr></thead><tbody>
   <tr><td>Ring auf der Karte (2°-Teilung)</td><td>${f1(cR)}</td></tr>
   <tr><td>Deklination nicht ausgeglichen</td><td>${f1(cD)}</td></tr><tr class="hl4"><td>Gesamt (Gitterrichtung ${W.toFixed(1)}° statt ${az.toFixed(1)}°)</td><td>${f1(err)}</td></tr></tbody></table>
   ${D===0?`Ohne Korrektur weist die Nadel ${gm.toFixed(1)}° neben Gitternord; dieser Fehler ist systematisch und wächst mit der Strecke.`:'Die eingestellte Korrektur gleicht die Abweichung zwischen Gitter- und Magnetnord bis auf die Rundung aus.'} Angenommen ist, dass die Nadel genau im Nordpfeil liegt. Der MC-2 ist auf etwa 2° genau. Die Linie auf der Karte zeigt deinen Weg.`;
}
$('n5B').addEventListener('input',e=>{N5.Bz=+e.target.value;n5Draw()});
document.querySelectorAll('[data-n5b]').forEach(b=>b.addEventListener('click',()=>{N5.Bz=((N5.Bz+ +b.dataset.n5b)%360+360)%360;n5Draw()}));
$('n5H').addEventListener('input',e=>{$('n5Live').checked=false;N5.H=+e.target.value;n5Draw()});
document.querySelectorAll('[data-n5h]').forEach(b=>b.addEventListener('click',()=>{$('n5Live').checked=false;N5.H=((N5.H+ +b.dataset.n5h)%360+360)%360;n5Draw()}));
document.querySelectorAll('input[name=n5d]').forEach(r=>r.addEventListener('change',n5Draw));
$('n5Live').addEventListener('change',()=>{if($('n5Live').checked&&!SENS.got){$('n5St5').textContent='Zuerst in Modul 1 › Live mit iPhone die Sensoren aktivieren.';$('n5Live').checked=false}n5Draw()});
zoomButtons('n5Zin','n5Zout',()=>N5.map);
homeButton('n5Home',()=>N5.map,1);
$('n5Rand').addEventListener('click',n5Rand);$('n5Clr').addEventListener('click',n5Clear);
