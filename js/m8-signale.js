/* ---------- Modul 8: Signale mit dem Spiegel ---------- */
const S8={sun:0,tgt:0,a:90,blink:null,flashes:0,timer:null,t0:0,mode:null,ac:null,lastSig:-1};
function s8New(){let k=0;do{S8.sun=Math.random()*360;S8.tgt=Math.random()*360;k++}while((Math.abs(norm(S8.sun-S8.tgt))<35||Math.abs(norm(S8.sun-S8.tgt))>160)&&k<100);
  S8.a=Math.round(Math.random()*180*2)/2%180;S8.flashes=0;s8Draw()}
const s8Ref=a=>{/* Reflexion: Spiegelnormale in Richtung a bzw. a+180; Licht kommt aus Richtung sun */
  const n=[Math.sin(a*Math.PI/180),Math.cos(a*Math.PI/180)],s=[Math.sin(S8.sun*Math.PI/180),Math.cos(S8.sun*Math.PI/180)],d=[-s[0],-s[1]],k=d[0]*n[0]+d[1]*n[1],r=[d[0]-2*k*n[0],d[1]-2*k*n[1]];
  return(Math.atan2(r[0],r[1])*180/Math.PI+360)%360};
function s8Draw(off=0){
  const a=S8.a+off,beam=s8Ref(a),err=norm(beam-S8.tgt),hit=Math.abs(err)<=1.5,C=[200,175],P=(az,r)=>[C[0]+r*Math.sin(az*Math.PI/180),C[1]-r*Math.cos(az*Math.PI/180)];
  const[sx,sy]=P(S8.sun,145),[tx,ty]=P(S8.tgt,140),[bx,by]=P(beam,150),[f1x,f1y]=P(S8.tgt-6,60),[f2x,f2y]=P(S8.tgt+6,60),[fcx,fcy]=P(S8.tgt,44);
  const m1=P(a+90,22),m2=P(a-90,22);
  $('s8f').innerHTML=`<circle cx="${C[0]}" cy="${C[1]}" r="150" fill="none" stroke="var(--line)" stroke-dasharray="2 5"/>
   <line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${C[0]}" y2="${C[1]}" stroke="#e0a800" stroke-width="2" stroke-dasharray="5 4"/>
   <g transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)})"><circle r="13" fill="#f4c20d"/>${[0,45,90,135,180,225,270,315].map(q=>`<line x1="${(17*Math.sin(q*Math.PI/180)).toFixed(1)}" y1="${(-17*Math.cos(q*Math.PI/180)).toFixed(1)}" x2="${(24*Math.sin(q*Math.PI/180)).toFixed(1)}" y2="${(-24*Math.cos(q*Math.PI/180)).toFixed(1)}" stroke="#f4c20d" stroke-width="2.5"/>`).join('')}</g>
   <line x1="${C[0]}" y1="${C[1]}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${hit?'#39ff14':'#f4c20d'}" stroke-width="${hit?5:3}" opacity=".9"/>
   <g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)})"><rect x="-12" y="-9" width="24" height="18" fill="var(--ink)"/><path d="M-15 -9 L0 -22 L15 -9Z" fill="var(--ink)"/>${hit?'<circle r="26" fill="none" stroke="#39ff14" stroke-width="3"/>':''}</g>
   <line x1="${C[0]}" y1="${C[1]}" x2="${f1x.toFixed(1)}" y2="${f1y.toFixed(1)}" stroke="#c58b6a" stroke-width="5" stroke-linecap="round"/><line x1="${C[0]}" y1="${C[1]}" x2="${f2x.toFixed(1)}" y2="${f2y.toFixed(1)}" stroke="#c58b6a" stroke-width="5" stroke-linecap="round"/>
   ${hit?`<circle cx="${fcx.toFixed(1)}" cy="${fcy.toFixed(1)}" r="7" fill="#fff59d" stroke="#e0a800"/>`:''}
   <line x1="${m1[0].toFixed(1)}" y1="${m1[1].toFixed(1)}" x2="${m2[0].toFixed(1)}" y2="${m2[1].toFixed(1)}" stroke="#8d9aa0" stroke-width="6" stroke-linecap="round"/>
   <circle cx="${C[0]}" cy="${C[1]}" r="5" fill="var(--ink)"/>
   <text x="${sx.toFixed(1)}" y="${(sy+38).toFixed(1)}" text-anchor="middle" font-size="12" fill="var(--mut)" font-family="Barlow">Sonne</text>
   <text x="${tx.toFixed(1)}" y="${(ty+26).toFixed(1)}" text-anchor="middle" font-size="12" fill="var(--ink)" font-family="Barlow">Ziel</text>`;
  $('s8a').value=S8.a;$('s8ao').textContent=S8.a.toFixed(1)+'°';
  const st=$('s8St');st.className='stat'+(hit?' good':'');
  st.innerHTML=hit?`<span>Licht auf den Fingern: Das Ziel sieht dich.${S8.flashes?` Blitze: ${S8.flashes}`:''}</span>`:`<span>Lichtfleck ${Math.abs(err).toFixed(1)}° ${err>0?'rechts':'links'} vom Ziel.</span>`;
  return hit;
}
function s8BlinkRun(){if(S8.blink)return;let t=0,was=false;S8.flashes=0;
  S8.blink=setInterval(()=>{t++;const off=2.5*Math.sin(t/3);const h=s8Draw(off);if(h&&!was)S8.flashes++;was=h;if(t>60){clearInterval(S8.blink);S8.blink=null;s8Draw()}},50)}
