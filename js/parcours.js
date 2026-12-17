// « Ma journée » (onglet Mon programme), demandée par Hugo le 12/12/2026 : « qu'on puisse faire notre programme de la journée facilement ».
// On choisit le jour et l'heure de départ, son logement (facultatif) et ce qu'on veut voir. L'app lit les horaires officiels de ce jour-là
// (js/horaires.js), cherche l'ordre de visite le plus pratique, donne l'heure de chaque étape, place la pause déjeuner dans un resto
// ouvert ce midi-là et propose un verre à la fin. Modes : à pied, vélo, PMR et poussette, bus et tram, voiture.
// Rues : Base Adresse Nationale (adresse.data.gouv.fr, Licence Ouverte 2.0), un fichier par ville dans rues/, chargé à la demande.
// Distances à vol d'oiseau + 30 % de détour : tous les temps sont des estimations, affichées « ≈ ». Google Maps donne le trajet exact.
const PCL=(fr,en)=>lang==="en"?en:fr;
const PCM={walking:["🚶","À pied","On foot","walking"],bicycling:["🚲","À vélo","By bike","bicycling"],pmr:["♿","PMR, poussette","Wheelchair, pram","walking"],transit:["🚌","Bus et tram","Bus & tram","transit"],driving:["🚗","En voiture","By car","driving"]};
const PCDUR={musee:90,monument:60,lieu:45,vue:30},PCSTEP=[30,45,60,90,120,180],PCLUNCH=75;
let PC={};try{PC=JSON.parse(localStorage.getItem("aev-pc")||"{}")||{}}catch(e){PC={}}
const pcSave=()=>{try{localStorage.setItem("aev-pc",JSON.stringify(PC))}catch(e){}};
function pcOf(c){if(!PC[c]||typeof PC[c]!=="object")PC[c]={home:null,stops:[],mode:"walking",back:true,lunch:true,drink:false};const p=PC[c];
 if(!Array.isArray(p.stops))p.stops=[];if(!p.d||p.d<iso(today))p.d=iso(today);if(!/^\d\d:\d\d$/.test(p.t0||""))p.t0="10:00";if(!p.dur||typeof p.dur!=="object")p.dur={};
 if(p.open==null)p.open=true;if(typeof p.r!=="string")p.r="";if(typeof p.b!=="string")p.b="";if(!PCM[p.mode])p.mode="walking";return p}
const pcHas=l=>!!l&&l.lat!==""&&l.lat!=null&&!isNaN(+l.lat)&&l.lon!==""&&l.lon!=null&&!isNaN(+l.lon);
const pcOn=()=>st.v==="journee";
// ---------- Balades conseillées (donnees/balades.tsv : nom, distance, durée, départ et étapes tels que publiés par l'office de tourisme ou la ville) ----------
const pcBal=c=>(typeof BALADES==="undefined"?[]:BALADES).filter(b=>b.ville===c);
const pcBid=b=>"w"+b.ville+"|"+b.nom;
const pcEt=b=>String(b.etapes||"").split("|").map(s=>s.trim()).filter(Boolean);
const pcNum=s=>{const m=String(s||"").replace(",",".").match(/\d+(\.\d+)?/);return m?+m[0]:0};
const pcPDur=s=>{const m=String(s||"").match(/(\d+)\s*h\s*(\d+)?|(\d+)\s*min/i);return m?(m[3]?+m[3]:+m[1]*60+(+m[2]||0)):0};
const pcIco=b=>(/pied/.test(b.mode)?"🚶":"")+(/velo/.test(b.mode)?"🚲":"")+(/pmr/.test(b.mode)?"♿":"");
// Coucher du soleil ce jour-là (formule de la NOAA, à quelques minutes près), en minutes, heure de Paris. null si la ville n'est pas encore placée.
function pcSunset(d,lat,lon){const r=Math.PI/180,y=d.getFullYear(),N=Math.round((Date.UTC(y,d.getMonth(),d.getDate())-Date.UTC(y,0,0))/864e5),g=2*Math.PI/365*(N-1);
 const eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g)),de=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
 const c=Math.cos(90.833*r)/(Math.cos(lat*r)*Math.cos(de))-Math.tan(lat*r)*Math.tan(de);if(c<-1||c>1)return null;
 const ls=m=>{const x=new Date(Date.UTC(y,m+1,0));return x.getUTCDate()-x.getUTCDay()},t=Date.UTC(y,d.getMonth(),d.getDate(),12),off=t>=Date.UTC(y,2,ls(2))&&t<Date.UTC(y,9,ls(9))?120:60;
 return Math.round(720-4*(lon-Math.acos(c)/r)-eq+off)}
function pcCityPt(c){const P=PL.filter(l=>l.city===c&&pcHas(l)).map(l=>({lat:+l.lat,lon:+l.lon}));return P.length?pcMid(P):null}
// ---------- Rue du logement (même normalisation que outils/ban_index.py) ----------
const ABRJ={av:"avenue",ave:"avenue",bd:"boulevard",bld:"boulevard",boul:"boulevard",bvd:"boulevard",pl:"place",r:"rue",st:"saint",ste:"sainte",fg:"faubourg",fbg:"faubourg",imp:"impasse",ch:"chemin",che:"chemin",chem:"chemin",crs:"cours",all:"allee",sq:"square",esp:"esplanade",pass:"passage",prom:"promenade",rte:"route",mal:"marechal",gal:"general",gen:"general",pdt:"president",dr:"docteur",prof:"professeur",qu:"quai"};
const STOPJ=new Set(["de","du","des","la","le","les","l","d","et","a","au","aux","en","sur","sous"]);
const toks=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim().split(" ").filter(Boolean);
const RU={};
window.RUES_IN=(c,j)=>{try{const o=j.c;RU[c]={L:j.v.map(v=>({n:v[0],cp:v[1],lat:o[0]+v[2]/1e5,lon:o[1]+v[3]/1e5,s:(v[4]||[]).map(x=>[x[0],o[0]+x[1]/1e5,o[1]+x[2]/1e5]),t:toks(v[0]).map(w=>ABRJ[w]||w)}))}}catch(e){console.error(e);RU[c]={err:1}}
 if(pcOn()&&st.city===c)render()};
function ruLoad(c){if(RU[c]||typeof RUES==="undefined"||!RUES[c])return;RU[c]={};const s=document.createElement("script");s.src=RUES[c];s.async=true;
 s.onerror=()=>{RU[c]={err:1};if(pcOn())render()};document.head.appendChild(s)}
