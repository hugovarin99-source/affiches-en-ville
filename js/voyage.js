// Mon voyage : plusieurs villes sur plusieurs jours (vacances ou voyage), planning jour par jour.
// Ne propose que des données relevées : événements datés, lieux à voir ouverts ce jour-là (horaires officiels), balades, restos des guides.
// Rien n'est inventé : pas d'horaire de train, pas de durée de trajet ; un jour sans événement relevé est signalé comme tel.
const VYL=(fr,en)=>lang==="en"?en:fr;
const VYMAXD=30,VYMAXC=8;
let VY=null;try{VY=JSON.parse(localStorage.getItem("aev-voy")||"null")}catch(e){}
function vyOf(){if(!VY||typeof VY!=="object")VY={};const v=VY;
 if(!["vacances","voyage"].includes(v.kind))v.kind="vacances";
 if(!v.d||v.d<iso(today))v.d=iso(today);
 if(!Array.isArray(v.legs))v.legs=[];
 v.legs=v.legs.filter(l=>l&&CITIES.some(c=>c[0]===l.c)).map(l=>({c:l.c,n:Math.max(1,Math.min(VYMAXD,parseInt(l.n)||1))}));
 if(!v.legs.length)v.legs=[{c:st.city,n:3}];
 return v}
const vySave=()=>{try{localStorage.setItem("aev-voy",JSON.stringify(VY))}catch(e){}};
const vyTotal=v=>v.legs.reduce((s,l)=>s+l.n,0);
// Dernière date d'événement relevée par ville (au-delà, le programme des salles n'est souvent pas encore publié).
const VYLAST={};EV.forEach(e=>{const k=iso(e.end&&e.cat!=="expo"?e.end:e.start);if(!VYLAST[e.city]||k>VYLAST[e.city])VYLAST[e.city]=k});
const VYDAY=["expo","fete","bourse","conference","caritatif","athlete"],VYNIGHT=["concert","spectacle","sport"];
// Rythme : vacances = tranquille, voyage = soutenu. Un jour d'arrivée dans une nouvelle ville compte une visite de moins.
const VYPACE={vacances:{lieux:1,jour:1,soir:1},voyage:{lieux:2,jour:2,soir:1}};
function vyDays(v){const out=[];let d=pd(v.d),prev=null;
 v.legs.forEach((l,li)=>{for(let i=0;i<l.n;i++){out.push({d:new Date(d),c:l.c,li,first:i===0,move:i===0&&prev&&prev!==l.c?prev:null,nights:i===0?(li<v.legs.length-1?l.n:l.n-1):0});d.setDate(d.getDate()+1)}prev=l.c});return out}
function vyPlan(v){const P=VYPACE[v.kind],used=new Set(),rUsed=new Set(),bUsed=new Set();
 return vyDays(v).map(D=>{const c=D.c,d=D.d,k=iso(d),less=D.move?1:0;
  const ok=e=>e.city===c&&!e.fl.includes("a")&&!used.has(e.id)&&overlap(e,d,d);
  const dated=e=>iso(e.start)===k?0:1; // l'événement de ce jour-là passe avant une expo qui dure
  const jour=EV.filter(e=>ok(e)&&VYDAY.includes(e.cat)).sort((a,b)=>dated(a)-dated(b)||(a.start-b.start)).slice(0,Math.max(0,P.jour-less));
  const soir=EV.filter(e=>ok(e)&&VYNIGHT.includes(e.cat)).sort((a,b)=>dated(a)-dated(b)||((hrsOn(b,d)?1:0)-(hrsOn(a,d)?1:0))||(a.start-b.start)).slice(0,P.soir);
  jour.concat(soir).forEach(e=>used.add(e.id));
  const rank={open:0,unknown:1};
  const lieux=PL.filter(l=>l.city===c&&!used.has(l.id)).map(l=>({l,o:typeof hoursOn==="function"?hoursOn(l.hours,d):{s:"unknown"}})).filter(x=>x.o.s!=="closed")
   .sort((a,b)=>(rank[a.o.s]??1)-(rank[b.o.s]??1)).slice(0,Math.max(0,P.lieux-less));
  lieux.forEach(x=>used.add(x.l.id));
  // Une balade officielle le 2e jour dans une ville (ou le 1er si aucun lieu n'est ouvert), une seule fois par balade.
  let bal=null;if(!D.move&&(!D.first||!lieux.length)){bal=pcBal(c).find(b=>!bUsed.has(pcBid(b)))||null;if(bal)bUsed.add(pcBid(bal))}
  const resto=RS.filter(r=>r.city===c&&r.type!=="bar"&&!rUsed.has(r.name)&&(typeof hoursOn!=="function"||hoursOn(r.hours,d).s!=="closed"))[0]||null;
  if(resto)rUsed.add(resto.name);
  return Object.assign({},D,{jour,soir,lieux,bal,resto,late:!VYLAST[c]||k>VYLAST[c]})})}
