// Carte interactive (16/12/2026, demande de Hugo « la carte interactive avec les activités pour que les gens puissent se repérer,
// en affichant par exemple seulement les restos mis en avant, le ciné ou les différents lieux »).
// Page st.v="carte" (Itinéraire → 🗺️ Carte, et menu ☰). Fond OpenStreetMap avec Leaflet (js/leaflet.js, chargé seulement ici).
// Sans fond de carte (aperçu Claude, hors ligne), les points restent placés et la liste en dessous reste utilisable.
// Mise en avant payante : donnees/sponsorises.tsv → SPONSO ; toujours marquée « Sponsorisé » (voir l'étude de monétisation).
const MAPL=()=>[
 ["ev","🎟️",LL("Événements","Events"),"#e8402a"],
 ["cine","🎬",LL("Cinémas","Cinemas"),"#1f6fd1"],
 ["resto","🍽️",LL("Restaurants","Restaurants"),"#2e9b57"],
 ["bar","🍸",LL("Bars","Bars"),"#7a3cc7"],
 ["voir","🏛️",LL("À voir","Must-see"),"#c97a00"],
 ["salle","🎭",LL("Salles","Venues"),"#b0306a"],
 ["marche","🧺",LL("Marchés","Markets"),"#5b6b2f"],
 ["pk","🅿️",LL("Parkings","Car parks"),"#3554a5"],
 ["pkv","🚲",LL("Parkings vélo","Bike parking"),"#0f8a8a"],
 ["sponso","⭐",LL("Mis en avant","Featured"),"#d4a000"]];
