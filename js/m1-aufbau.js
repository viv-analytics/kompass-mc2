/* Modul 1: Aufbau des MC-2 */
const CX=200,CY=540,RED='#d42a20',INK='#1b1b1b';
const P=[
{id:'nadel',n:1,name:'Magnetnadel',fn:'Die rote Spitze zeigt nach magnetisch Nord. Die Nadel schwimmt in Flüssigkeit und kommt dadurch schnell zur Ruhe.',dev:'Rote Hälfte mit hellem Leuchtstreifen. Kompass waagrecht halten, sonst klemmt die Nadel.',mod:[2,5,6]},
{id:'pfeil',n:2,name:'Marschrichtungspfeil',fn:'Zeigt auf der Karte vom Start zum Ziel und im Gelände in die Gehrichtung.',dev:'Rotes Dreieck vorne auf der Grundplatte. Die Visierlinie läuft von hier zum Ableseindex.',mod:[5,6]},
{id:'platte',n:3,name:'Grundplatte mit Linealen',fn:'Gerade Kanten zum Verbinden von Punkten auf der Karte. Lineal in cm (links) und in Zoll (rechts).',dev:'Transparent, damit die Karte darunter sichtbar bleibt. Die Gummipunkte in den Ecken verhindern das Rutschen auf der Karte.',mod:[2,3,5]},
{id:'ring',n:4,name:'Drehring mit Gradeinteilung',fn:'360°-Skala als Winkelmesser. Ein Strich = 2°, Zahlen alle 20°. Die Buchstaben am schwarzen Ring sind englisch: E = Ost, W = West.',dev:'Zähle die Striche zwischen 20 und 40: zehn Abstände, also 2° pro Strich.',mod:[4,5,6,7]},
{id:'kapsel',n:5,name:'Drehbare Kapsel',fn:'Flüssigkeitsgefüllte Dose, dreht zusammen mit dem Ring. Darin liegen Nadel, Nordlinien, Nordpfeil und Klinometer.',dev:'Kleine Luftbläschen durch Kälte oder Höhe sind unkritisch.',mod:[2,5]},
{id:'index',n:6,name:'Ableseindex',fn:'Die Marke oben am Ring. Hier liest du die eingestellte Richtung (Azimut) in Grad ab.',dev:'Schwarzer Strich direkt unter dem Spiegelscharnier.',mod:[5,6,7]},
{id:'linien',n:7,name:'Nordlinien',fn:'Rote Parallelen in der Kapsel. Auf der Karte legst du sie parallel zu den Nord-Süd-Linien.',dev:'Auf der Schweizer Landeskarte sind das die Koordinatenlinien (Gitternord, LV95), keine Meridiane. Der Unterschied ist klein; Modul 4 erklärt ihn.',mod:[2,4,5]},
{id:'nordpfeil',n:8,name:'Nordpfeil (Orientierungspfeil)',fn:'Rot umrandeter Pfeil in der Kapsel. Liegt die Nadel genau darin («Rot in Rot»), ist der Kompass eingenordet und am Index steht die Marschrichtung.',dev:'Wird mit der Deklinationseinstellung um einige Grad gegenüber N verdreht.',mod:[2,4,5,6]},
{id:'klino',n:9,name:'Klinometer',fn:'Schwarzer Pendelzeiger mit roter Skala 0–90°. Misst die Neigung, wenn das Gerät hochkant gehalten wird.',dev:'Ring so drehen, dass 270° (W) am Index steht, und den Kompass auf die Seite kippen, Deklinationsskala nach unten: Der Zeiger pendelt auf 0. Mehr in Modul 9.',mod:[9]},
{id:'mittellinie',n:10,name:'Visierlinie im Spiegel',fn:'Hilfslinie: Im Spiegel muss sie durch die Kapselmitte laufen, dann hältst du den Kompass gerade.',dev:'Deckel auf etwa 45° öffnen und auf Augenhöhe halten.',mod:[6,7]},
{id:'visier',n:11,name:'Kimme, Spiegel, Visierloch',fn:'Mit der Kimme oben am Deckel zielst du auf ein Objekt und siehst im Spiegel gleichzeitig Nadel und Ring. Der Spiegel dient auch als Signalspiegel.',dev:'Kerbe am oberen Deckelrand, Aussparung unten am Spiegel.',mod:[6,7,8]},
{id:'romer',n:12,name:'Planzeiger 1:25 000 / 1:50 000',fn:'Winkelskala unten rechts. Derselbe Strich bedeutet 250 m bei 1:25 000 und 500 m bei 1:50 000. Damit misst du Distanzen und liest Koordinaten ab.',dev:'Beschriftet mit «0.25 km 1:25000» und «0.5 km 1:50000».',mod:[3,7]},
{id:'dekl',n:13,name:'Deklinationskorrektur',fn:'Verstellt den Winkel zwischen Nordpfeil und Nordlinien. So zeigt der Index direkt die Kartenrichtung, obwohl die Nadel nach magnetisch Nord zeigt. Abgelesen wird am Ende des Nordpfeils auf der roten Skala unten in der Kapsel: Dieselbe Skala dient auch als Klinometerskala (0 bis 90° nach E und W, alle 20° beschriftet).',dev:'Kompass umdrehen, den kleinen Schlüssel von der Kordel in die Stellschraube stecken und drehen, bis die Anzeige auf dem gewünschten Wert steht (E DECL = Ost, W DECL = West, 2°-Schritte). Den Wert für deinen Ort berechnet Modul 4.',mod:[4]},
{id:'lupe',n:14,name:'Lupe',fn:'Vergrössert kleine Kartendetails wie Höhenzahlen und Flurnamen.',dev:'Runde Linse links unten auf der Grundplatte.',mod:[2,7]},
{id:'leucht',n:15,name:'Leuchtmarken',fn:'Nachleuchtende Punkte an Index, Nordpfeil und Nadel für die Orientierung in der Dämmerung.',dev:'Vorher kurz mit einer Lampe anleuchten, dann leuchten sie eine Weile nach.',mod:[5]}
];
const byId=Object.fromEntries(P.map(p=>[p.id,p]));
let S={B:120,H:40,D:0,sel:null,mode:'ex',seen:[],best:0,T:135};
try{const v=JSON.parse(localStorage.getItem('mc2-m1')||'{}');if(Array.isArray(v.seen))S.seen=v.seen.filter(x=>byId[x]);if(typeof v.best==='number')S.best=v.best}catch(e){}
const save=()=>{try{localStorage.setItem('mc2-m1',JSON.stringify({seen:S.seen,best:S.best}))}catch(e){}};
const rot=(x,y,a)=>{a*=Math.PI/180;return[CX+x*Math.cos(a)-y*Math.sin(a),CY+x*Math.sin(a)+y*Math.cos(a)]};
const pol=(r,a)=>rot(0,-r,a);
const f=n=>n.toFixed(1);