function vyEvRow(e,d){const h=hrsOn(e,d),t=h?h[1]:"",ty=T(CC[e.cat][1]);
 return `<li><button class="vy-it" data-open="${e.id}">${poster(e)}<span><b>${esc(e.title)}</b><small>${esc(ty)}${t?" · "+esc(t):""}${e.place?" · "+esc(e.place):""}${e.price?" · "+esc(e.price):""}</small></span></button></li>`}
function vyPlRow(x){const l=x.l,t=LT.find(y=>y[0]===l.type),iv=x.o.iv&&x.o.iv.length?(x.o.iv.some(i=>i[1]-i[0]>=1439||i[0]===i[1])?VYL("toute la journée","all day"):x.o.iv.map(i=>hFmt(i[0])+"–"+hFmt(i[1])).join(", ")):"";
 return `<li><a class="vy-it" href="${esc(l.url)}" target="_blank" rel="noopener"><i aria-hidden="true">🏛️</i><span><b>${esc(l.name)}</b><small>${t?esc(T(t[1])):""}${x.o.s==="open"&&iv?" · "+VYL("ouvert ","open ")+esc(iv):x.o.s==="unknown"?" · "+VYL("horaires à vérifier","check opening hours"):""}${l.price?" · "+esc(l.price):""}</small></span></a></li>`}
function vyBalRow(b){return `<li><a class="vy-it" href="${esc(b.source)}" target="_blank" rel="noopener"><i aria-hidden="true">🚶</i><span><b>${esc(b.nom)}</b><small>${VYL("Balade","Walk")}${b.distance?" · "+esc(b.distance):""}${b.duree?" · "+esc(b.duree):""}${b.editeur?" · "+esc(b.editeur):""}</small></span></a></li>`}
function vyRestoRow(r){return `<li><a class="vy-it" href="${esc(r.site||r.srcu||"#")}" target="_blank" rel="noopener"><i aria-hidden="true">🍽️</i><span><b>${esc(r.name)}</b><small>${esc(r.cuisine||"")}${r.src?" · "+VYL("recommandé par ","recommended by ")+esc(r.src):""}${r.tel?" · "+esc(r.tel):""}</small></span></a></li>`}
function vyMoveLink(a,b){const u=`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(a+", France")}&destination=${encodeURIComponent(b+", France")}&travelmode=transit`;
 return `<p class="vy-move">🚆 ${VYL("Trajet","Travel")} ${esc(a)} → ${esc(b)} · <a href="${u}" target="_blank" rel="noopener">${VYL("Voir les trajets","See routes")}</a> · <a href="https://www.sncf-connect.com" target="_blank" rel="noopener">SNCF Connect</a></p>`}