let pcQ="",pcLast=[],pcFoc=false;
function pcFind(c,q){const R=RU[c]&&RU[c].L;if(!R)return[];
 q=q.replace(/\b\d{5}\b.*$/,"").replace(new RegExp("[,\\s]+"+c.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\s*$","i"),"");
 const m=/^\s*(\d{1,4})\s*(bis|ter|quater|[abcd])?(?![a-z])[\s,]*(.*)$/i.exec(q),num=m?+m[1]:null,rep=m&&m[2]?m[2].toLowerCase():"";
 const raw=toks(m?m[3]:q),end=/\s$/.test(q);if(!raw.length)return[];
 const W=raw.filter(w=>!STOPJ.has(w));if(!W.length)return[];
 const ok=(t,w,last)=>t===w||t===ABRJ[w]||(last&&!end?t.startsWith(w):w.length>=4&&t.startsWith(w));
 const out=[];for(const v of R){let sc=0,all=true;const used=new Set();
  for(let i=0;i<W.length;i++){const w=W[i],last=i===W.length-1;let j=-1;for(let k=0;k<v.t.length;k++)if(!used.has(k)&&ok(v.t[k],w,last)){j=k;break}
   if(j<0){all=false;break}used.add(j);sc+=v.t[j]===w||v.t[j]===ABRJ[w]?2:1;if(i===0&&j===0)sc+=1}
  if(all){if(num&&v.s.length&&num>=v.s[0][0]&&num<=v.s[v.s.length-1][0])sc+=1;out.push([v,sc-v.t.length*.1])}}
 out.sort((a,b)=>b[1]-a[1]||a[0].n.localeCompare(b[0].n));return out.slice(0,6).map(x=>({v:x[0],num,rep}))}
// Position d'un numéro : entre les deux numéros connus les plus proches de la voie
function ruPoint(v,num){const S=v.s;if(!num||!S.length)return[v.lat,v.lon];let lo=null,hi=null;
 for(const s of S){if(s[0]<=num&&(!lo||s[0]>lo[0]))lo=s;if(s[0]>=num&&(!hi||s[0]<hi[0]))hi=s}
 if(lo&&hi&&hi[0]!==lo[0]){const f=(num-lo[0])/(hi[0]-lo[0]);return[lo[1]+f*(hi[1]-lo[1]),lo[2]+f*(hi[2]-lo[2])]}const s=lo||hi;return[s[1],s[2]]}
function pcSug(c){const box=document.getElementById("pc-sug");if(!box)return;const q=pcQ.trim();if(q.replace(/[\d\s,]/g,"").length<3){box.innerHTML="";pcLast=[];return}
 pcLast=pcFind(c,pcQ);box.innerHTML=pcLast.length?pcLast.map((x,i)=>`<button class="pcs" data-pchome="${i}">${esc((x.num?x.num+(x.rep?" "+x.rep:"")+" ":"")+x.v.n)} <small>${esc(x.v.cp)} ${esc(c)}</small></button>`).join(""):`<p class="note">${PCL("Aucune rue trouvée. Vérifiez l'orthographe (sans le code postal).","No street found. Check the spelling.")}</p>`}
function pcPick(i){const x=pcLast[i];if(!x)return;const c=st.city,p=pcOf(c),g=ruPoint(x.v,x.num),lab=`${x.num?x.num+(x.rep?" "+x.rep:"")+" ":""}${x.v.n}, ${x.v.cp} ${c}`;
 p.home={label:lab,lat:g[0],lon:g[1],q:lab};pcQ="";pcLast=[];pcFoc=false;pcSave();render()}
function pcCenter(c){const L=RU[c]&&RU[c].L;if(L&&L.length)return[L.reduce((s,v)=>s+v.lat,0)/L.length,L.reduce((s,v)=>s+v.lon,0)/L.length];const P=PL.filter(l=>l.city===c&&pcHas(l));return P.length?pcMid(P.map(l=>({lat:+l.lat,lon:+l.lon}))):null}
function pcGeo(){const c=st.city,no=()=>toast(PCL("Position indisponible ici : tapez plutôt votre rue.","Location unavailable here: type your street instead."));if(!navigator.geolocation){no();return}
 navigator.geolocation.getCurrentPosition(g=>{const z=pcCenter(c),k=z?dist(z[0],z[1],g.coords.latitude,g.coords.longitude):0;
  if(k>40){toast(PCL(`Vous êtes à ${Math.round(k)} km de ${c} : tapez plutôt l'adresse de votre logement.`,`You are ${Math.round(k)} km from ${c}: type your address instead.`));return}
  const p=pcOf(c);p.home={label:PCL("Ma position","My location"),lat:g.coords.latitude,lon:g.coords.longitude,q:null};pcSave();render()},no,{timeout:10000,maximumAge:300000})}
// ---------- Étapes, horaires, temps de trajet ----------
const pcMin=m=>m<60?m+" min":Math.floor(m/60)+" h"+(m%60?" "+String(m%60).padStart(2,"0"):"");
function pcStop(c,id){id=String(id);if(id[0]==="e"){const e=EV.find(x=>x.id===id&&x.city===c);if(!e)return null;let v=null;try{v=venueOf(e)}catch(err){}const l=v&&PL.find(x=>x.city===c&&x.name===v.name)||null;
  return{k:"e",id,e,l,name:e.title,lat:v?+v.lat:null,lon:v?+v.lon:null,addr:(e.place?e.place+(e.place.includes(c)?"":", "+c):c),hours:l?l.hours:"",url:e.url}}
 if(id[0]==="w"){const b=pcBal(c).find(x=>pcBid(x)===id);if(!b)return null;const has=pcHas(b),et=pcEt(b);
  return{k:"w",id,b,city:c,name:b.nom,lat:has?+b.lat:null,lon:has?+b.lon:null,addr:b.depart?b.depart+(b.depart.includes(c)?"":", "+c):(!has&&et.length?et[0]+", "+c:""),hours:"",url:b.source}}
 const l=PL.find(x=>x.id===id&&x.city===c);if(!l)return null;
 return{k:"l",id,l,name:l.name,lat:pcHas(l)?+l.lat:null,lon:pcHas(l)?+l.lon:null,addr:l.addr+(l.addr.includes(c)?"":", "+c),hours:l.hours,url:l.url}}
// Horaires du jour d'une étape : heure de début relevée pour un événement, sinon horaires officiels du lieu
function pcPrep(x,d){x.o=null;
 // Balade : durée publiée (sinon estimée : 3 km/h à pied, 7 km/h à vélo, arrêts compris) ; à faire avant la nuit
 if(x.k==="w"){const b=x.b,du=pcPDur(b.duree),km=pcNum(b.distance),bike=b.mode==="velo";x.du0=du||(km?Math.max(30,Math.round(km/(bike?7:3)*4)*15):90);x.est=!du;
  const g=x.lat!=null?[x.lat,x.lon]:pcCityPt(x.city),ss=g?pcSunset(d,g[0],g[1]):null;x.o={s:"open",iv:[[0,ss&&ss<1440?ss:1440]],walk:1,note:""};return x}
 if(x.k==="e"){const h=hrsOn(x.e,d),t=h?hm(h[1]):null;if(t!=null){const du=durMin(h[2]);x.o={s:"open",iv:[[t,t+(du||120)]],fixed:true,note:""};x.du0=du||120}else x.du0=x.e.cat==="expo"?60:90}
 if(!x.o)x.o=typeof hoursOn==="function"?hoursOn(x.hours,d):{s:"unknown",iv:[],note:""};return x}
const pcDur=(p,x)=>p.dur[x.id]||x.du0||(x.l?PCDUR[x.l.type]:0)||60;
// Temps de trajet estimé (minutes). how : walk, bike, bus, car, ou « ? » quand un des deux lieux n'est pas encore placé
function pcTT(a,b,mode){if(!a||!b||a.lat==null||b.lat==null)return{m:15,k:null,how:"?"};const k=dist(a.lat,a.lon,b.lat,b.lon),r=k*1.3,w=v=>Math.max(1,Math.round(r/v*60));
 if(k<0.03)return{m:0,k,how:"walk"};
 if(mode==="bicycling")return r<0.6?{m:w(5),k,how:"walk"}:{m:w(14)+3,k,how:"bike"};
 if(mode==="pmr")return r<=1?{m:w(3.5),k,how:"walk"}:{m:Math.round(12+r/15*60),k,how:"bus"};
 if(mode==="transit")return r<=0.8?{m:w(5),k,how:"walk"}:{m:Math.round(10+r/18*60),k,how:"bus"};
 if(mode==="driving")return r<=0.8?{m:w(5),k,how:"walk"}:{m:Math.round(8+k*1.4/25*60),k,how:"car"};
 return{m:w(5),k,how:"walk"}}
// Arrivée à l'heure a pour rester du minutes : quand commence la visite, attente, pénalité et alerte
function pcFit(o,a,du){
 if(o.s==="closed")return{s:a,w:0,pen:600,warn:"closed"};
 if(o.s!=="open"||!o.iv.length)return{s:a,w:0,pen:o.s==="openday"?5:15,warn:o.s};
 if(o.fixed){const v=o.iv[0],s=Math.max(a,v[0]);return{s,w:s-a,pen:a>v[0]+5?(a-v[0])*6:0,warn:a>v[0]+5?"late":"",v}}
 for(const v of o.iv){const s=Math.max(a,v[0]);if(s+du<=v[1]||(v[2]&&s>=v[0]))return{s,w:s-a,pen:0,warn:s>a+5?"wait":"",v}}
 for(const v of o.iv){if(a<v[1]-10){const s=Math.max(a,v[0]);return{s,w:s-a,pen:(s+du-v[1])*4,warn:"short",v,left:v[1]-s}}}
 return{s:a,w:0,pen:400,warn:"late",v:o.iv[o.iv.length-1]}}
// Déroulé d'une journée pour un ordre donné. R : resto du midi (null pendant la recherche de l'ordre : son détour n'est pas compté)
function pcSim(V,ord,H,p,t0,R){let t=t0,pos=H,cost=0,ate=!p.lunch||t0>=13*60+30,skip=p.lunch&&t0>=13*60+30?"start":"";const out=[];
 const lunch=()=>{const tr=R&&R.lat!=null&&pos?pcTT(pos,R,p.mode):null,a=t+(tr?tr.m:0),s0=Math.max(a,12*60),f=R?pcFit(R.ol||R.o,s0,60):{s:s0,w:s0-a,pen:0,warn:""};
  out.push({k:"r",x:R,tr,arr:a,s:f.s,e:f.s+PCLUNCH,f});cost+=(tr?tr.m:0)+(f.s-a)+(f.pen||0)+(f.s>13*60+45?(f.s-13*60-45)*3:0);t=f.s+PCLUNCH;if(R&&R.lat!=null)pos=R;ate=true};
 for(const i of ord){const x=V[i],du=pcDur(p,x);
  if(!ate){const g=pos?pcTT(pos,x,p.mode).m:0;if(t>14*60){ate=true;skip="late";cost+=60}else if(t>=12*60||(t>=11*60+30&&t+g+du>13*60+30))lunch()}
  const tr=pos?pcTT(pos,x,p.mode):null,a=t+(tr?tr.m:0),f=pcFit(x.o,a,du);
  out.push({k:x.k,x,tr,arr:a,s:f.s,e:f.s+du,f});cost+=(tr?tr.m:0)+f.w+f.pen;t=f.s+du;pos=x}
 if(!ate){if(t<=14*60)lunch();else{skip="late";cost+=60}}
 if(H&&p.back&&pos&&pos!==H)cost+=pcTT(pos,H,p.mode).m;
 return{out,cost,t,pos,skip}}
// Meilleur ordre : tous les ordres possibles jusqu'à 8 étapes, sinon plus proche voisin puis améliorations
function pcBest(V,H,p,t0){const n=V.length,idx=V.map((x,i)=>i);if(n<2)return idx;const C=o=>pcSim(V,o,H,p,t0,null).cost;
 if(n<=8){let best=idx.slice(),bc=C(best);const a=idx.slice(),c=new Array(n).fill(0);let i=1;
  while(i<n){if(c[i]<i){const j=i%2?c[i]:0,t=a[j];a[j]=a[i];a[i]=t;const x=C(a);if(x<bc-1e-9){bc=x;best=a.slice()}c[i]++;i=1}else{c[i]=0;i++}}return best}
 const rest=idx.slice(),cur=[];let at=H;while(rest.length){let bi=0;for(let k=1;k<rest.length;k++)if(pcTT(at,V[rest[k]],p.mode).m<pcTT(at,V[rest[bi]],p.mode).m)bi=k;const q=rest.splice(bi,1)[0];cur.push(q);at=V[q]}
 let best=cur,bc=C(best),imp=true,g=0;while(imp&&g++<30){imp=false;
  for(let i=0;i<n-1;i++)for(let j=i+1;j<n;j++){const q=best.slice(0,i).concat(best.slice(i,j+1).reverse(),best.slice(j+1)),x=C(q);if(x<bc-1e-9){best=q;bc=x;imp=true}}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(i===j)continue;const q=best.slice(),m=q.splice(i,1)[0];q.splice(j,0,m);const x=C(q);if(x<bc-1e-9){best=q;bc=x;imp=true}}}
 return best}
function pcStart(p,d){const a=p.t0.split(":").map(Number);let t=a[0]*60+a[1];if(+d===+today){const n=new Date(),x=n.getHours()*60+n.getMinutes();if(x>t)t=Math.ceil(x/15)*15}return t}
// Restos (midi) ou bars (fin de journée) ouverts à l'heure prévue, du plus pratique au moins pratique
const pcRank=x=>x.o.s==="open"?(x.f.warn===""||(x.f.warn==="wait"&&x.f.w<=20)?0:1):x.o.s==="openday"?1:2;
function pcCands(c,type,d,a,b,slot){const ok=x=>x&&x.lat!=null;
 return RS.filter(l=>l.city===c&&l.type===type).map((l,i)=>{const has=pcHas(l),x={k:type==="bar"?"b":"r",l,id:"r"+i,name:l.name,lat:has?+l.lat:null,lon:has?+l.lon:null,addr:l.addr+(l.addr.includes(c)?"":", "+c),hours:l.hours,i};
  x.o=typeof hoursOn==="function"?hoursOn(l.hours,d):{s:"unknown",iv:[],note:""};if(type!=="bar"&&x.o.s==="open"){const iv=x.o.iv.filter(v=>v[0]<15*60);x.ol=iv.length?Object.assign({},x.o,{iv}):{s:"closed",iv:[],note:""}}x.f=pcFit(x.ol||x.o,slot,60);
  x.dk=has&&(ok(a)||ok(b))?(ok(a)?dist(a.lat,a.lon,x.lat,x.lon):0)+(ok(b)?dist(x.lat,x.lon,b.lat,b.lon):0)-(ok(a)&&ok(b)?dist(a.lat,a.lon,b.lat,b.lon):0):null;return x})
 .filter(x=>x.o.s!=="closed"&&!(x.ol&&x.ol.s==="closed")&&x.f.warn!=="late"&&!(x.o.s==="open"&&x.f.w>(type==="bar"?120:45)))
 .map(x=>Object.assign(x,{sc:pcRank(x)*1.2+(x.dk==null?1.5:x.dk)})).sort((x,y)=>x.sc-y.sc||x.i-y.i)}
function pcPlan(c,p,d){const V=p.stops.map(id=>pcStop(c,id)).filter(Boolean).map(x=>pcPrep(x,d));if(!V.length)return null;
 const H=p.home&&p.home.lat!=null?{k:"h",name:p.home.label,lat:+p.home.lat,lon:+p.home.lon,q:p.home.q}:null,t0=pcStart(p,d),ord=pcBest(V,H,p,t0);
 let R=null,LR=[];const s0=p.lunch?pcSim(V,ord,H,p,t0,null):null;if(s0&&s0.out.some(x=>x.k==="r")){const i=s0.out.findIndex(x=>x.k==="r"),slot=s0.out[i].s;
  const prev=i>0?s0.out[i-1].x:H,next=i>=0&&i<s0.out.length-1?s0.out[i+1].x:(H&&p.back?H:null);LR=pcCands(c,"restaurant",d,prev,next,slot);R=(p.r&&LR.find(x=>x.name===p.r))||LR[0]||null}
 const S=pcSim(V,ord,H,p,t0,R),items=S.out.slice();let LB=[],B=null,last=S.pos,tEnd=S.t,back=null;
 if(p.drink){LB=pcCands(c,"bar",d,S.pos,H&&p.back?H:null,S.t);B=(p.b&&LB.find(x=>x.name===p.b))||LB[0]||null;
  if(B){const tr=B.lat!=null&&S.pos?pcTT(S.pos,B,p.mode):null,a=S.t+(tr?tr.m:0),f=pcFit(B.o,a,60);items.push({k:"b",x:B,tr,arr:a,s:f.s,e:f.s+60,f});if(B.lat!=null)last=B;tEnd=f.s+60}}
 if(H&&p.back&&last&&last!==H){const tr=pcTT(last,H,p.mode);back={tr,arr:tEnd+tr.m};tEnd=back.arr}
 return{V,H,t0,items,back,tEnd,LR,LB,skip:S.skip}}
// ---------- Idées toutes prêtes ----------
// Gratuit : le tarif officiel commence par « Gratuit », « Entrée libre »… (pas « Gratuit -18 ans ») ; « sunday » : gratuit ce 1er dimanche du mois
function pcFree(l,d){const p=(l.price||"").trim();
 if(/^(entrée (libre|gratuite)|accès libre|collections permanentes gratuites|gratuit(?!e?s?\s*(-|le |les |pour |jusqu|d'|en |sauf))|[^;(]{0,30}gratuite?\s*;)/i.test(p))return "free";
 if(!p&&/acc[eè]s libre|en plein air|acc[eè]s public/i.test(l.hours||""))return "free";
 if(d&&d.getDay()===0&&d.getDate()<=7&&/1er dimanche/i.test(p)){const s=typeof hSeason==="function"?hSeason(p.replace(/^.*?1er dimanche du mois/i,"")):null;if(!s||s.has(d.getMonth()))return "sunday"}
 // « gratuit le 1er week-end du mois » : le 1er samedi du mois et le dimanche qui le suit
 if(d&&/1er week-?end du mois/i.test(p)&&((d.getDay()===6&&d.getDate()<=7)||(d.getDay()===0&&d.getDate()>=2&&d.getDate()<=8))){const s=typeof hSeason==="function"?hSeason(p.replace(/^.*?1er week-?end du mois/i,"")):null;if(!s||s.has(d.getMonth()))return "weekend"}
 return ""}
const pcIndoor=l=>l.type!=="vue"&&(l.type==="musee"||/cath[ée]drale|basilique|[ée]glise|chapelle|op[ée]ra|th[ée][aâ]tre|galerie|halles?\b|march[ée] couvert|passages? couverts?|palais|abbaye|coll[ée]giale|historial|cit[ée] (du|de la|des)/i.test(l.name));
const PCIDEAS=[["top","🏆","Les incontournables","Must-sees"],["musees","🖼️","Musées","Museums"],["vues","🌄","Points de vue et balade","Views and a stroll"],["gratuit","🎁","Gratuit","Free"],["pluie","☔","Jour de pluie","Rainy day"]];
function pcIdea(c,k,d){let A=PL.filter(l=>l.city===c).map((l,i)=>({l,i,o:typeof hoursOn==="function"?hoursOn(l.hours,d):{s:"unknown"}})).filter(x=>x.o.s!=="closed");
 const f={top:()=>true,musees:x=>x.l.type==="musee",vues:x=>x.l.type==="vue"||x.l.type==="lieu",gratuit:x=>!!pcFree(x.l,d),pluie:x=>pcIndoor(x.l)}[k]||(()=>true);A=A.filter(f);
 if(k!=="top"){const rk=x=>x.o.s==="open"?0:x.o.s==="openday"?1:2;A.sort((a,b)=>rk(a)-rk(b)||a.i-b.i)}
 const a0=A.find(x=>pcHas(x.l));if(a0)A=A.filter(x=>!pcHas(x.l)||dist(+a0.l.lat,+a0.l.lon,+x.l.lat,+x.l.lon)<=4);
 const n={top:4,musees:3,vues:4,gratuit:5,pluie:3}[k]||4,out=[];let mus=0;
 for(const x of A){if(out.length>=n)break;if(k==="top"&&x.l.type==="musee"){if(mus>=2)continue;mus++}out.push(x.l.id)}return out}
// Expos, fêtes, bourses et conférences de la journée (les concerts et spectacles sont dans « Ma soirée »)
function pcEvs(c,d){return EV.filter(e=>e.city===c&&!e.fl.includes("a")&&["expo","fete","bourse","conference","caritatif"].includes(e.cat)&&overlap(e,d,d)).map(e=>{const h=hrsOn(e,d),t=h?hm(h[1]):null;let v=null;try{v=venueOf(e)}catch(err){}return{e,t,v}})
 .filter(x=>x.t==null?x.e.cat!=="conference":x.t>=8*60&&x.t<18*60).sort((a,b)=>(!!b.v-!!a.v)||((a.t==null?1e4:a.t)-(b.t==null?1e4:b.t))||((a.e.end||a.e.start)-(b.e.end||b.e.start))).slice(0,6)}
// ---------- Affichage ----------
const pcTxt=x=>x.q?x.q:x.addr?((x.k==="l"||x.k==="r"||x.k==="b")?x.name+", ":"")+x.addr:x.lat!=null?(+x.lat).toFixed(6)+","+(+x.lon).toFixed(6):x.k==="w"?x.name+", "+x.city:x.name;
function pcMaps(P,mode){const f=x=>encodeURIComponent(pcTxt(x)),out=[];for(let i=0;i<P.length-1;i+=10){const ch=P.slice(i,i+11);
 out.push(`https://www.google.com/maps/dir/?api=1&origin=${f(ch[0])}&destination=${f(ch[ch.length-1])}${ch.length>2?"&waypoints="+ch.slice(1,-1).map(f).join("%7C"):""}&travelmode=${mode}`)}return out}
// 16/12/2026 (demande de Hugo) : lien qui part de la position actuelle (pas d'origin : Google Maps prend « Votre position »).
// Le logement de départ est retiré ; les 10 premières étapes au plus (limite des liens Google Maps).
function pcMapsIci(P,mode){const f=x=>encodeURIComponent(pcTxt(x)),A=pcPts(P).slice(P.H?1:0).slice(0,10);if(!A.length)return "";
 return `https://www.google.com/maps/dir/?api=1&destination=${f(A[A.length-1])}${A.length>1?"&waypoints="+A.slice(0,-1).map(f).join("%7C"):""}&travelmode=${mode}`}
function pcStat(o){if(o.s==="closed")return `<small class="cl">${PCL("fermé ce jour-là","closed that day")}</small>`;
 if(o.s==="open"){const n=o.note==="à confirmer"?PCL("à confirmer","to be confirmed"):o.note==="ferme plus tôt ce jour-là"?PCL("ferme plus tôt ce jour-là","closes early that day"):"";
  return `<small class="op">${o.iv[0][0]===0&&o.iv[0][1]>=1440?PCL("accès libre","open access"):esc(hIvTxt(o.iv))}${n?" · "+esc(n):""}</small>`}
 if(o.s==="openday")return `<small class="op">${PCL("ouvert ce jour-là","open that day")}</small>`;return `<small class="mu">${PCL("horaires à vérifier","check opening hours")}</small>`}
function pcLegHtml(tr,a,b,mode){if(!tr)return "";const g=m=>`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(pcTxt(a))}&destination=${encodeURIComponent(pcTxt(b))}&travelmode=${m}`;
 if(tr.how==="?")return `<li class="leg">↓ ${PCL("Trajet non estimé (lieu pas encore placé) : ","Travel time unknown (place not located yet): ")}<a href="${g(PCM[mode][3])}" target="_blank" rel="noopener">${PCL("voir sur Google Maps","see on Google Maps")}</a></li>`;
 if(!tr.m)return "";let x=`${{walk:"🚶",bike:"🚲",bus:"🚌",car:"🚗"}[tr.how]} ≈ ${pcMin(tr.m)} · ${kmTxt(tr.k*1.3)}`;
 if(tr.how==="bus")x+=` · <a href="${g("transit")}" target="_blank" rel="noopener">${mode==="pmr"?PCL("bus ou tram : lignes et accès","bus or tram: lines and access"):PCL("lignes et horaires","lines and times")}</a>`;
 else if(tr.how==="walk"&&mode==="walking"&&tr.k>2.5)x+=` · <a href="${g("transit")}" target="_blank" rel="noopener">🚌 ${PCL("plutôt en bus","better by bus")}</a>`;
 return `<li class="leg">${x}</li>`}
function pcWarnHtml(it,pause){const f=it.f,v=f.v,o=it.x?it.x.o:null;
 if(o&&o.walk){if(f.warn==="short")return `<span class="cl">🌙 ${PCL("Nuit vers ","Dark around ")}${hFmt(v[1])} : ${PCL("la fin de la balade se fera de nuit","the end of the walk will be in the dark")}</span>`;
  if(f.warn==="late")return `<span class="cl">🌙 ${PCL("Il fera déjà nuit (coucher du soleil vers ","It will already be dark (sunset around ")}${hFmt(v[1])})</span>`;return ""}
 switch(f.warn){
 case "closed":return `<span class="cl">⛔ ${PCL("Fermé ce jour-là","Closed that day")}${o&&o.note&&o.note!=="fermé ce jour-là"?" ("+esc(o.note)+")":""}</span>`;
 case "late":return `<span class="cl">⛔ ${o&&o.fixed?PCL("Commence à ","Starts at ")+hFmt(v[0])+PCL(" : vous arriveriez en retard"," – you would be late"):PCL("Déjà fermé à cette heure-là","Already closed by then")+(v&&!v[2]?PCL(" (ferme à "," (closes at ")+hEndTxt(v)+")":"")}</span>`;
 case "short":return `<span class="cl">⚠️ ${PCL("Ferme à ","Closes at ")}${hEndTxt(v)} : ${PCL("seulement ","only ")}${pcMin(Math.max(0,f.left))} ${PCL("sur place","there")}</span>`;
 case "wait":return `<span class="op">⏳ ${PCL("Ouvre à ","Opens at ")}${hFmt(f.s)} (${pcMin(f.w)} ${PCL("d'attente","wait")})</span>`;
 case "unknown":return pause?"":`<span class="mu">${PCL("Horaires de ce jour à vérifier sur le site officiel","Check that day's opening hours on the official website")}</span>`;
 case "openday":return pause?"":`<span class="op">${PCL("Ouvert ce jour-là (heures à vérifier)","Open that day (check the times)")}</span>`;
 default:return ""}}
function pcWalkHtml(it,no){const x=it.x,b=x.b,et=pcEt(b),bike=/velo/.test(b.mode),foot=/pied/.test(b.mode);
 const info=[pcIco(b)+" "+(/pmr/.test(b.mode)?PCL("Balade annoncée accessible à tous","Walk stated as accessible to all"):PCL(bike&&!foot?"Balade à vélo":foot&&bike?"Balade à pied ou à vélo":"Balade à pied",bike&&!foot?"Bike ride":foot&&bike?"Walk or bike ride":"Walk")),b.distance,b.duree?PCL("durée annoncée ","stated time ")+b.duree:PCL("durée non indiquée","time not stated")].filter(Boolean).join(" · ");
 const dep=b.depart||(x.lat!=null?PCL("point de départ du circuit","start of the route"):et.length?et[0]+PCL(" (1re étape)"," (1st stop)"):"");
 return `<li class="pt${["late","short"].includes(it.f.warn)?" bad":""}"><i>${no}</i><div><span class="tm">${hFmt(it.s)} – ${hFmt(it.e)}</span><b>${esc(x.name)}</b><small>${esc(info)}</small><small>${PCL("Proposée par ","By ")}${esc(b.editeur)}</small>${b.note?`<small>${esc(b.note)}</small>`:""}${pcWarnHtml(it)}`
  +(et.length?`<small class="pcet">${PCL("Sur le parcours : ","Along the way: ")}${esc(et.join(" · "))}${b.liste_complete==="oui"?"":" · …"}</small>`:"")
  +`<span class="row"><button class="chip sm" data-pcdur="${esc(x.id)}" title="${PCL("Changer le temps prévu","Change the time planned")}">⏱ ${pcMin(it.e-it.s)}</button><a class="pcinfo" href="${esc(b.source)}" target="_blank" rel="noopener">🗺️ ${PCL("Voir le circuit","See the route")}</a></span>`
  +(dep?`<small>${PCL("Départ : ","Start: ")}${esc(dep)}</small>${gps(x.addr||x.name+", "+x.city,x.lat==null?"":x.lat,x.lon==null?"":x.lon)}`:"")+`</div></li>`}
function pcVisitHtml(it,no,p,d){if(it.x.k==="w")return pcWalkHtml(it,no);const x=it.x,o=x.o,l=x.l,t=x.k==="l"&&l?LT.find(y=>y[0]===l.type):null,kind=x.k==="e"?T(CC[x.e.cat][1]):t?T(t[1]):"";
 const hrs=o.s==="open"&&!["closed","late"].includes(it.f.warn)?(o.fixed?PCL("à ","at ")+hFmt(o.iv[0][0]):o.iv[0][0]===0&&o.iv[0][1]>=1440?PCL("accès libre","open access"):PCL("ouvert ","open ")+hIvTxt(o.iv)+PCL(" ce jour-là"," that day"))+(o.note==="à confirmer"?PCL(" (à confirmer)"," (to be confirmed)"):""):"";
 const fr=l?pcFree(l,d):"";
 return `<li class="pt${["closed","late","short"].includes(it.f.warn)?" bad":""}"><i>${no}</i><div><span class="tm">${hFmt(it.s)} – ${hFmt(it.e)}</span><b>${esc(x.name)}</b><small>${esc([kind,hrs].filter(Boolean).join(" · "))}</small>${pcWarnHtml(it)}${fr==="sunday"||fr==="weekend"?`<span class="op">🎁 ${fr==="sunday"?PCL("Gratuit ce jour-là (1er dimanche du mois)","Free that day (first Sunday of the month)"):PCL("Gratuit ce jour-là (1er week-end du mois)","Free that day (first weekend of the month)")}</span>`:""}<span class="row"><button class="chip sm" data-pcdur="${esc(x.id)}" title="${PCL("Changer le temps prévu sur place","Change the time planned there")}">⏱ ${pcMin(it.e-it.s)}</button>${x.url?`<a class="pcinfo" href="${esc(x.url)}" target="_blank" rel="noopener">${x.k==="e"?T("Voir l'événement"):T(l&&l.type==="vue"?"Source":"Infos et billets")}</a>`:""}</span>${gps(x.addr,x.lat==null?"":x.lat,x.lon==null?"":x.lon)}</div></li>`}
function pcPauseHtml(it,P,p){const lunch=it.k==="r",x=it.x,L=lunch?P.LR:P.LB,tm=`<span class="tm">${hFmt(it.s)}${lunch?" – "+hFmt(it.e):""}</span>`;
 if(!x)return `<li class="pt pause"><i>🍽️</i><div>${tm}<b>${PCL("Pause déjeuner","Lunch break")}</b><small>${PCL("Pas encore de resto conseillé et ouvert ce midi-là ici.","No recommended restaurant open that lunchtime here yet.")}</small><span class="row"><button class="btn alt" data-v="restos">${PCL("Voir les restos","See restaurants")}</button></span></div></li>`;
 const l=x.l,o=x.o,stx=o.s==="open"?`<span class="op">${lunch?"☀️":"🍸"} ${PCL("Ouvert ","Open ")}${esc(hIvTxt((x.ol||o).iv))} ${PCL(lunch?"ce midi-là":"ce jour-là",lunch?"that lunchtime":"that day")}</span>`:o.s==="openday"?`<span class="op">${PCL("Ouvert ce jour-là","Open that day")}</span>`:`<span class="mu">${PCL("Horaires non publiés : appelez avant","Hours not published: call ahead")}</span>`;
 const near=x.dk!=null?`<small>${x.dk<0.15?PCL("Sur le trajet","On the way"):PCL("Détour ≈ ","Detour ≈ ")+kmTxt(x.dk*1.3)}</small>`:"",cur=lunch?p.r:p.b;
 const sel=L.length>1?`<label class="pcpick"><span>🔄 ${PCL("Autre adresse","Another place")}</span><select class="f" data-pcsel="${lunch?"r":"b"}"><option value="">${PCL("La plus pratique sur le trajet","Most convenient on the way")}</option>${L.slice(0,15).map(y=>`<option value="${esc(y.name)}"${cur===y.name?" selected":""}>${esc(y.name)}${y.dk!=null?" · "+kmTxt(y.dk*1.3):""}${y.o.s==="open"?" · "+esc(hIvTxt((y.ol||y.o).iv)):""}</option>`).join("")}</select></label>`:"";
 return `<li class="pt pause"><i>${lunch?"🍽️":"🍸"}</i><div>${tm}<b>${lunch?PCL("Déjeuner : ","Lunch: "):PCL("Un verre : ","A drink: ")}${esc(l.name)}</b><small>${esc([l.cuisine,l.dist].filter(Boolean).join(" · "))}</small>${near}${stx}${pcWarnHtml(it,1)}${l.price?`<small>💶 ${esc(l.price)}</small>`:""}${l.tel?`<span class="row"><a class="btn alt" href="tel:${esc(l.tel.replace(/\s/g,""))}">📞 ${lunch?PCL("Réserver","Book"):PCL("Appeler","Call")}</a></span>`:""}${sel}${gps(x.addr,x.lat==null?"":x.lat,x.lon==null?"":x.lon)}</div></li>`}
// Centre « robuste » (médiane) : un lieu à 14 km ne déforme pas le plan
function pcMid(P){if(!P.length)return null;const a=P.map(x=>+x.lat).sort((x,y)=>x-y),b=P.map(x=>+x.lon).sort((x,y)=>x-y),m=Math.floor(P.length/2);return[a[m],b[m]]}
function pcSketch(P){if(P.length<2)return "";const la=P.reduce((s,x)=>s+x.lat,0)/P.length,kx=Math.cos(la*Math.PI/180),X=P.map(x=>x.lon*kx),Y=P.map(x=>-x.lat);
 const W=340,H_=200,m=24,x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),s=Math.min((W-2*m)/((x1-x0)||1e-9),(H_-2*m)/((y1-y0)||1e-9)),ox=(W-(x1-x0)*s)/2,oy=(H_-(y1-y0)*s)/2;
 const Q=P.map((x,i)=>[(ox+(X[i]-x0)*s).toFixed(1),(oy+(Y[i]-y0)*s).toFixed(1)]);
 const dots=P.map((x,i)=>{if(x.k==="h"&&i&&i===P.length-1)return "";const v=x.k==="l"||x.k==="e"||x.k==="w",lab=x.k==="h"?"🏠":x.k==="r"?"🍽":x.k==="b"?"🍸":String(x.no||"");
  return `<circle cx="${Q[i][0]}" cy="${Q[i][1]}" r="12" fill="${v?"#ffc933":"#ffffff"}" stroke="currentColor" stroke-width="2"/><text x="${Q[i][0]}" y="${(+Q[i][1]+4.5).toFixed(1)}" text-anchor="middle" font-size="${v?13:12}" font-weight="800" fill="#111">${lab}</text>`}).join("");
 return `<svg class="sk" viewBox="0 0 ${W} ${H_}" role="img" aria-label="${PCL("Aperçu du parcours : les étapes dans l'ordre, sans les rues","Route preview: the stops in order, without the streets")}"><polyline points="${Q.map(q=>q.join(",")).join(" ")}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="6 5" stroke-linecap="round" stroke-linejoin="round"/>${dots}</svg>`}
function pcPts(P){const A=[];if(P.H)A.push(P.H);P.items.forEach(it=>{if(it.x)A.push(it.x)});if(P.back)A.push(P.H);return A}
function pcGmode(P,p){return p.mode==="pmr"?(P.items.some(it=>it.tr&&it.tr.how==="bus")||(P.back&&P.back.tr.how==="bus")?"transit":"walking"):PCM[p.mode][3]}
function pcTimeline(c,p,d){const P=pcPlan(c,p,d);if(!P)return `<div class="empty">${PCL("Cochez au moins un lieu ci-dessus, ou touchez une idée toute prête, pour voir votre programme.","Tick at least one place above, or tap a ready-made idea, to see your plan.")}</div>`;
 const li=[];let no=0,km=0,unk=0,prev=P.H;const leg=(tr,a,b)=>{if(!tr)return;if(tr.k!=null)km+=tr.k*1.3;else unk++;li.push(pcLegHtml(tr,a,b,p.mode))};
 if(P.H)li.push(`<li class="pt home"><i>🏠</i><div><span class="tm">${hFmt(P.t0)}</span><b>${PCL("Départ","Start")}</b><small>${esc(P.H.name)}</small></div></li>`);
 P.items.forEach(it=>{if(it.x&&prev)leg(it.tr,prev,it.x);if(it.k==="r"||it.k==="b")li.push(pcPauseHtml(it,P,p));else{it.x.no=++no;li.push(pcVisitHtml(it,no,p,d))}if(it.x&&(it.x.lat!=null||(it.k!=="r"&&it.k!=="b")))prev=it.x});
 if(P.back){leg(P.back.tr,prev,P.H);li.push(`<li class="pt home"><i>🏠</i><div><span class="tm">${hFmt(P.back.arr)}</span><b>${PCL("Retour au logement","Back home")}</b></div></li>`)}
 const bad=P.items.filter(it=>["closed","late","short"].includes(it.f.warn)&&it.k!=="r"&&it.k!=="b").length;
 const pts=pcPts(P),geo=pts.filter(x=>x.lat!=null),mid=pcMid(geo),dd=mid?geo.map(x=>dist(mid[0],mid[1],x.lat,x.lon)):[],far=geo.filter((x,i)=>(x.k==="l"||x.k==="e"||x.k==="w")&&dd[i]>8);
 const ds=dd.slice().sort((a,b)=>a-b),dmax=ds[ds.length-1]||0,dmed=Math.max(.3,ds[Math.floor(ds.length/2)]||0),noSk=far.length||(dmax>5&&dmax/dmed>8)||geo.length<pts.length;
 const links=pts.length>1?pcMaps(pts,pcGmode(P,p)):[],ici=pcMapsIci(P,pcGmode(P,p)),start=pcStart(p,d),asked=(()=>{const a=p.t0.split(":").map(Number);return a[0]*60+a[1]})();
 return (start>asked?`<p class="tip">🕑 ${PCL("Il est déjà plus de ","It's already past ")}${hFmt(asked)} : ${PCL("le programme commence à ","the plan starts at ")}${hFmt(start)}.</p>`:"")
  +`<p class="pcsum">${[`🕙 ${hFmt(P.t0)} → ${hFmt(P.tEnd)}`,km>0.05?`${PCM[p.mode][0]} ≈ ${kmTxt(km)}${unk?PCL(" + trajets non estimés"," + unestimated legs"):""}`:unk?`${PCM[p.mode][0]} ${PCL("trajets dans Google Maps","routes in Google Maps")}`:"",`${no} ${PCL(no>1?"étapes":"étape",no>1?"stops":"stop")}`].filter(Boolean).join(" · ")} <small>(${PCL("heures et trajets estimés","estimated times")})</small></p>`
  +(P.skip?`<p class="note">🍽️ ${P.skip==="start"?PCL("Départ après 13h30 : pas de pause déjeuner prévue.","Starting after 1.30 pm: no lunch break planned."):PCL("Les visites finissent après 14h : pas de pause déjeuner. Raccourcissez une visite (⏱) ou partez plus tôt.","Visits end after 2 pm: no lunch break. Shorten a visit (⏱) or start earlier.")}</p>`:"")
  +(bad?`<p class="cl">⚠️ ${bad>1?bad+PCL(" étapes sont fermées ou trop justes à l'heure prévue"," stops are closed or too tight at the planned time"):PCL("Une étape est fermée ou trop juste à l'heure prévue","One stop is closed or too tight at the planned time")} : ${PCL("changez l'heure de départ ou le jour, ou retirez-la.","change the start time or the day, or remove it.")}</p>`:"")
  +(P.H?"":`<p class="tip">💡 ${PCL("Indiquez votre logement (étape 2) pour partir de chez vous.","Add where you're staying (step 2) to start from there.")}</p>`)
  +(unk?`<p class="note">${PCL("Certains lieux ne sont pas encore placés sur la carte : l'ordre suit alors leurs horaires et le trajet s'ouvre dans Google Maps.","Some places are not located yet: the order then follows their opening hours and the route opens in Google Maps.")}</p>`:"")
  +far.map(x=>`<p class="tip">🚗 ${esc(x.name)} ${PCL("est à ","is ")}${kmTxt(dist(mid[0],mid[1],x.lat,x.lon))}${PCL(" du centre : prévoyez la voiture ou le bus pour cette étape."," from the centre: plan a car or bus for this stop.")}</p>`).join("")
  +(noSk?"":pcSketch(geo))+`<ol class="route">${li.join("")}</ol>`
  +`<div class="row">${ici?`<a class="btn" href="${ici}" target="_blank" rel="noopener">📍 ${PCL("Y aller depuis ma position","Go from my location")}</a>`:""}${links.map((u,i)=>`<a class="btn alt" href="${u}" target="_blank" rel="noopener">🗺️ ${links.length>1?PCL("Partie ","Part ")+(i+1)+PCL(" dans Google Maps"," in Google Maps"):PCL("Ouvrir dans Google Maps","Open in Google Maps")}</a>`).join("")}<button class="btn alt" data-pceve="1">🌙 ${PCL("Et ce soir ?","And tonight?")}</button><button class="btn alt" data-pcsave="1">♥ ${PCL("Enregistrer","Save")}</button><button class="btn alt" data-pcshare="1">${T("Partager")}</button><button class="btn alt" data-pcclear="1">${PCL("Tout décocher","Clear all")}</button></div>`
  +`<p class="note">${PCL("Heures d'arrivée et trajets estimés à vol d'oiseau (+30 %). Horaires relevés sur les sites officiels : vérifiez avant de partir. Sur téléphone sans l'application Google Maps, seules 3 étapes s'affichent : utilisez alors les liens de chaque étape.","Arrival times and travel are estimates (as the crow flies + 30%). Opening hours come from official websites: check before you go. On a phone without the Google Maps app only 3 stops show: use each stop's links instead.")}</p>`}
function pcDays(){const w=today.getDay(),sat=(6-w+7)%7,sun=(7-w)%7;return[[0,T("Aujourd'hui")],[1,PCL("Demain","Tomorrow")],...(sat>1?[[sat,PCL("Samedi","Saturday")]]:[]),...(sun>1?[[sun,PCL("Dimanche","Sunday")]]:[])]}
function progChips(){return `<div class="chips prog"><button class="chip" data-v="journee" aria-pressed="${st.v==="journee"}">☀️ ${PCL("Ma journée","My day")}</button><button class="chip" data-v="soiree" aria-pressed="${st.v==="soiree"}">🌙 ${PCL("Ma soirée","My evening")}</button></div>`}
const PCNOTE={walking:["🚶 Marche estimée à 5 km/h. Au-delà de 2,5 km, le bus est proposé.","🚶 Walking estimated at 5 km/h. Beyond 2.5 km the bus is suggested."],bicycling:["🚲 Vélo estimé à 14 km/h, plus 3 min pour le garer.","🚲 Cycling estimated at 14 km/h, plus 3 min to park."],pmr:["♿ Rythme doux (3,5 km/h). Au-delà de 1 km, l'app conseille le bus ou le tram : Google Maps indique les lignes et leur accès. Vérifiez l'accès fauteuil de chaque lieu sur son site (lien « Infos »).","♿ Gentle pace (3.5 km/h). Beyond 1 km the app suggests the bus or tram: Google Maps shows the lines and their access. Check each place's wheelchair access on its website (« Info » link)."],transit:["🚌 Temps estimés. Google Maps donne les lignes et les horaires exacts.","🚌 Estimated times. Google Maps gives the exact lines and times."],driving:["🚗 Temps estimés, avec 8 min pour se garer. Sous 800 m, on y va à pied.","🚗 Estimated times, with 8 min to park. Under 800 m you walk."]};
function journee(c){const p=pcOf(c),d=pd(p.d);ruLoad(c);const step=(n,t)=>`<h2 class="sec step"><i>${n}</i>${t}</h2>`;
 let h=`<div class="meta sub"><h1>${PCL("Ma journée à ","My day in ")}${esc(c)}</h1><span class="note">${PCL("Choisissez le jour et ce que vous voulez voir : l'app regarde ce qui est ouvert, trouve le meilleur ordre et vous donne l'heure de chaque étape, avec le resto du midi.","Pick the day and what you want to see: the app checks what's open, finds the best order and gives you a time for each stop, lunch included.")}</span></div>`;
 // 1. Quel jour, à quelle heure ?
 const m=METEO.find(x=>x.ville===c&&x.date===p.d),rain=m&&(/pluie|averse|orage|neige/i.test(m.ciel)||+m.pluie>=60);
 const MK=(typeof MARCHES==="undefined"?[]:MARCHES).filter(x=>x.ville===c&&x.jours&&String(x.jours).split(",").map(Number).includes(d.getDay()));
 h+=step(1,PCL("Quel jour, à quelle heure ?","Which day, what time?"))+`<div class="chips">${pcDays().map(x=>`<button class="chip" data-pcday="${x[0]}" aria-pressed="${iso(day(x[0]))===p.d}">${x[1]}</button>`).join("")}<input class="f fd" type="date" id="pc-date" value="${p.d}" min="${iso(today)}" aria-label="Date"></div>`
  +`<label class="pct">🕙 ${PCL("Départ à","Start at")} <input class="f" type="time" id="pc-t0" value="${p.t0}" step="900"></label>`+meteoOf(c,d)
  +(rain?`<p class="tip">☔ ${PCL("Pluie annoncée ce jour-là.","Rain forecast that day.")} <button class="chip sm" data-pcidea="pluie">${PCL("Idées pour un jour de pluie","Rainy-day ideas")}</button></p>`:"")
  +(MK.length?`<p class="wx">🧺 ${PCL(MK.length>1?"Marchés ce jour-là : ":"Marché ce jour-là : ",MK.length>1?"Markets that day: ":"Market that day: ")}${MK.slice(0,3).map(x=>esc(x.nom)).join(" · ")} <button class="chip sm" data-dp="marches" data-dpv="1">${PCL("Voir","See")}</button></p>`:"");
 // 2. D'où partez-vous ?
 h+=step(2,PCL("D'où partez-vous ?","Where do you start from?")+` <small class="mu">${PCL("(facultatif)","(optional)")}</small>`);
 if(p.home)h+=`<div class="pchome"><span>🏠 <b>${esc(p.home.label)}</b></span><button class="btn alt" data-pchomeclr="1">${PCL("Changer","Change")}</button></div>`;
 else{const R=RU[c],has=typeof RUES!=="undefined"&&RUES[c];
  h+=has?`<label class="pcq"><span class="vh">${PCL("Adresse de votre logement","Your address")}</span><input class="f" id="pc-q" type="search" autocomplete="off" enterkeyhint="search" placeholder="${PCL("Votre rue, ex. : 12 rue des Jardins","Your street, e.g. 12 rue des Jardins")}" value="${esc(pcQ)}"${R&&R.L?"":" disabled"}></label>${R&&R.err?`<p class="note">${PCL("Les rues n'ont pas pu être chargées.","Streets could not be loaded.")}</p>`:R&&R.L?"":`<p class="note">${PCL("Chargement des rues…","Loading streets…")}</p>`}<div id="pc-sug" class="pcsl"></div>`
   :`<p class="note">${PCL("La recherche de rue arrive bientôt pour "+esc(c)+". En attendant, partez de votre position ou du premier lieu.","Street search is coming soon for "+esc(c)+". Meanwhile, start from your location or from the first place.")}</p>`;
  h+=`<div class="row"><button class="btn alt" data-pcgeo="1">📍 ${PCL("Partir d'où je suis","Start from where I am")}</button></div>`}
 // 3. Que voulez-vous voir ?
 const A=PL.filter(l=>l.city===c),O=A.map(l=>({l,o:hoursOn(l.hours,d)})),geo=A.filter(pcHas),ref=p.home?[+p.home.lat,+p.home.lon]:pcMid(geo.map(l=>({lat:+l.lat,lon:+l.lon})));
 h+=step(3,PCL("Que voulez-vous voir ?","What do you want to see?"));
 if(!A.length)h+=`<div class="empty">${PCL("Les lieux à voir de "+esc(c)+" arrivent bientôt.","Must-see places in "+esc(c)+" are coming soon.")}</div>`;
 else{const ideas=PCIDEAS.filter(k=>pcIdea(c,k[0],d).length);
  if(ideas.length)h+=`<p class="pcl-t">💡 ${PCL("Idées toutes prêtes pour ce jour-là :","Ready-made ideas for that day:")}</p><div class="chips">${ideas.map(k=>`<button class="chip" data-pcidea="${k[0]}">${k[1]} ${PCL(k[2],k[3])}</button>`).join("")}</div>`;
  let hid=0;h+=`<div class="pcl">`+LT.map(t=>{const G=O.filter(x=>x.l.type===t[0]&&(!p.open||x.o.s!=="closed"||p.stops.includes(x.l.id)));hid+=O.filter(x=>x.l.type===t[0]).length-G.length;if(!G.length)return "";
   return `<h3>${esc(T(t[1]))}</h3>`+G.map(({l,o})=>{const on=p.stops.includes(l.id),k=ref&&pcHas(l)?dist(ref[0],ref[1],+l.lat,+l.lon):0,fr=pcFree(l,d);
    return `<label class="chk pcrow${on?" on":""}"><input type="checkbox" data-pcchk="${esc(l.id)}"${on?" checked":""}><span>${esc(l.name)} ${pcStat(o)}${fr?` <small class="op">🎁 ${fr==="sunday"?PCL("gratuit ce dimanche","free this Sunday"):fr==="weekend"?PCL("gratuit ce jour-là","free that day"):PCL("gratuit","free")}</small>`:""}${k>3?` <small class="far">· ${PCL("à ","")}${kmTxt(k)}${PCL(""," away")}</small>`:""}</span></label>`}).join("")}).join("")+`</div>`;
  h+=`<div class="chips"><button class="chip" data-pctog="open" aria-pressed="${!!p.open}">✓ ${PCL("Seulement ce qui est ouvert ce jour-là","Only what's open that day")}</button></div>`+(hid&&p.open?`<p class="note">${hid} ${PCL(hid>1?"lieux fermés ce jour-là sont masqués.":"lieu fermé ce jour-là est masqué.",hid>1?"places closed that day are hidden.":"place closed that day is hidden.")}</p>`:"")}
 const BW=pcBal(c).map((b,i)=>({b,i,v:p.mode==="bicycling"?(/velo/.test(b.mode)?0:1):p.mode==="pmr"?(/pmr/.test(b.mode)?0:1):(/pied/.test(b.mode)?0:1)})).sort((a,b)=>a.v-b.v||a.i-b.i).map(x=>x.b);
 if(BW.length)h+=`<p class="pcl-t">🧭 ${PCL("Balades conseillées (offices de tourisme et villes) :","Recommended walks (tourist offices and cities):")}</p><div class="pcl">`+BW.map(b=>{const id=pcBid(b),on=p.stops.includes(id);
  return `<label class="chk pcrow${on?" on":""}"><input type="checkbox" data-pcchk="${esc(id)}"${on?" checked":""}><span>${pcIco(b)} ${esc(b.nom)} <small class="mu">· ${esc([b.distance,b.duree].filter(Boolean).join(" · ")||PCL("durée non indiquée","time not stated"))}</small></span></label>`}).join("")+`</div>`
  +(p.mode==="pmr"?`<p class="note">♿ ${BW.some(b=>/pmr/.test(b.mode))?PCL("Seules les balades marquées ♿ sont annoncées accessibles par leurs auteurs. Pour les autres, l'accès en fauteuil n'est pas précisé : renseignez-vous avant.","Only walks marked ♿ are stated as accessible by their authors. For the others, wheelchair access is not stated: check before you go."):PCL("L'accès en fauteuil de ces balades n'est pas précisé par leurs auteurs : renseignez-vous avant.","Wheelchair access for these walks is not stated by their authors: check before you go.")}</p>`:"");
 const E=pcEvs(c,d);if(E.length)h+=`<p class="pcl-t">🖼️ ${PCL("Expos et sorties de la journée :","Exhibitions and daytime outings:")}</p><div class="pcl">`+E.map(({e,t})=>{const on=p.stops.includes(e.id);
  return `<label class="chk pcrow${on?" on":""}"><input type="checkbox" data-pcchk="${esc(e.id)}"${on?" checked":""}><span>${ICO[e.cat]||""} ${esc(e.title)} <small class="mu">· ${esc(shortPlace(e)||c)}${t!=null?" · "+hFmt(t):e.end&&+e.end!==+e.start?" · "+PCL("jusqu'au ","until ")+esc(fmt(e.end,{day:"numeric",month:"long",year:"numeric"})):""}</small></span></label>`}).join("")+`</div>`;
 // 4. Comment et quelles pauses ?
 h+=step(4,PCL("Transport et pauses","Getting around and breaks"))+`<div class="chips">${Object.keys(PCM).map(k=>`<button class="chip" data-pcmode="${k}" aria-pressed="${p.mode===k}">${PCM[k][0]} ${PCL(PCM[k][1],PCM[k][2])}</button>`).join("")}</div><p class="note">${PCL(PCNOTE[p.mode][0],PCNOTE[p.mode][1])}</p>`
  +`<div class="chips"><button class="chip" data-pctog="lunch" aria-pressed="${!!p.lunch}">🍽️ ${PCL("Pause déjeuner","Lunch break")}</button><button class="chip" data-pctog="drink" aria-pressed="${!!p.drink}">🍸 ${PCL("Un verre à la fin","A drink at the end")}</button>${p.home?`<button class="chip" data-pctog="back" aria-pressed="${!!p.back}">🏠 ${PCL("Retour au logement","Back home at the end")}</button>`:""}</div>`;
 return h+step(5,PCL("Votre programme","Your plan"))+pcTimeline(c,p,d)}
function pcText(c){const p=pcOf(c),d=pd(p.d),P=pcPlan(c,p,d);if(!P)return "";const L=[PCL("Ma journée à ","My day in ")+c+" – "+fmt(d,{weekday:"long",day:"numeric",month:"long",year:"numeric"})];let n=0;
 if(P.H)L.push(hFmt(P.t0)+" 🏠 "+PCL("Départ : ","Start: ")+P.H.name);
 P.items.forEach(it=>{const x=it.x;if(it.k==="r"||it.k==="b"){L.push(hFmt(it.s)+(it.k==="r"?"–"+hFmt(it.e)+" 🍽️ ":" 🍸 ")+(x?x.name+" – "+x.addr+(x.l.tel?" – "+x.l.tel:""):PCL("Pause déjeuner","Lunch break")));return}
  L.push(hFmt(it.s)+"–"+hFmt(it.e)+" "+(++n)+". "+(x.k==="w"?pcIco(x.b)+" "+x.name+(x.addr?" – "+PCL("départ : ","start: ")+x.addr:"")+" – "+x.url:x.name+" – "+x.addr))});
 if(P.back)L.push(hFmt(P.back.arr)+" 🏠 "+PCL("Retour","Back home"));
 const pts=pcPts(P);return L.concat(pts.length>1?pcMaps(pts,pcGmode(P,p)):[]).join("\n")}
// Balades conseillées en bas de la page À voir
function pcBalCards(c,q){const B=pcBal(c).filter(b=>!q||(b.nom+" "+b.etapes).toLowerCase().includes(q));if(!B.length)return "";
 return `<h2 class="sec" id="d-bal">🧭 ${PCL("Balades conseillées","Recommended walks")}</h2><p class="note">${PCL("Circuits publiés par les offices de tourisme et les villes. Ajoutez-en un à votre journée : l'app le place au bon moment, avant la nuit.","Routes published by tourist offices and cities. Add one to your day: the app fits it in at the right time, before dark.")}</p><div class="lx">`+B.map(b=>{const et=pcEt(b),has=pcHas(b),addr=b.depart?b.depart+(b.depart.includes(c)?"":", "+c):"";
  return `<article class="l" style="--c:#2e9b57"><h3>${pcIco(b)} ${esc(b.nom)}${b.distance||b.duree?` <small>· ${esc([b.distance,b.duree].filter(Boolean).join(" · "))}</small>`:""}</h3>${et.length?`<p>${PCL("Sur le parcours : ","Along the way: ")}${esc(et.join(" · "))}${b.liste_complete==="oui"?"":" · …"}</p>`:b.note?`<p>${esc(b.note)}</p>`:""}<dl>${addr||has?`<dt>${PCL("Départ","Start")}</dt><dd>${esc(b.depart||PCL("voir le circuit","see the route"))}${gps(addr||b.nom+", "+c,has?b.lat:"",has?b.lon:"")}</dd>`:""}<dt>${PCL("Proposée par","By")}</dt><dd>${esc(b.editeur)}</dd></dl><div class="row"><a class="btn" href="${esc(b.source)}" target="_blank" rel="noopener">🗺️ ${PCL("Voir le circuit","See the route")}</a>${pcBtn({city:c,id:pcBid(b)})}</div></article>`}).join("")+`</div>`}
// Bouton « + Ma journée » sur les fiches À voir, et rappel en haut de la page
function pcBtn(l){const on=pcOf(l.city).stops.includes(l.id);return `<button class="btn ${on?"":"alt"}" data-pcadd="${esc(l.id)}" aria-pressed="${on}">${on?"✓ "+PCL("Dans ma journée","In my day"):"＋ "+PCL("Ma journée","My day")}</button>`}
function pcBar(c){const n=pcOf(c).stops.length;return n?`<button class="pcbar" data-v="journee">☀️ ${n} ${PCL(n>1?"étapes dans ma journée":"étape dans ma journée",n>1?"stops in my day":"stop in my day")} · ${PCL("voir mon programme →","see my plan →")}</button>`:""}
const pcDayOk=e=>["expo","fete","bourse","conference","caritatif"].includes(e.cat);
function pcWire(){const i=document.getElementById("pc-q");if(!i)return;
 i.addEventListener("input",()=>{pcQ=i.value;pcSug(st.city)});i.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();pcQ=i.value;pcSug(st.city);if(pcLast.length)pcPick(0)}});
 i.addEventListener("focus",()=>{pcFoc=true});i.addEventListener("blur",()=>{setTimeout(()=>{if(document.activeElement!==i)pcFoc=false},0)});
 if(pcQ)pcSug(st.city);if(pcFoc&&!i.disabled){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}}
function pcClick(d){const c=st.city,p=pcOf(c);
 if(d.pchome!=null){pcPick(+d.pchome);return 0}
 if(d.pchomeclr){p.home=null;pcSave();return 1}
 if(d.pcgeo){pcGeo();return 0}
 if(d.pcadd){const l=PL.find(x=>x.id===d.pcadd),P=l?pcOf(l.city):p,i=P.stops.indexOf(d.pcadd);
  if(i<0){if(P.stops.length>=12){toast(PCL("12 étapes maximum par journée.","12 stops at most per day."));return 0}P.stops.push(d.pcadd);toast(PCL("Ajouté à votre journée (onglet Programme).","Added to your day (Plans tab)."))}else P.stops.splice(i,1);pcSave();return 1}
 if(d.pcev){const e=EV.find(x=>x.id===d.pcev);if(!e)return 0;if(e.city!==st.city){st.city=e.city;document.getElementById("city").value=e.city;save()}const P=pcOf(e.city),cur=pd(P.d);
  if(!overlap(e,cur,cur))P.d=iso(e.start<today?today:e.start);if(!P.stops.includes(e.id)){if(P.stops.length>=12){toast(PCL("12 étapes maximum par journée.","12 stops at most per day."));return 0}P.stops.push(e.id)}pcSave();st.v="journee";document.getElementById("sheet").classList.remove("on");window.scrollTo(0,0);return 1}
 if(d.pcidea){const ids=pcIdea(c,d.pcidea,pd(p.d)),k=PCIDEAS.find(x=>x[0]===d.pcidea);if(!ids.length){toast(PCL("Rien d'ouvert pour cette idée ce jour-là.","Nothing open for this idea that day."));return 0}
  p.stops=ids;p.r="";p.b="";pcSave();toast(PCL(`« ${k?k[2]:""} » : ${ids.length} étape${ids.length>1?"s":""} ajoutée${ids.length>1?"s":""}. Cochez ou décochez à votre goût.`,`« ${k?k[3]:""} »: ${ids.length} stop${ids.length>1?"s":""} added. Tick or untick as you like.`));return 1}
 if(d.pcdur){const x=pcStop(c,d.pcdur);if(!x)return 0;pcPrep(x,pd(p.d));const cur=pcDur(p,x),nx=PCSTEP.find(v=>v>cur)||PCSTEP[0];p.dur[x.id]=nx;pcSave();return 1}
 if(d.pcmode){p.mode=d.pcmode;pcSave();return 1}
 if(d.pctog){p[d.pctog]=!p[d.pctog];pcSave();return 1}
 if(d.pcday!=null){p.d=iso(day(+d.pcday));pcSave();return 1}
 if(d.pcclear){p.stops=[];p.r="";p.b="";p.dur={};pcSave();return 1}
 if(d.pceve){so={d:pd(p.d),ev:null,r:null,b:null,mood:so.mood||""};st.v="soiree";window.scrollTo(0,0);return 1}
 if(d.pcsave){const x=pcText(c);if(!x)return 0;plans.unshift({txt:x,d:p.d});plans=plans.filter(q=>q.d>=iso(today)).slice(0,10);savePlans();toast(PCL("Journée enregistrée dans Mes favoris.","Day saved in Favourites."));return 0}
 if(d.pcshare){const x=pcText(c);if(!x)return 0;if(navigator.share)navigator.share({text:x}).catch(()=>{});else{try{navigator.clipboard.writeText(x).then(()=>toast(PCL("Programme copié : collez-le où vous voulez.","Plan copied.")),()=>toast(x))}catch(e){toast(x)}}return 0}
 return 0}
document.addEventListener("change",ev=>{const t=ev.target;if(!t||!t.dataset)return;const p=pcOf(st.city);
 if(t.dataset.pcchk){const id=t.dataset.pcchk,i=p.stops.indexOf(id);if(i<0){if(p.stops.length>=12){t.checked=false;toast(PCL("12 étapes maximum par journée.","12 stops at most per day."));return}p.stops.push(id)}else p.stops.splice(i,1);pcSave();render()}
 else if(t.dataset.pcsel){p[t.dataset.pcsel]=t.value;pcSave();render()}
 else if(t.id==="pc-date"){const d=pd(t.value);if(d&&d>=today){p.d=iso(d);pcSave();render()}}
 else if(t.id==="pc-t0"&&/^\d\d:\d\d$/.test(t.value)){p.t0=t.value;pcSave();render()}});