/* ---------- Zeichnung ---------- */
let s=`<defs><linearGradient id="mir" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c5cfd4"/><stop offset=".45" stop-color="#eef2f4"/><stop offset="1" stop-color="#aab6bc"/></linearGradient></defs>`;
s+=`<g data-p="visier"><rect x="75" y="28" width="250" height="302" rx="14" fill="var(--plate)" stroke="var(--edge)" stroke-width="1.5"/><rect x="92" y="62" width="216" height="232" rx="4" fill="url(#mir)" stroke="#8d9aa0"/><path d="M186 28 L200 46 L214 28" fill="var(--bg)" stroke="var(--edge)" stroke-width="1.5"/><path d="M176 294 A24 24 0 0 1 224 294 Z" fill="var(--bg)" stroke="#8d9aa0"/></g>`;
s+=`<g data-p="mittellinie"><line x1="200" y1="50" x2="200" y2="290" stroke="${INK}" stroke-width="1.3"/><line x1="200" y1="50" x2="200" y2="290" stroke="transparent" stroke-width="16"/></g>`;
s+=[96,186,276].map(x=>`<rect x="${x}" y="330" width="28" height="22" rx="3" fill="var(--edge)" opacity=".55"/>`).join('');
/* Grundplatte */
s+=`<g data-p="platte"><rect x="40" y="350" width="320" height="545" rx="16" fill="var(--plate)" stroke="var(--edge)" stroke-width="1.5"/>`;
for(let mm=0;mm<=100;mm++){const y=360+mm*5,l=mm%10?mm%5?5:8:13;s+=`<line x1="40" x2="${40+l}" y1="${y}" y2="${y}" stroke="${RED}" stroke-width=".8"/>`;if(mm%10===0&&mm&&mm<100)s+=`<text x="58" y="${y+3}" font-size="9" fill="${RED}" font-family="Barlow">${mm/10}</text>`}
s+=`<text x="47" y="885" font-size="11" font-weight="600" fill="${RED}" font-family="Barlow">cm</text>`;
for(let i=0;i<=32;i++){const y=360+i*15.875,l=i%8===0?13:i%4===0?9:i%2===0?7:4;s+=`<line x1="${360-l}" x2="360" y1="${y}" y2="${y}" stroke="${RED}" stroke-width=".8"/>`;if(i%8===0&&i)s+=`<text x="337" y="${y+3}" font-size="9" fill="${RED}" font-family="Barlow">${i/8}</text>`}
s+=`<text x="340" y="885" font-size="11" font-weight="600" fill="${RED}" font-family="Barlow">in</text>`;
[[60,372],[340,372]].forEach(([x,y])=>s+=`<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="var(--edge)" opacity=".6"/>`);
s+=`</g>`;
/* Planzeiger */
s+=`<g data-p="romer"><path d="M120 850 H320 V650" fill="none" stroke="${RED}" stroke-width="1.2"/>`;
for(let i=0;i<=20;i++){const l=i%5?5:10;s+=`<line x1="${320-i*10}" x2="${320-i*10}" y1="850" y2="${850-l}" stroke="${RED}"/><line x1="320" x2="${320-l}" y1="${850-i*10}" y2="${850-i*10}" stroke="${RED}"/>`}
[1,2,3,4].forEach(k=>{const x=320-k*50;s+=`<text x="${x}" y="837" font-size="8" fill="${RED}" text-anchor="middle" font-family="Barlow">${k*0.5}</text><text x="${x}" y="863" font-size="8" fill="${RED}" text-anchor="middle" font-family="Barlow">${k*0.25}</text>`});
s+=`<text x="108" y="837" font-size="8" fill="${RED}" text-anchor="end" font-family="Barlow">km 1:50 000</text><text x="108" y="863" font-size="8" fill="${RED}" text-anchor="end" font-family="Barlow">km 1:25 000</text><rect x="66" y="826" width="264" height="44" fill="transparent"/><rect x="300" y="640" width="30" height="230" fill="transparent"/></g>`;
s+=`<g data-p="lupe"><circle cx="105" cy="735" r="30" fill="rgba(255,255,255,.28)" stroke="var(--edge)" stroke-width="1.5"/><path d="M86 722 A22 22 0 0 1 112 712" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/></g>`;
s+=`<path data-p="pfeil" d="M200 748 L224 792 L176 792 Z" fill="${RED}"/>`;
s+=`<g data-p="index"><rect x="197.5" y="380" width="5" height="17" fill="${INK}"/><rect x="185" y="372" width="30" height="30" fill="transparent"/></g>`;
s+=`<circle data-p="leucht" cx="200" cy="371" r="3.2" fill="#dff0b8" stroke="#9fb27a" stroke-width=".6"/>`;
/* Kapsel und Ring (drehen zusammen) */
let c=`<g data-p="ring"><circle cx="${CX}" cy="${CY}" r="141" fill="#ebe5d4" stroke="#9c9585"/>`;
for(let d=0;d<360;d+=2){const[x1,y1]=pol(141,d),[x2,y2]=pol(d%10?136:131,d);c+=`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${INK}" stroke-width="${d%10?.6:1}"/>`}
for(let d=20;d<360;d+=20)c+=`<text x="${CX}" y="${CY-122}" font-size="9.5" text-anchor="middle" fill="${INK}" font-family="Barlow" transform="rotate(${d} ${CX} ${CY})">${d}</text>`;
c+=`<circle cx="${CX}" cy="${CY}" r="119" fill="#1d1d1d"/>`;
['N','NE','E','SE','S','SW','W','NW'].forEach((t,i)=>c+=`<text x="${CX}" y="${CY-106}" font-size="${i%2?9:12}" font-weight="700" text-anchor="middle" fill="#f2f2ee" font-family="Barlow" transform="rotate(${i*45} ${CX} ${CY})">${t}</text>`);
c+=`</g><circle data-p="kapsel" cx="${CX}" cy="${CY}" r="102" fill="#f6f6f2" stroke="#2a2a2a" stroke-width="3"/>`;
c+=`<g data-p="linien">`;[-58,-30,30,58].forEach(x=>{const h=Math.sqrt(96*96-x*x);c+=`<line x1="${CX+x}" x2="${CX+x}" y1="${f(CY-h)}" y2="${f(CY+h)}" stroke="${RED}" stroke-width="1.3"/><line x1="${CX+x}" x2="${CX+x}" y1="${f(CY-h)}" y2="${f(CY+h)}" stroke="transparent" stroke-width="10"/>`});c+=`</g>`;
c+=`<g data-p="klino">`;for(let d=90;d<=270;d+=2){const[x1,y1]=pol(99,d),[x2,y2]=pol(d%10?95:91,d);c+=`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${RED}" stroke-width=".7"/>`}
[20,40,60,80].forEach(v=>[180-v,180+v].forEach(a=>{const[x,y]=pol(84,a);c+=`<text x="${f(x)}" y="${f(y+3)}" font-size="7.5" text-anchor="middle" fill="${RED}" font-family="Barlow">${v}</text>`}));
c+=`<line x1="${CX}" y1="${CY-14}" x2="${CX}" y2="${CY+86}" stroke="${INK}" stroke-width="2"/><path d="M${CX-5} ${CY+76} L${CX} ${CY+90} L${CX+5} ${CY+76}Z" fill="${INK}"/><line x1="${CX}" y1="${CY}" x2="${CX}" y2="${CY+86}" stroke="transparent" stroke-width="12"/></g>`;
c+=`<g data-p="dekl"><text x="${CX+44}" y="${CY+22}" font-size="6.5" font-weight="700" text-anchor="middle" fill="${RED}" font-family="Barlow">W DECL</text><text x="${CX-44}" y="${CY+22}" font-size="6.5" font-weight="700" text-anchor="middle" fill="${RED}" font-family="Barlow">E DECL</text><rect x="${CX+30}" y="${CY+13}" width="28" height="12" fill="transparent"/><rect x="${CX-58}" y="${CY+13}" width="28" height="12" fill="transparent"/></g>`;
c+=`<g id="arw"><path data-p="nordpfeil" d="M${CX-11} ${CY+28} V${CY-60} L${CX} ${CY-80} L${CX+11} ${CY-60} V${CY+28} Z" fill="rgba(212,42,32,.06)" stroke="${RED}" stroke-width="3" stroke-linejoin="round"/><g data-p="dekl"><line x1="${CX}" y1="${CY+28}" x2="${CX}" y2="${CY+97}" stroke="${RED}" stroke-width="1.1" stroke-dasharray="3 2"/><path d="M${CX-3} ${CY+90} L${CX} ${CY+99} L${CX+3} ${CY+90}Z" fill="${RED}"/></g>`;
[-22,22].forEach(x=>c+=`<circle data-p="leucht" cx="${CX+x}" cy="${CY+30}" r="4" fill="#dff0b8" stroke="#9fb27a" stroke-width=".6"/>`);c+=`</g>`;
s+=`<g id="cap">${c}</g>`;
s+=`<g id="ndl" data-p="nadel"><path d="M${CX-5.5} ${CY} L${CX} ${CY-88} L${CX+5.5} ${CY}Z" fill="${RED}"/><line x1="${CX}" y1="${CY-34}" x2="${CX}" y2="${CY-70}" stroke="#eef6dc" stroke-width="2.2"/><path d="M${CX-5.5} ${CY} L${CX} ${CY+88} L${CX+5.5} ${CY}Z" fill="#2b2b2b"/><path d="M${CX-8} ${CY} L${CX} ${CY-92} L${CX+8} ${CY} L${CX} ${CY+92}Z" fill="transparent"/></g>`;
s+=`<circle cx="${CX}" cy="${CY}" r="7" fill="#333" stroke="#b9a46a" stroke-width="2" pointer-events="none"/>`;
s+=`<g id="hs">${P.map(p=>`<g class="hs" data-h="${p.id}" id="h-${p.id}"><circle r="11"/><text y="4">${p.n}</text></g>`).join('')}</g>`;
const sv=$('sv');sv.innerHTML=s;

