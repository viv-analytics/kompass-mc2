/* Navigation zwischen den Modulen, Service Worker */
const LINKS={0:'aufbau',1:'karte',2:'distanz',3:'deklination',4:'navigieren',5:'anpeilen',6:'standort',7:'signale',8:'hangneigung'};
$('mods').innerHTML=MODS.map((m,i)=>LINKS[i]!==undefined?`<a class="chip" href="#${LINKS[i]}" data-mod="${LINKS[i]}" title="${m}" aria-label="Modul ${i+1}: ${m}"><span class="cn">${i+1}</span><span class="ct">${m}</span></a>`:`<span class="chip todo" title="${m} (folgt)" aria-label="Modul ${i+1}: ${m}, folgt"><span class="cn">${i+1}</span><span class="ct">${m} <small>folgt</small></span></span>`).join('');
const SUBS={aufbau:'Modul 1 von 9: Aufbau. Tippe auf die Teile des Geräts, dreh Ring und Gerät, und prüf dein Wissen im Quiz. Danach jeden Schritt mit dem echten Kompass nachvollziehen.',karte:'Modul 2 von 9: Orientierung auf der Karte. Wähle dein Kartenblatt, norde es mit dem Kompass ein und lerne die drei Nordrichtungen kennen.',hangneigung:'Modul 9 von 9: Hangneigung. Miss mit dem Klinometer des MC-2, auf der Karte und mit dem iPhone, wie steil ein Hang ist, und warum 30° die wichtige Grenze ist.',signale:'Modul 8 von 9: Signale mit dem Spiegel. Lenke Sonnenlicht gezielt auf ein Ziel, übe das alpine Notsignal und die Zeichen für den Helikopter.',standort:'Modul 7 von 9: Standort bestimmen. Finde mit zwei oder drei Peilungen auf bekannte Punkte heraus, wo du auf der Karte stehst.',anpeilen:'Modul 6 von 9: Anpeilen. Visiere mit Spiegel und Kimme ein Ziel an, lies die Richtung ab und finde das Ziel auf deiner Karte.',navigieren:'Modul 5 von 9: Navigieren. Bestimme auf deinem Kartenblatt die Marschrichtung zu einem Ziel und übertrage sie mit dem MC-2 ins Gelände.',deklination:'Modul 4 von 9: Deklination. Warum die Nadel nicht genau zum Kartenrand zeigt, wie gross die Abweichung an deinem Ort ist und wie du sie am MC-2 einstellst.',distanz:'Modul 3 von 9: Distanz messen. Miss Strecken auf deinem Kartenblatt, schätze Distanzen, berechne Gehzeiten und bestimme deinen Schrittmassstab.'};
function route(){const h=location.hash.replace('#','');const k=['karte','distanz','deklination','navigieren','anpeilen','standort','signale','hangneigung'].includes(h)?h:'aufbau';
  $('m1').hidden=k!=='aufbau';$('m2').hidden=k!=='karte';$('m3').hidden=k!=='distanz';$('m4').hidden=k!=='deklination';$('m5').hidden=k!=='navigieren';$('m6').hidden=k!=='anpeilen';$('m7').hidden=k!=='standort';$('m8').hidden=k!=='signale';$('m9').hidden=k!=='hangneigung';if(k!=='signale'&&typeof s8Stop==='function'&&S8.timer){S8.mode=null;s8Stop()}$('sub').textContent=SUBS[k];
  document.querySelectorAll('#mods [data-mod]').forEach(a=>a.classList.toggle('on',a.dataset.mod===k));
  if(k==='karte'){m2Init();if(M.map)setTimeout(()=>{M.map.invalidateSize();m2Draw()},50)}
  if(k==='distanz')d3Setup();
  if(k==='deklination')d4Draw();
  if(k==='navigieren')n5Setup();
  if(k==='anpeilen')p6Setup();
  if(k==='standort')r7Setup();
  if(k==='hangneigung')h9Setup();}
window.addEventListener('hashchange',route);route();
if('serviceWorker' in navigator&&location.protocol==='https:'){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
draw();
