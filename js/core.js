/* Nordwärts – gemeinsame Hilfsfunktionen. Alle Skripte teilen sich den globalen Gültigkeitsbereich. */
const MODS=['Aufbau','Orientierung auf der Karte','Distanz messen','Deklination','Navigieren','Anpeilen','Standort bestimmen','Signale mit dem Spiegel','Hangneigung'];
const $=id=>document.getElementById(id);
const norm=a=>((a%360)+540)%360-180;
const deg=r=>(r*180/Math.PI+360)%360;
function tiltText(t){return t<30?'unter 30°: kein Lawinenhang im Sinne der Faustregel':t<35?'30–35°: Lawinenhang, ab hier zählt die Steilheit':t<40?'35–40°: steil':t<45?'40–45°: sehr steil':'über 45°: extrem steil'}
/* Koordinaten: WGS84 ↔ LV95 (Näherungsformeln swisstopo), Meridiankonvergenz */
function lv95(lat,lon){const p=(lat*3600-169028.66)/1e4,l=(lon*3600-26782.5)/1e4;
  return[2600072.37+211455.93*l-10938.51*l*p-0.36*l*p*p-44.54*l*l*l,1200147.07+308807.95*p+3745.25*l*l+76.63*p*p-194.56*l*l*p+119.79*p*p*p]}
function wgs(E,N){const y=(E-2600000)/1e6,x=(N-1200000)/1e6;
  const lo=2.6779094+4.728982*y+0.791484*y*x+0.1306*y*x*x-0.0436*y*y*y;
  const la=16.9023892+3.238272*x-0.270978*y*y-0.002528*x*x-0.0447*y*y*x-0.014*x*x*x;return[la*100/36,lo*100/36]}
function convAt(ll){const[E,N]=lv95(ll[0],ll[1]),p=wgs(E,N+2000);return Math.atan2((p[1]-ll[1])*Math.cos(ll[0]*Math.PI/180),p[0]-ll[0])*180/Math.PI}
function geoErr(err){
  if(err&&err.code===1)return 'Standortzugriff abgelehnt. Auf dem iPhone: Einstellungen › Datenschutz & Sicherheit › Ortungsdienste › Safari-Websites auf «Beim Verwenden der App» stellen. Dann in Safari bei dieser Seite über die Website-Einstellungen (aA bzw. Seitenmenü) Standort auf «Fragen» oder «Erlauben» setzen und neu laden. Auf dem Mac: Systemeinstellungen › Datenschutz & Sicherheit › Ortungsdienste für den Browser einschalten. In der claude.ai-Vorschau ist der Standort immer gesperrt.';
  if(err&&err.code===3)return 'Zeitüberschreitung: kein GPS-Signal. Im Freien erneut versuchen.';
  return 'Standort nicht verfügbar. Ortungsdienste prüfen oder im Freien erneut versuchen.';
}
const fmt=v=>Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g,"'");
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const km=v=>String(Math.round(v/1000)).replace(/^(\d)(\d{3})$/,"$1'$2");
const kmx=v=>{const t=(v/1000).toFixed(v%1000?1:0).split('.');return t[0].replace(/^(\d)(\d{3})$/,"$1'$2")+(t[1]?'.'+t[1]:'')};
const hm=min=>{const t=Math.max(5,Math.round(min/5)*5);return t<60?t+' min':Math.floor(t/60)+' h '+String(t%60).padStart(2,'0')+' min'};
const plen=c=>{let d=0;for(let i=1;i<c.length;i++)d+=Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]);return d};
const gridAz=(a,b)=>(Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI+360)%360;
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const LF=window.L,API='https://api3.geo.admin.ch/rest/services/api/MapServer';