/* Positionen der Nummern */
const fixed={platte:[82,872],pfeil:[244,772],romer:[296,800],index:[226,388],mittellinie:[216,170],visier:[230,46],lupe:[105,735],kapsel:pol(82,-128),leucht:[172,371]};
function hpos(id){
  if(fixed[id])return fixed[id];
  if(id==='ring')return pol(131,-52);
  if(id==='nadel')return rot(0,-72,-S.H);
  if(id==='nordpfeil')return rot(...rot(0,-46,S.D).map((v,i)=>v-(i?CY:CX)),-S.B);
  if(id==='linien')return rot(-58,-30,-S.B);
  if(id==='klino')return rot(0,58,-S.B);
  if(id==='dekl')return rot(44,40,-S.B);
}

/* ---------- Anzeige ---------- */
function draw(){
  $('cap').setAttribute('transform',`rotate(${-S.B} ${CX} ${CY})`);
  $('arw').setAttribute('transform',`rotate(${S.D} ${CX} ${CY})`);
  $('ndl').setAttribute('transform',`rotate(${-S.H} ${CX} ${CY})`);
  P.forEach(p=>{const[x,y]=hpos(p.id),g=$('h-'+p.id);g.setAttribute('transform',`translate(${f(x)} ${f(y)})`);g.classList.toggle('on',S.sel===p.id)});
  document.querySelectorAll('#sv [data-p]').forEach(el=>el.classList.toggle('hl',S.mode==='ex'&&el.dataset.p===S.sel));
  $('rB').value=S.B;$('rH').value=S.H;$('rD').value=S.D;
  $('oB').textContent=S.B+'°';$('oH').textContent=S.H+'° magn.';$('oD').textContent=S.D===0?'0°':(Math.abs(S.D)+'° '+(S.D>0?'Ost':'West'));
  const diff=norm(S.D-S.B+S.H),al=Math.abs(diff)<=2;
  const st=$('st');st.classList.toggle('good',al);
  st.innerHTML=`<span class="big">${S.B}°</span><span>${al?'Eingenordet: Rot liegt in Rot. Der Marschrichtungspfeil zeigt jetzt auf '+S.B+'°.':'Nadel liegt '+Math.abs(Math.round(diff))+'° neben dem Nordpfeil. '+(diff>0?'Gerät nach links':'Gerät nach rechts')+' drehen.'}</span>`;
  const done=al&&Math.abs(norm(S.B-S.T))<=1;
  $('task').innerHTML=done?`<span style="color:var(--ok);font-weight:600">Geschafft. Du gehst jetzt Richtung ${S.T}°.</span>`:`Geh in Richtung <b>${S.T}°</b>: zuerst den Ring auf ${S.T}° stellen, dann das Gerät drehen, bis Rot in Rot liegt.`;
  info();parts();
}
function info(){
  const p=byId[S.sel];
  $('info').innerHTML=p?`<h2><span class="nr">${p.n}</span>${p.name}</h2>${p.n>11?'<div class="note" style="margin-top:6px">MC-2-Merkmal, nicht in der Anleitungsgrafik</div>':''}<dl><dt>Funktion</dt><dd>${p.fn}</dd><dt>Am Gerät prüfen</dt><dd>${p.dev}</dd><dt>Gebraucht in</dt><dd>${p.mod.map(m=>`<span class="tag">${m} ${MODS[m-1]}</span>`).join('')}</dd></dl>`
  :`<h2>Tippe auf ein Teil</h2><p style="margin:8px 0 0;color:var(--mut)">Jede Nummer und jedes Teil im Bild ist anwählbar. Dreh am Ring und am Gerät und beobachte, was sich mitbewegt: Ring, Nordlinien, Nordpfeil und Klinometer drehen zusammen, die Nadel zeigt immer nach Norden.</p>`;
}
function parts(){
  $('parts').innerHTML=P.map(p=>`<li><button data-sel="${p.id}" class="${S.seen.includes(p.id)?'seen':''}"><span>${p.n}</span>${p.name}</button></li>`).join('');
  $('prog').textContent=`${S.seen.length} von ${P.length} Teilen erkundet`;
  $('progBar').style.width=(S.seen.length/P.length*100)+'%';
}
function select(id){if(!byId[id])return;S.sel=id;if(!S.seen.includes(id)){S.seen.push(id);save()}draw()}