let MP={L:["ev","cine","resto"],w:"week",rq:"",map:null,grp:null,me:null,pts:[],city:null,more:0,tileKO:0};
try{const s=JSON.parse(localStorage.getItem("aev-carte")||"null");if(s&&Array.isArray(s.L))Object.assign(MP,{L:s.L,w:s.w||"week",rq:s.rq||""})}catch(e){}
const mpSave=()=>{try{localStorage.setItem("aev-carte",JSON.stringify({L:MP.L,w:MP.w,rq:MP.rq}))}catch(e){}};
const okG=(a,b)=>a!==""&&a!=null&&b!==""&&b!=null&&!isNaN(+a)&&!isNaN(+b)&&+a!==0;
// Établissements sponsorisés en cours (ville, type, nom, debut, fin) : seulement entre les deux dates.
function sponsoOf(c){const S=typeof SPONSO==="undefined"?[]:SPONSO,t=iso(today);return S.filter(s=>s.ville===c&&(!s.debut||s.debut<=t)&&(!s.fin||s.fin>=t))}
const isSponso=(c,nom)=>sponsoOf(c).some(s=>s.nom.toLowerCase()===String(nom).toLowerCase());
// Fenêtre de dates des événements affichés sur la carte.
function mpRange(){if(MP.w==="all")return[today,day(3650)];const s=st.when;st.when=MP.w;let r=null;try{r=range()}finally{st.when=s}return r||[today,day(3650)]}
// Tous les points de la ville pour les rubriques choisies : {k, lat, lon, nom, html, sp}
function mpPoints(c){const on=k=>MP.L.includes(k),P=[],SPN=sponsoOf(c).map(s=>s.nom.toLowerCase());
 const gl=(lat,lon)=>okG(lat,lon)?[+lat,+lon]:null;
 const btnMaps=(q,lat,lon)=>`<a href="https://www.google.com/maps/dirch/?api=1&destination=${encodeURIComponent(lat+","+lon)}" target="_blank" rel="noopener">${LL("Y aller","Directions")} ↗</a>${typeof vlBikeBtn==="function"?" "+vlBikeBtn(lat,lon,q):""}`;
 const sp=nom=>SPN.includes(String(nom).toLowerCase());
 const tag=`<span class="mp-sp">${LL("Sponsorisé","Sponsored")}</span>`;
 if(on("ev")){const [lo,hi]=mpRange(),byV={};
  EV.filter(e=>e.city===c&&!e.fl.includes("a")&&overlap(e,lo,hi)).forEach(e=>{const v=venueOf(e);if(!v||!okG(v.lat,v.lon))return;const k=(+v.lat).toFixed(4)+","+(+v.lon).toFixed(4);(byV[k]=byV[k]||{v,L:[]}).L.push(e)});
  Object.values(byV).forEach(({v,L})=>{L.sort((a,b)=>a.date-b.date);const a=adrOf(L[0]);
   P.push({k:"ev",lat:+v.lat,lon:+v.lon,nom:v.name,n:L.length,sub:L.length>1?L.length+" "+LL("événements","events"):when(L[0]),
    html:`<b class="mp-t">${esc(v.name)}</b>${a?`<small>${esc(a.a)}</small>`:""}<ul class="mp-ev">${L.slice(0,6).map(e=>`<li><button data-open="${esc(e.id)}"><i style="background:${(CC[e.cat]||[])[2]||"#e8402a"}"></i>${esc(e.title)}<small>${esc(when(e))}</small></button></li>`).join("")}</ul>${L.length>6?`<small>${LL("et "+(L.length-6)+" autre(s) : voir l'agenda","and "+(L.length-6)+" more in the agenda")}</small>`:""}<p>${btnMaps(v.name,v.lat,v.lon)}</p>`})})}
 if(on("cine"))CINES.filter(x=>x[0]===c).forEach(x=>{const g=gl(x[6],x[7]);if(!g)return;const n=(x[3]||[]).filter(Boolean).length;
  P.push({k:"cine",lat:g[0],lon:g[1],nom:x[1],sub:n?n+" "+LL("films à l'affiche","films showing"):"",html:`<b class="mp-t">🎬 ${esc(x[1])}</b><small>${esc(x[2])}</small>${n?`<p>${n} ${LL("films à l'affiche","films showing")}</p>`:""}<p><button class="lk" data-cp="seances">${LL("Voir les séances","Showtimes")} →</button> ${btnMaps(x[1],g[0],g[1])}</p>`})});
 const rk=MP.rq;
 RS.filter(r=>r.city===c).forEach(r=>{const k=r.type==="bar"?"bar":"resto",s=sp(r.name),g=gl(r.lat,r.lon);if(!g)return;
  if(!(on(k)||(s&&on("sponso"))))return;
  if(k==="resto"&&on("resto")&&!(s&&on("sponso"))&&rk&&!(rk==="etoile"?/étoile/i.test(r.dist):/bib/i.test(r.dist)))return;
  P.push({k:s?"sponso":k,lat:g[0],lon:g[1],nom:r.name,sp:s,sub:(s?LL("Sponsorisé","Sponsored")+" · ":"")+(r.dist||r.cuisine||""),
   html:`${s?tag:""}<b class="mp-t">${esc(r.name)}</b><small>${esc([r.cuisine,r.price].filter(Boolean).join(" · "))}</small>${r.dist?`<p class="mp-d">${esc(r.dist)}</p>`:""}<small>${esc(r.addr)}</small>${r.hours?`<small>🕐 ${esc(r.hours)}</small>`:""}<p>${r.tel?`<a href="tel:${esc(r.tel.replace(/\s/g,""))}">📞 ${esc(r.tel)}</a> `:""}${r.site?`<a href="${esc(r.site)}" target="_blank" rel="noopener">${LL("Site","Website")} ↗</a> `:""}${btnMaps(r.name,g[0],g[1])}</p>`})});
 PL.filter(l=>l.city===c).forEach(l=>{const s=sp(l.name),g=gl(l.lat,l.lon);if(!g||!(on("voir")||(s&&on("sponso"))))return;
  P.push({k:s?"sponso":"voir",lat:g[0],lon:g[1],nom:l.name,sp:s,sub:(s?LL("Sponsorisé","Sponsored")+" · ":"")+(l.type||""),html:`${s?tag:""}<b class="mp-t">🏛️ ${esc(l.name)}</b><small>${esc(l.addr)}</small>${l.hours?`<small>🕐 ${esc(l.hours)}</small>`:""}<p><button class="lk" data-dp="avoir" data-dpv="1">${LL("Voir la fiche","Details")} →</button> ${btnMaps(l.name,g[0],g[1])}</p>`})});
 SP.filter(l=>l.city===c).forEach(l=>{const s=sp(l.name),g=gl(l.lat,l.lon);if(!g||!(on("salle")||(s&&on("sponso"))))return;
  P.push({k:s?"sponso":"salle",lat:g[0],lon:g[1],nom:l.name,sp:s,sub:(s?LL("Sponsorisé","Sponsored")+" · ":"")+(l.type||""),html:`${s?tag:""}<b class="mp-t">🎭 ${esc(l.name)}</b><small>${esc(l.addr)}</small><p>${l.site?`<a href="${esc(l.site)}" target="_blank" rel="noopener">${LL("Site","Website")} ↗</a> `:""}${btnMaps(l.name,g[0],g[1])}</p>`})});
 if(on("marche"))(typeof MARCHES==="undefined"?[]:MARCHES).filter(m=>m.ville===c).forEach(m=>{const g=gl(m.lat,m.lon);if(!g)return;
  const J=String(m.jours||"").split(",").filter(Boolean).map(n=>(lang==="en"?DAYS:JOURS)[+n%7]).join(", ");
  P.push({k:"marche",lat:g[0],lon:g[1],nom:m.nom,sub:J,html:`<b class="mp-t">🧺 ${esc(m.nom)}</b>${m.adresse?`<small>${esc(m.adresse)}</small>`:""}${J?`<small>${esc(J)}${m.horaires?" · "+esc(m.horaires):""}</small>`:""}<p>${btnMaps(m.nom,g[0],g[1])}</p>`})});
 if(typeof pkPoints==="function")pkPoints(c,P,on);
 return P}
// Centre de la ville : médiane de tous les points connus (écarte les lieux isolés loin du centre).
function mpCenter(c){const A=[];EV.forEach(e=>{if(e.city===c&&okG(e.lat,e.lon))A.push([+e.lat,+e.lon])});[...PL,...SP,...RS].forEach(l=>{if(l.city===c&&okG(l.lat,l.lon))A.push([+l.lat,+l.lon])});
 if(!A.length)return null;const md=i=>{const s=A.map(a=>a[i]).sort((x,y)=>x-y);return s[s.length>>1]};return[md(0),md(1)]}
function cartePage(){const c=st.city,S=sponsoOf(c),mp=MAPL();
 const chip=x=>`<button class="chip mp-c" data-ml="${x[0]}" aria-pressed="${MP.L.includes(x[0])}"><i style="background:${x[3]}"></i>${x[1]} ${esc(x[2])}</button>`;
 const W=[["today",LL("Aujourd'hui","Today")],["we",LL("Ce week-end","This weekend")],["week",LL("7 jours","7 days")],["all",LL("Tout","All")]];
 const R=[["",LL("Tous","All")],["etoile",LL("Étoilés","Starred")],["bib","Bib Gourmand"]];
 return progNav()+`<div class="meta"><h1>${LL("La carte de ","Map of ")+esc(c)}</h1><span class="note mp-hint">${LL("Choisissez ce que vous voulez voir. Touchez un point pour le détail.","Pick what to show. Tap a dot for details.")}</span></div>`+
 `<div class="chips scroll mp-ch" role="group" aria-label="${LL("Afficher","Show")}">${mp.map(chip).join("")}</div>`+
 (MP.L.includes("ev")?`<div class="chips scroll mp-sub" role="group" aria-label="${LL("Quand ?","When?")}"><span class="fl">🎟️ ${LL("Quand ?","When?")}</span>${W.map(w=>`<button class="chip" data-mw="${w[0]}" aria-pressed="${MP.w===w[0]}">${esc(w[1])}</button>`).join("")}</div>`:"")+
 (MP.L.includes("resto")?`<div class="chips scroll mp-sub" role="group" aria-label="${LL("Restaurants","Restaurants")}"><span class="fl">🍽️ ${LL("Restos","Restaurants")}</span>${R.map(w=>`<button class="chip" data-mr="${w[0]}" aria-pressed="${MP.rq===w[0]}">${esc(w[1])}</button>`).join("")}</div>`:"")+
 (MP.L.includes("sponso")&&!S.length?`<p class="note mp-none">⭐ ${LL("Aucun établissement mis en avant à "+esc(c)+" pour le moment. Les mises en avant payantes portent toujours la mention « Sponsorisé ».","No featured place in "+esc(c)+" yet. Paid placements are always labelled “Sponsored”.")}</p>`:"")+
 (typeof veloPanel==="function"?veloPanel():"")+`<div class="mp-wrap"><div id="mp" class="mp" role="region" aria-label="${LL("Carte","Map")}"></div><button class="mp-me" type="button" data-mme="1" aria-label="${LL("Me situer","Show my position")}">📍 ${LL("Me situer","Locate me")}</button></div>`+
 `<p class="note" id="mp-info"></p><p class="note" id="pk-note"></p><ul class="mp-list" id="mp-list"></ul>`}
// Chargement de Leaflet (une seule fois), puis construction de la carte.
function mpLeaflet(cb){if(window.L&&L.map)return cb(true);if(window.__lfw){window.__lfw.push(cb);return}window.__lfw=[cb];
 const done=ok=>{const q=window.__lfw;window.__lfw=null;q.forEach(f=>f(ok))};
 const l=document.createElement("link");l.rel="stylesheet";l.href="css/leaflet.css";document.head.appendChild(l);
 const s=document.createElement("script");s.src="js/leaflet.js";s.onload=()=>done(!!window.L);s.onerror=()=>done(false);document.head.appendChild(s)}
function carteInit(){const c=st.city;MP.more=0;
 mpLeaflet(ok=>{const box=document.getElementById("mp");if(!box||st.v!=="carte")return;
  if(!ok){box.classList.add("off");box.innerHTML=`<p>${LL("La carte n'a pas pu se charger. La liste ci-dessous reste disponible.","The map could not load. The list below is still available.")}</p>`;mpDraw(false);return}
  if(MP.map){try{MP.map.remove()}catch(e){}}
  const ce=mpCenter(c)||[46.6,2.4];MP.tileKO=0;MP.city=c;
  const m=L.map(box,{zoomControl:true,attributionControl:true,preferCanvas:true}).setView(ce,ce?14:6);MP.map=m;
  const t=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(m);
  t.on("tileerror",()=>{if(++MP.tileKO===4){box.classList.add("notiles");const i=document.getElementById("mp-info");if(i)i.dataset.nt="1";mpInfo()}});
  MP.grp=L.featureGroup().addTo(m);if(pos)mpMe(false);mpDraw(true);if(typeof veloInit==="function")veloInit(m)})}
function mpInfo(){const pk=document.getElementById("pk-note");if(pk)pk.innerHTML=typeof pkNote==="function"?pkNote():"";const i=document.getElementById("mp-info");if(!i)return;const n=MP.pts.length;
 i.textContent=(n?n+" "+LL(n>1?"points sur la carte":"point sur la carte",n>1?"places on the map":"place on the map"):LL("Aucun point pour ces choix. Essayez une autre rubrique ou « Tout ».","Nothing for these choices. Try another section or “All”."))+(i.dataset.nt?" · "+LL("Fond de carte indisponible ici : les points restent placés les uns par rapport aux autres.","Base map unavailable here: dots keep their relative positions."):"")}
function mpDraw(fit){const c=st.city,P=mpPoints(c),col=Object.fromEntries(MAPL().map(x=>[x[0],x[3]]));
 const C=mpCenter(c);P.forEach(p=>p.km=pos?dist(pos[0],pos[1],p.lat,p.lon):C?dist(C[0],C[1],p.lat,p.lon):0);
 P.sort((a,b)=>(b.sp?1:0)-(a.sp?1:0)||(a.k==="pkv"?1:0)-(b.k==="pkv"?1:0)||a.km-b.km);MP.pts=P;
 if(MP.map&&MP.grp){MP.grp.clearLayers();
  P.forEach((p,i)=>{let mk;
   if(p.sp)mk=L.marker([p.lat,p.lon],{icon:L.divIcon({className:"mp-star",html:"⭐",iconSize:[30,30],iconAnchor:[15,15]}),zIndexOffset:1000,title:p.nom+" ("+LL("Sponsorisé","Sponsored")+")"});
   else mk=L.circleMarker([p.lat,p.lon],{radius:p.r||(p.n>1?Math.min(8+p.n,16):8),color:"#fff",weight:2,fillColor:col[p.k],fillOpacity:.95});
   mk.bindPopup(`<div class="mp-pop">${p.html}</div>`,{maxWidth:280,autoPanPadding:[20,60]});p.mk=mk;mk.addTo(MP.grp)});
  if(fit){let near=C?P.filter(p=>dist(C[0],C[1],p.lat,p.lon)<4):P;if(C&&near.length<5)near=P.filter(p=>dist(C[0],C[1],p.lat,p.lon)<15);if(near.length>1)MP.map.fitBounds(L.latLngBounds(near.map(p=>[p.lat,p.lon])),{padding:[24,24],maxZoom:16});else if(near.length)MP.map.setView([near[0].lat,near[0].lon],16)}}
 mpInfo();mpList()}
function mpList(){const u=document.getElementById("mp-list");if(!u)return;const ico=Object.fromEntries(MAPL().map(x=>[x[0],x[1]])),N=30+MP.more;
 u.innerHTML=MP.pts.slice(0,N).map((p,i)=>`<li><button data-mpt="${i}"><span aria-hidden="true">${ico[p.k]}</span><b>${esc(p.nom)}</b>${p.sp?`<span class="mp-sp">${LL("Sponsorisé","Sponsored")}</span>`:""}<small>${esc(p.sub||"")}${pos&&p.km!=null?" · "+kmTxt(p.km):""}</small></button></li>`).join("")+
 (MP.pts.length>N?`<li><button class="btn alt" data-mmore="1">${LL("Afficher plus","Show more")} (${MP.pts.length-N})</button></li>`:"")}
function mpMe(center){if(!MP.map||!pos)return;if(MP.me)MP.me.remove();MP.me=L.circleMarker(pos,{radius:9,color:"#fff",weight:3,fillColor:"#1f6fd1",fillOpacity:1}).bindTooltip(LL("Vous êtes ici","You are here")).addTo(MP.map);if(center)MP.map.setView(pos,15)}
// Clics propres à la carte : appelé par le gestionnaire général (js/app.js) ; renvoie true si le clic est traité ici.
function mapClick(d){if(st.v!=="carte")return false;
 if(d.ml){const k=d.ml,i=MP.L.indexOf(k);if(i>=0)MP.L.splice(i,1);else MP.L.push(k);mpSave();mpRefresh();return true}
 if(d.mw){MP.w=d.mw;mpSave();mpRefresh();return true}
 if(d.mr!=null){MP.rq=d.mr;mpSave();mpRefresh();return true}
 if(d.mmore){MP.more+=30;mpList();return true}
 if(d.mpt!=null){const p=MP.pts[+d.mpt];if(p&&MP.map&&p.mk){MP.map.setView([p.lat,p.lon],Math.max(MP.map.getZoom(),16),{animate:false});p.mk.openPopup();document.getElementById("mp").scrollIntoView({behavior:"smooth",block:"center"})}else if(p){const w=document.getElementById("mp-info");if(w)w.scrollIntoView()}return true}
 if(d.mme){if(!navigator.geolocation){toast(LL("La localisation n'est pas disponible sur cet appareil.","Location is not available on this device."));return true}
  navigator.geolocation.getCurrentPosition(p=>{pos=[p.coords.latitude,p.coords.longitude];mpMe(true);mpDraw(false)},()=>toast(LL("Position refusée ou introuvable.","Location denied or unavailable.")),{timeout:10000,maximumAge:300000});return true}
 return false}
// Change les filtres sans recréer la carte (on garde le zoom et la position).
function mpRefresh(){const m=document.getElementById("main"),y=window.scrollY;const keep=MP.map&&MP.city===st.city?document.getElementById("mp"):null;
 if(keep)keep.remove();m.innerHTML=cartePage();if(keep){document.getElementById("mp").replaceWith(keep);MP.map.invalidateSize();mpDraw(false)}else carteInit();window.scrollTo(0,y)}