// Hébergements (idée n° 24) : simples liens de recherche par ville et dates, SANS affiliation ni commission.
// Aucune annonce, photo ou prix n'est repris (CGU des sites). Passer à des liens affiliés demande un SIRET, la mention « lien partenaire » et la mise à jour des CGU.
function vyStayLink(c,d,nights){if(!nights)return "";const a=iso(d),e=new Date(d);e.setDate(e.getDate()+nights);const b=iso(e),q=encodeURIComponent(c+", France");
 const L=[["Booking.com",`https://www.booking.com/searchresults.fr.html?ss=${q}&checkin=${a}&checkout=${b}`],["Airbnb",`https://www.airbnb.fr/s/${encodeURIComponent(c+"--France")}/homes?checkin=${a}&checkout=${b}`],["Gîtes de France",`https://www.gites-de-france.com/fr`]];
 return `<p class="vy-move vy-stay">🛏️ ${VYL("Où dormir à ","Where to stay in ")+esc(c)} (${nights} ${VYL(nights>1?"nuits":"nuit",nights>1?"nights":"night")}) · ${VYL("Voir les hébergements :","See places to stay:")} ${L.map(x=>`<a href="${x[1]}" target="_blank" rel="noopener">${x[0]}</a>`).join(" · ")}<small class="note"> ${VYL("Liens simples, sans commission pour l'app.","Plain links, no commission for the app.")}</small></p>`}
function vyDayHtml(x,n){const d=x.d,m=typeof meteoOf==="function"?safe(()=>meteoOf(x.c,d)):"";
 const sec=(t,L)=>L.length?`<h4>${t}</h4><ul class="vy-l">${L.join("")}</ul>`:"";
 const day=sec(VYL("Dans la journée","During the day"),[...x.lieux.map(vyPlRow),...(x.bal?[vyBalRow(x.bal)]:[]),...x.jour.map(e=>vyEvRow(e,d))]);
 const eve=sec(VYL("Le soir","In the evening"),[...x.soir.map(e=>vyEvRow(e,d)),...(x.resto?[vyRestoRow(x.resto)]:[])]);
 const none=!x.jour.length&&!x.soir.length?`<p class="note">${x.late?VYL(`Le programme de ${esc(x.c)} n'est pas encore relevé pour cette date (dernier événement connu : ${VYLAST[x.c]?esc(VYLAST[x.c].split("-").reverse().join("/")):"aucun"}).`,`Events in ${esc(x.c)} are not listed yet for this date.`):VYL(`Aucun événement relevé ce jour-là à ${esc(x.c)}.`,`No event listed that day in ${esc(x.c)}.`)}</p>`:"";
 const ids=[...x.lieux.map(y=>y.l.id),...(x.bal?[pcBid(x.bal)]:[]),...x.jour.map(e=>e.id)];
 return `<article class="vy-day" id="vy-${n}"><header><span class="vy-n">${VYL("Jour","Day")} ${n}</span><h3>${esc(fmt(d,{weekday:"long",day:"numeric",month:"long",year:"numeric"}))} · ${esc(x.c)}</h3>${m||""}</header>`+
 (x.move?vyMoveLink(x.move,x.c):x.first&&n===1?`<p class="vy-move">📍 ${VYL("Arrivée à ","Arrival in ")+esc(x.c)}</p>`:"")+(x.first?vyStayLink(x.c,d,x.nights):"")+day+eve+none+
 (ids.length?`<div class="row"><button class="btn alt" data-vyday="${n-1}">☀️ ${VYL("Détailler ce jour dans Ma journée","Open this day in My day")}</button></div>`:"")+`</article>`}
function vyText(v,P){const L=[VYL(v.kind==="vacances"?"Mes vacances":"Mon voyage",v.kind==="vacances"?"My holiday":"My trip")+" – "+v.legs.map(l=>l.c+" ("+l.n+" "+VYL(l.n>1?"jours":"jour",l.n>1?"days":"day")+")").join(", ")];
 P.forEach((x,i)=>{L.push("");L.push(VYL("Jour ","Day ")+(i+1)+" – "+fmt(x.d,{weekday:"long",day:"numeric",month:"long",year:"numeric"})+" – "+x.c);if(x.move)L.push("  "+VYL("Trajet ","Travel ")+x.move+" → "+x.c);
  x.lieux.forEach(y=>L.push("  • "+y.l.name));if(x.bal)L.push("  • "+VYL("Balade : ","Walk: ")+x.bal.nom);x.jour.forEach(e=>L.push("  • "+e.title+(e.place?" ("+e.place+")":"")));
  x.soir.forEach(e=>{const h=hrsOn(e,x.d);L.push("  • "+VYL("Soir : ","Evening: ")+e.title+(h?" "+h[1]:"")+(e.place?" ("+e.place+")":""))});if(x.resto)L.push("  • "+VYL("Resto : ","Restaurant: ")+x.resto.name)});
 return L.join("\n")}