/* ---------- Quiz ---------- */
let Q=null;
function qShow(){
  $('qBest').textContent=S.best?`Bestes Ergebnis: ${S.best} von 10`:'';
  if(!Q){$('qCount').textContent='10 Fragen';$('qPrompt').textContent='Findest du alle Teile?';$('qGo').hidden=false;$('qGo').textContent='Quiz starten';return}
  if(Q.i>=Q.list.length){$('qCount').textContent='Fertig';$('qPrompt').textContent=`${Q.score} von 10 richtig`;$('qGo').hidden=false;$('qGo').textContent='Nochmals';return}
  $('qGo').hidden=true;$('qCount').textContent=`Frage ${Q.i+1} von 10 · ${Q.score} richtig`;$('qPrompt').textContent=`Tippe auf: ${byId[Q.list[Q.i]].name}`;
}
function qStart(){const l=P.map(p=>p.id).sort(()=>Math.random()-.5).slice(0,10);Q={list:l,i:0,score:0,lock:false};$('qFb').textContent='';$('qFb').className='fb';qShow()}
function qAnswer(id){
  if(!Q||Q.lock||Q.i>=Q.list.length)return;
  const t=Q.list[Q.i],ok=id===t;Q.lock=true;if(ok)Q.score++;
  $('qFb').className='fb '+(ok?'ok':'no');$('qFb').textContent=ok?'Richtig.':`Nicht ganz: Das war «${byId[id].name}».`;
  document.querySelectorAll(`#sv [data-p="${t}"]`).forEach(el=>el.classList.add('hl'));
  setTimeout(()=>{document.querySelectorAll('#sv .hl').forEach(el=>el.classList.remove('hl'));Q.i++;Q.lock=false;$('qFb').textContent='';if(Q.i>=Q.list.length&&Q.score>S.best){S.best=Q.score;save()}qShow()},ok?800:1600);
}
function setMode(m){S.mode=m;document.body.classList.toggle('quiz',m==='qz');[['tEx','ex'],['tQz','qz'],['tLv','lv']].forEach(([b,k])=>$(b).setAttribute('aria-pressed',m===k));$('exPane').hidden=m!=='ex';$('qzPane').hidden=m!=='qz';$('lvPane').hidden=m!=='lv';if(m==='qz'){Q=null;qShow()}draw()}

