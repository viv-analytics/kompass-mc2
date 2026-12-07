/* ---------- Live-Sensoren ---------- */
const SENS={got:false,hx:0,hy:0,n:0,acc:null,beta:null,gamma:null,samples:null,raf:0,held:null,geo:null,cmp:[]};
try{const v=JSON.parse(localStorage.getItem('mc2-cmp')||'[]');if(Array.isArray(v))SENS.cmp=v.filter(r=>typeof r.m==='number'&&typeof r.i==='number').slice(-30)}catch(e){}
const heading=()=>deg(Math.atan2(SENS.hy,SENS.hx));
function onOri(e){
  let h=null;
  if(typeof e.webkitCompassHeading==='number'&&!isNaN(e.webkitCompassHeading)){h=e.webkitCompassHeading;SENS.acc=e.webkitCompassAccuracy}
  else if(e.absolute&&typeof e.alpha==='number'){h=(360-e.alpha)%360}
  if(typeof e.beta==='number'){SENS.beta=e.beta;SENS.gamma=e.gamma}
  if(h!==null){SENS.got=true;const r=h*Math.PI/180,k=SENS.n<5?1:.18;SENS.n++;SENS.hx=SENS.hx*(1-k)+Math.cos(r)*k;SENS.hy=SENS.hy*(1-k)+Math.sin(r)*k;if(SENS.samples)SENS.samples.push(r)}
  if(!SENS.raf)SENS.raf=requestAnimationFrame(liveDraw);
}
function tilt(){if(SENS.beta===null)return null;const b=SENS.beta*Math.PI/180,g=SENS.gamma*Math.PI/180;return Math.acos(Math.max(-1,Math.min(1,Math.cos(b)*Math.cos(g))))*180/Math.PI}
function liveDraw(){
  SENS.raf=0;if(typeof m2Live==='function')m2Live();if(typeof h9Tilt==='function'&&!$('m9').hidden)h9Tilt();if($('n5Live')&&$('n5Live').checked&&!$('m5').hidden)n5Draw();if($('p6Live')&&$('p6Live').checked&&!$('m6').hidden)p6Draw();
  if(SENS.got){const h=heading();$('lvH').textContent=Math.round(h)%360+'°';
    $('lvAcc').textContent=typeof SENS.acc==='number'&&SENS.acc>=0?`Genauigkeit laut iPhone ±${Math.round(SENS.acc)}°${SENS.acc>15?' – Kalibrierung nötig: iPhone in einer Acht bewegen':''}`:'Genauigkeit nicht gemeldet';
    if($('lvFollow').checked&&S.mode==='lv'){const v=Math.round(h)%360;if(v!==S.H){S.H=v;draw()}}}
  const t=tilt();if(t!==null){$('tiltV').textContent=t.toFixed(0)+'°';$('tiltT').textContent=tiltText(t);$('tiltM').style.left=Math.min(100,t/90*100)+'%'}
}
async function liveOn(){
  $('lvMsg').textContent='';
  try{
    if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){
      const r=await DeviceOrientationEvent.requestPermission();
      if(r!=='granted'){$('lvMsg').textContent='Zugriff abgelehnt. In Safari: Einstellungen › Apps › Safari › Bewegung und Ausrichtung erlauben, Seite neu laden.';return}
    }
  }catch(err){$('lvMsg').textContent='Sensorfreigabe nicht möglich. Läuft die Seite in der claude.ai-Vorschau? Dort sind Sensoren gesperrt – öffne die Web-App über ihre eigene HTTPS-Adresse in Safari.';return}
  window.addEventListener('deviceorientationabsolute',onOri);window.addEventListener('deviceorientation',onOri);
  $('lvOn').textContent='Sensoren aktiv';$('lvOn').disabled=true;
  setTimeout(()=>{if(!SENS.got&&SENS.beta===null){$('lvMsg').textContent='Keine Sensordaten. Sensoren brauchen ein Gerät mit Kompass, HTTPS und laufen nicht in der claude.ai-Vorschau.';$('lvOn').disabled=false;$('lvOn').textContent='Erneut versuchen'}},2500);
}
function cmpRender(){
  if(!SENS.cmp.length){$('cmpOut').innerHTML='';return}
  const d=SENS.cmp.map(r=>norm(r.i-r.m)),m=d.reduce((a,b)=>a+b,0)/d.length,sd=d.length>1?Math.sqrt(d.reduce((a,b)=>a+(b-m)**2,0)/(d.length-1)):0;
  $('cmpOut').innerHTML=`<table><thead><tr><th>Nr</th><th>MC-2</th><th>iPhone</th><th>Δ iPhone − MC-2</th></tr></thead><tbody>${SENS.cmp.map((r,k)=>`<tr><td>${k+1}</td><td>${r.m}°</td><td>${r.i}°</td><td>${d[k]>0?'+':''}${d[k]}°</td></tr>`).join('')}</tbody></table>
  <p class="note">Mittel ${m>0?'+':''}${m.toFixed(1)}°${d.length>1?`, Streuung ±${sd.toFixed(1)}°`:''} (n = ${d.length}). Erwartung bei Deklination 0° am MC-2: Versatz nahe 0°, denn Safari liefert nach den verfügbaren Quellen magnetisch Nord. Ein gleichbleibender Versatz in der Grösse der Deklination (wenige Grad Ost) würde auf geografisch Nord hindeuten. Grosse Streuung deutet auf Störungen oder ein unkalibriertes iPhone.</p>`;
}
function cmpGo(){
  const mv=+$('cmpIn').value;
  if($('cmpIn').value===''||!(mv>=0&&mv<=360)){$('cmpOut').innerHTML='<p class="warn">Zuerst den MC-2-Wert (0–360°) eintragen.</p>';cmpRender();return}
  if(!SENS.got){$('cmpOut').innerHTML='<p class="warn">Zuerst die Sensoren aktivieren.</p>';return}
  SENS.samples=[];$('cmpGo').disabled=true;$('cmpGo').textContent='Misst …';
  setTimeout(()=>{const sm=SENS.samples||[];SENS.samples=null;$('cmpGo').disabled=false;$('cmpGo').textContent='iPhone messen';
    if(!sm.length){$('cmpOut').innerHTML='<p class="warn">Keine Messwerte erhalten.</p>';return}
    const iv=Math.round(deg(Math.atan2(sm.reduce((a,r)=>a+Math.sin(r),0),sm.reduce((a,r)=>a+Math.cos(r),0))))%360;
    SENS.cmp.push({m:Math.round(mv)%360,i:iv});try{localStorage.setItem('mc2-cmp',JSON.stringify(SENS.cmp))}catch(e){}cmpRender()},2000);
}
function geoGo(){
  if(!navigator.geolocation){$('geoOut').textContent='Standort wird von diesem Browser nicht unterstützt.';return}
  $('geoOut').textContent='Suche GPS …';
  navigator.geolocation.getCurrentPosition(pos=>{
    const{latitude:la,longitude:lo,accuracy:a}=pos.coords;
    if(la<45.6||la>48.0||lo<5.7||lo>10.7){$('geoOut').textContent='Ausserhalb der Schweiz – LV95 gilt hier nicht.';return}
    const[E,N]=lv95(la,lo);SENS.geo=`${fmt(E)} / ${fmt(N)}`;
    $('geoOut').innerHTML=`<span class="big" style="font-size:28px">E ${fmt(E)}<br>N ${fmt(N)}</span><span class="note">GPS-Genauigkeit ±${Math.round(a)} m</span>`;$('geoCopy').hidden=false;
  },err=>{$('geoOut').innerHTML=`<span class="warn">${geoErr(err)}</span>`},{enableHighAccuracy:true,timeout:20000,maximumAge:0});
}
$('lvOn').addEventListener('click',liveOn);
$('cmpGo').addEventListener('click',cmpGo);
$('cmpClr').addEventListener('click',()=>{SENS.cmp=[];try{localStorage.removeItem('mc2-cmp')}catch(e){}cmpRender()});
$('tiltHold').addEventListener('click',()=>{const t=tilt();$('tiltHeld').textContent=t===null?'Noch keine Daten.':`Festgehalten: ${t.toFixed(1)}° – jetzt mit dem MC-2-Klinometer vergleichen.`});
$('geoGo').addEventListener('click',geoGo);
$('geoCopy').addEventListener('click',()=>{if(SENS.geo&&navigator.clipboard)navigator.clipboard.writeText(SENS.geo).then(()=>{$('geoCopy').textContent='Kopiert'},()=>{$('geoCopy').textContent='Nicht möglich'})});
cmpRender();