/* Notsignal-Trainer */
function s8Beep(){if(!$('s8Snd').checked)return;try{S8.ac=S8.ac||new (window.AudioContext||window.webkitAudioContext)();const o=S8.ac.createOscillator(),g=S8.ac.createGain();o.frequency.value=2800;g.gain.value=.25;o.connect(g);g.connect(S8.ac.destination);o.start();o.stop(S8.ac.currentTime+.6)}catch(e){}}
function s8Flash(){const L=$('s8Lamp');if($('s8Full').checked){L.hidden=false;requestAnimationFrame(()=>L.classList.add('on'));setTimeout(()=>{L.classList.remove('on');setTimeout(()=>{L.hidden=true},120)},900)}
  const T=$('s8T');T.classList.add('good');setTimeout(()=>T.classList.remove('good'),900);s8Beep()}
function s8Tl(){
  const per=S8.mode==='ans'?20:10,n=S8.mode==='ans'?3:6,W=380,x0=10,sx=W/120,el=S8.timer?((Date.now()-S8.t0)/1000)%120:-1;
  let t=`<line x1="${x0}" y1="40" x2="${x0+W}" y2="40" stroke="var(--line)" stroke-width="2"/><rect x="${x0+60*sx}" y="30" width="${60*sx}" height="20" fill="var(--line)" opacity=".5"/><text x="${x0+90*sx}" y="44" text-anchor="middle" font-size="11" fill="var(--mut)" font-family="Barlow">Pause</text>`;
  for(let i=0;i<n;i++){const x=x0+i*per*sx;t+=`<rect x="${(x-3).toFixed(1)}" y="26" width="6" height="28" rx="2" fill="${S8.mode?'var(--acc)':'var(--mut)'}"/>`}
  [0,30,60,90,120].forEach(v=>t+=`<text x="${x0+v*sx}" y="66" text-anchor="middle" font-size="10" fill="var(--mut)" font-family="Barlow">${v} s</text>`);
  t+=`<text x="${x0}" y="16" font-size="11" fill="var(--ink)" font-family="Barlow">${S8.mode==='ans'?'Antwort: alle 20 s, 3× pro Minute':'Notsignal: alle 10 s, 6× pro Minute'}</text>`;
  if(el>=0)t+=`<line x1="${(x0+el*sx).toFixed(1)}" y1="22" x2="${(x0+el*sx).toFixed(1)}" y2="58" stroke="var(--ink)" stroke-width="2"/>`;
  $('s8tl').innerHTML=t;
}
function s8Start(mode){s8Stop();S8.mode=mode;S8.t0=Date.now();S8.lastSig=-1;$('s8Stop').disabled=false;
  try{S8.ac=S8.ac||new (window.AudioContext||window.webkitAudioContext)();S8.ac.resume&&S8.ac.resume()}catch(e){}
  S8.timer=setInterval(s8Tick,200);s8Tick()}
function s8Tick(){const per=S8.mode==='ans'?20:10,n=S8.mode==='ans'?3:6,el=(Date.now()-S8.t0)/1000,cyc=el%120,k=Math.floor(cyc/per);
  const sig=Math.floor(el/120)*10+k;
  if(cyc<60&&k<n&&sig!==S8.lastSig){S8.lastSig=sig;s8Flash()}
  const nextIn=cyc<60&&k<n-1?per-(cyc%per):120-cyc;
  $('s8T').innerHTML=`<span class="big">${Math.ceil(nextIn)} s</span><span>${cyc<60?`Zeichen ${Math.min(k+1,n)} von ${n}. Nächstes in ${Math.ceil(nextIn)} s.`:`Pause: auf Antwort achten. Nächste Runde in ${Math.ceil(nextIn)} s.`}</span>`;s8Tl()}
function s8Stop(){if(S8.timer)clearInterval(S8.timer);S8.timer=null;S8.mode=S8.mode||null;$('s8Stop').disabled=true;$('s8T').innerHTML='<span>Bereit.</span>';const L=$('s8Lamp');L.classList.remove('on');L.hidden=true;s8Tl()}
$('s8a').addEventListener('input',e=>{S8.a=+e.target.value;s8Draw()});
document.querySelectorAll('[data-s8a]').forEach(b=>b.addEventListener('click',()=>{S8.a=((S8.a+ +b.dataset.s8a)%180+180)%180;s8Draw()}));
$('s8Blink').addEventListener('click',s8BlinkRun);$('s8New').addEventListener('click',s8New);
$('s8Sos').addEventListener('click',()=>s8Start('sos'));$('s8Ans').addEventListener('click',()=>s8Start('ans'));$('s8Stop').addEventListener('click',()=>{S8.mode=null;s8Stop()});
s8New();s8Tl();