/* ---------- Ereignisse ---------- */
sv.addEventListener('click',e=>{const t=e.target.closest('[data-h],[data-p]');if(!t)return;const id=t.dataset.h||t.dataset.p;S.mode==='qz'?qAnswer(id):select(id)});
$('parts').addEventListener('click',e=>{const b=e.target.closest('[data-sel]');if(b)select(b.dataset.sel)});
const clampB=v=>((Math.round(v/2)*2)%360+360)%360;
$('rB').addEventListener('input',e=>{S.B=clampB(+e.target.value);draw()});
$('rH').addEventListener('input',e=>{S.H=+e.target.value;draw()});
$('rD').addEventListener('input',e=>{S.D=+e.target.value;draw()});
document.querySelectorAll('[data-d]').forEach(b=>b.addEventListener('click',()=>{const[k,v]=b.dataset.d.split(',');if(k==='B')S.B=clampB(S.B+ +v);else S.H=((S.H+ +v)%360+360)%360;draw()}));
$('newTask').addEventListener('click',()=>{S.T=5*(2+Math.floor(Math.random()*68));draw()});
$('tEx').addEventListener('click',()=>setMode('ex'));$('tLv').addEventListener('click',()=>setMode('lv'));$('tQz').addEventListener('click',()=>setMode('qz'));
$('qGo').addEventListener('click',qStart);