function voyage(){const v=vyOf(),tot=vyTotal(v);v.legs.forEach(l=>{try{loadPack(l.c)}catch(e){}});
 const opts=c=>CITIES.map(x=>`<option${x[0]===c?" selected":""}>${esc(x[0])}</option>`).join("");
 const step=(n,t)=>`<h2 class="sec step"><i>${n}</i>${t}</h2>`;
 let h=`<div class="meta sub"><h1>🧳 ${VYL("Mon voyage","My trip")}</h1><span class="note">${VYL("Plusieurs villes, plusieurs jours : l'app prépare un planning jour par jour avec les événements relevés, les lieux ouverts ce jour-là, les balades et les restos des guides.","Several cities, several days: a day-by-day plan built from listed events, places open that day, walks and guide restaurants.")}</span></div>`;
 h+=step(1,VYL("Vacances ou voyage ?","Holiday or trip?"))+`<div class="chips">${[["vacances","🏖️",VYL("Vacances","Holiday"),VYL("rythme tranquille : 1 visite et 1 sortie par jour","relaxed: 1 visit and 1 outing a day")],["voyage","🧭",VYL("Voyage","Trip"),VYL("rythme soutenu : 2 visites, 2 sorties de jour et 1 le soir","busy: 2 visits, 2 day outings, 1 evening")]].map(k=>`<button class="chip" data-vykind="${k[0]}" aria-pressed="${v.kind===k[0]}" title="${esc(k[3])}">${k[1]} ${esc(k[2])}</button>`).join("")}</div><p class="note">${esc((v.kind==="vacances"?VYL("Vacances : ","Holiday: "):VYL("Voyage : ","Trip: "))+(v.kind==="vacances"?VYL("rythme tranquille, 1 visite et 1 sortie par jour.","relaxed pace, 1 visit and 1 outing a day."):VYL("rythme soutenu, 2 visites et jusqu'à 3 sorties par jour.","busy pace, 2 visits and up to 3 outings a day.")))}</p>`;
 h+=step(2,VYL("Quand partez-vous ?","When do you leave?"))+`<label class="vy-f">${VYL("Premier jour","First day")}<input class="f" type="date" id="vy-d" value="${v.d}" min="${iso(today)}"></label>`;
 h+=step(3,VYL("Quelle(s) ville(s), combien de jours ?","Which cities, how many days?"))+`<ol class="vy-legs">${v.legs.map((l,i)=>`<li><select class="f" data-vyc="${i}" aria-label="${VYL("Ville","City")} ${i+1}">${opts(l.c)}</select><span class="vy-num"><button class="chip" data-vyn="${i}" data-vyd="-1" aria-label="${VYL("Un jour de moins","One day less")}">−</button><b>${l.n} ${VYL(l.n>1?"jours":"jour",l.n>1?"days":"day")}</b><button class="chip" data-vyn="${i}" data-vyd="1" aria-label="${VYL("Un jour de plus","One day more")}">＋</button></span><span class="vy-ord">${i>0?`<button class="chip" data-vyup="${i}" aria-label="${VYL("Monter","Move up")}">↑</button>`:""}${v.legs.length>1?`<button class="chip" data-vydel="${i}" aria-label="${VYL("Retirer","Remove")}">✕</button>`:""}</span></li>`).join("")}</ol>`+
 (v.legs.length<VYMAXC&&tot<VYMAXD?`<button class="btn alt" data-vyadd="1">＋ ${VYL("Ajouter une ville","Add a city")}</button>`:"")+
 `<p class="note">${VYL(`Total : ${tot} jour${tot>1?"s":""}, du ${fmt(pd(v.d),{day:"numeric",month:"long",year:"numeric"})} au ${fmt(day(Math.round((pd(v.d)-today)/864e5)+tot-1),{day:"numeric",month:"long",year:"numeric"})}. ${VYMAXD} jours et ${VYMAXC} villes au maximum.`,`Total: ${tot} day(s). ${VYMAXD} days and ${VYMAXC} cities at most.`)}</p>`;
 const P=vyPlan(v);
 h+=step(4,VYL("Le planning","The plan"))+`<div class="row vy-act"><button class="btn" data-vyshare="1">📤 ${VYL("Partager / copier","Share / copy")}</button><button class="btn alt" data-vysave="1">♥ ${VYL("Enregistrer dans Mes favoris","Save in Favourites")}</button></div>`+
 `<p class="note">${VYL("Les trajets entre villes ne sont pas calculés : le lien ouvre les itinéraires en transports. Les horaires des lieux viennent des sites officiels ; « horaires à vérifier » quand ils ne sont pas lisibles.","Travel between cities is not computed: the link opens transit routes. Opening hours come from official websites.")}</p>`+
 P.map((x,i)=>vyDayHtml(x,i+1)).join("");
 return h}
function vyClick(d){const v=vyOf();
 if(d.vykind){v.kind=d.vykind;vySave();return 1}
 if(d.vyn!=null){const l=v.legs[+d.vyn];if(!l)return 0;const nn=l.n+(+d.vyd);if(nn<1)return 0;if(+d.vyd>0&&vyTotal(v)>=VYMAXD){toast(VYL(VYMAXD+" jours au maximum.",VYMAXD+" days at most."));return 0}l.n=nn;vySave();return 1}
 if(d.vyadd){if(v.legs.length>=VYMAXC||vyTotal(v)>=VYMAXD)return 0;const last=v.legs[v.legs.length-1].c,ix=CITIES.findIndex(c=>c[0]===last),nx=CITIES.find(c=>!v.legs.some(l=>l.c===c[0]))||CITIES[(ix+1)%CITIES.length];v.legs.push({c:nx[0],n:Math.min(2,VYMAXD-vyTotal(v))});vySave();return 1}
 if(d.vydel!=null){if(v.legs.length>1){v.legs.splice(+d.vydel,1);vySave()}return 1}
 if(d.vyup!=null){const i=+d.vyup;if(i>0){[v.legs[i-1],v.legs[i]]=[v.legs[i],v.legs[i-1]];vySave()}return 1}
 if(d.vyday!=null){const x=vyPlan(v)[+d.vyday];if(!x)return 0;const c=x.c,p=pcOf(c);
  p.d=iso(x.d);p.stops=[...x.lieux.map(y=>y.l.id),...(x.bal?[pcBid(x.bal)]:[]),...x.jour.map(e=>e.id)].slice(0,12);p.r="";p.b="";pcSave();
  st.city=c;document.getElementById("city").value=c;save();st.v="journee";window.scrollTo(0,0);return 1}
 if(d.vyshare||d.vysave){const k=d.vyshare?voyLink(v):"",x=vyText(v,vyPlan(v))+(k?"\n\n"+VYL("Reprendre ce planning dans l'app : ","Open this plan in the app: ")+k:"");
  if(d.vysave){plans.unshift({txt:x,d:v.d});plans=plans.filter(q=>q.d>=iso(today)).slice(0,10);savePlans();toast(VYL("Planning enregistré dans Mes favoris → Programmes.","Plan saved in Favourites."));return 0}
  if(navigator.share)navigator.share({text:x}).catch(()=>{});else{try{navigator.clipboard.writeText(x).then(()=>toast(VYL("Planning copié : collez-le où vous voulez.","Plan copied.")),()=>toast(x))}catch(e){toast(x)}}return 0}
 return 0}
document.addEventListener("change",ev=>{const t=ev.target;if(!t||st.v!=="voyage")return;const v=vyOf();
 if(t.id==="vy-d"){const d=pd(t.value);if(d&&d>=today){v.d=iso(d);vySave();render()}}
 else if(t.dataset&&t.dataset.vyc!=null){const l=v.legs[+t.dataset.vyc];if(l){l.c=t.value;vySave();render()}}});
