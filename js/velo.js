// Parkings et itinéraires vélo (16/12/2026, demande de Hugo « enregistrer des itinéraires de vélo » et
// « renseigner les parkings si la personne vient en voiture ou les parkings vélo »).
// 1) Parkings : parkings/<ville>.json (outils/parkings_osm.py, GéoDataMine = OpenStreetMap, licence ODbL), chargés à la demande.
//    Couches 🅿️ et 🚲 sur la carte (js/carte.js) + bouton « Où se garer ? » dans la fiche d'un événement.
// 2) Itinéraires vélo, sur la carte : calculé (service OSRM vélo de FOSSGIS, routing.openstreetmap.de, 1 requête par calcul),
//    tracé à la main point par point, ou enregistré en roulant (GPS). Gardés sur l'appareil (localStorage « aev-velo »), export GPX.
// Les clics de ce module sont traités ici (écouteur en phase de capture) pour ne pas toucher au gestionnaire général.
const VROUTE="https://routing.openstreetmap.de/routed-bike/route/v1/driving/";
const OSMATT=`© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">${"contributeurs OpenStreetMap"}</a> (ODbL)`;
const PKD={},PKW={};let PKIX=null;
// ---------- Parkings ----------
function pkLoad(c){if(PKD[c])return Promise.resolve(PKD[c]);if(PKW[c])return PKW[c];
 const ix=PKIX?Promise.resolve(PKIX):fetch("parkings/index.json").then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>PKIX=j);
 return PKW[c]=ix.then(j=>{const f=j.villes&&j.villes[c];if(!f)return {c:[],b:[],none:1};return fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()})})
  .then(d=>PKD[c]=d).catch(()=>{delete PKW[c];return null})}
const pkTy=t=>({o:LL("Parking couvert (souterrain ou silo)","Multi-storey / underground"),e:LL("Parking en surface","Surface car park"),v:LL("Sur la voirie","On-street")})[t]||LL("Parking","Car park");
const pkFee=g=>g===1?LL("Gratuit","Free"):g===0?LL("Payant","Paid"):LL("Tarif non renseigné","Price not listed");
function pkCarHtml(p,km){const[la,lo,nom,n,ty,g,pmr,pr,h,url]=p;
 return `<b class="mp-t">🅿️ ${esc(nom||LL("Parking","Car park"))}</b><small>${esc(pkTy(ty))}${n?" · "+n+" "+LL("places","spaces"):""}${km!=null?" · "+kmTxt(km):""}</small>`+
 `<small>${esc(pkFee(g))}${pmr?" · ♿ "+pmr+" "+LL("places PMR","accessible spaces"):""}${pr?" · P+R":""}${h?" · "+LL("hauteur max ","max height ")+String(h).replace(".",",")+" m":""}</small>`+
 `<p>${url?`<a href="${esc(url)}" target="_blank" rel="noopener">${LL("Infos et tarifs","Info & prices")} ↗</a> `:""}${vlGo(la,lo,"🚗")} ${vlBikeBtn(la,lo,nom||LL("Parking","Car park"))}</p>`}
function pkBikeHtml(p,km){const[la,lo,n,cov,sur,pay]=p;
 return `<b class="mp-t">🚲 ${LL("Parking vélo","Bike parking")}</b><small>${n?n+" "+LL("places","spaces"):LL("Nombre de places non renseigné","Capacity not listed")}${cov?" · "+LL("couvert","covered"):""}${sur?" · "+LL("surveillé","guarded"):""}${pay?" · "+LL("abonnement ou payant","subscription or paid"):""}${km!=null?" · "+kmTxt(km):""}</small><p>${vlBikeBtn(la,lo,LL("Parking vélo","Bike parking"))}</p>`}
const vlGo=(la,lo,ic)=>`<a href="https://www.google.com/maps/dir/?api=1&destination=${la},${lo}" target="_blank" rel="noopener">${ic||""} ${LL("Y aller","Directions")} ↗</a>`;
const vlBikeBtn=(la,lo,n)=>`<button class="lk" data-vto="${la},${lo}" data-vtn="${esc(n)}">🚲 ${LL("Itinéraire vélo","Bike route")}</button>`;
// Points de parkings pour la carte (appelé par mpPoints). Vélo : les 1 500 plus proches du centre ou de vous.
function pkPoints(c,P,on){if(!(on("pk")||on("pkv")))return;const D=PKD[c];
 if(!D){pkLoad(c).then(d=>{if(d&&st.v==="carte"&&st.city===c&&typeof mpDraw==="function")mpDraw(false)});MP.pkWait=1;return}MP.pkWait=0;
 if(on("pk"))(D.c||[]).forEach(p=>P.push({k:"pk",lat:p[0],lon:p[1],nom:p[2]||LL("Parking","Car park"),r:p[4]==="o"?9:7,
  sub:[pkTy(p[4]),p[3]?p[3]+" "+LL("places","spaces"):"",pkFee(p[5])].filter(Boolean).join(" · "),html:pkCarHtml(p)}));
 if(on("pkv")){const ref=MP.pkRef||pos||(typeof mpCenter==="function"&&mpCenter(c))||null;let B=(D.b||[]).map(p=>[p,ref?dist(ref[0],ref[1],p[0],p[1]):0]);
  if(B.length>1500){B.sort((a,b)=>a[1]-b[1]);B=B.slice(0,1500)}
  B.forEach(([p])=>P.push({k:"pkv",lat:p[0],lon:p[1],nom:LL("Parking vélo","Bike parking")+(p[2]?" · "+p[2]+" "+LL("places","spaces"):""),r:5,
   sub:[p[3]?LL("couvert","covered"):"",p[4]?LL("surveillé","guarded"):""].filter(Boolean).join(" · "),html:pkBikeHtml(p)}))}}
// Texte sous la carte quand une couche parking est affichée (source et licence, obligatoires).
function pkNote(){if(!(MP.L.includes("pk")||MP.L.includes("pkv")))return "";const D=PKD[st.city];
 if(MP.pkWait&&!D)return LL("Chargement des parkings…","Loading car parks…");
 if(D&&D.none)return LL("Pas encore de parkings pour cette ville.","No car park data for this city yet.");
 return LL("Parkings : ","Car parks: ")+OSMATT+(D&&D.releve?LL(", relevé le ",", as of ")+D.releve:"")+LL(". Places, tarifs et horaires : à vérifier sur place."," . Check spaces, prices and hours on site.")}
// Fiche d'un événement : boutons « Où se garer ? » et « Itinéraire vélo » (seulement si le lieu a des coordonnées).
function pkFicheRow(e){let v=null;try{v=venueOf(e)}catch(err){}if(!v||!(+v.lat))return "";
 return `<div class="row pk-row" style="margin-top:10px"><button class="btn alt" data-pkfor="${esc(e.id)}" aria-expanded="false">🅿️ ${LL("Où se garer ?","Where to park?")}</button><button class="btn alt" data-vfor="${esc(e.id)}">🚲 ${LL("Itinéraire vélo","Bike route")}</button></div><div class="pk-box" id="pkb-${esc(e.id)}" hidden></div>`}
function pkFicheFill(e,box){let v=null;try{v=venueOf(e)}catch(err){}if(!v)return;box.hidden=false;box.innerHTML=`<p class="note">${LL("Recherche des parkings…","Looking for car parks…")}</p>`;
 pkLoad(e.city).then(D=>{if(!D){box.innerHTML=`<p class="note">${LL("Les parkings n'ont pas pu être chargés (hors ligne ?).","Car parks could not be loaded (offline?).")}</p>`;return}
  const near=(L,max,n)=>L.map(p=>[p,dist(+v.lat,+v.lon,p[0],p[1])]).filter(x=>x[1]<=max).sort((a,b)=>a[1]-b[1]).slice(0,n);
  const C=near(D.c||[],1.5,4),B=near(D.b||[],.4,40),bp=B.reduce((s,x)=>s+(x[0][2]||0),0);
  box.innerHTML=`<h3>🚗 ${LL("En voiture","By car")}</h3>`+(C.length?`<ul class="pk-l">${C.map(([p,km])=>`<li>${pkCarHtml(p,km)}</li>`).join("")}</ul>`:`<p class="note">${LL("Aucun parking public connu à moins de 1,5 km.","No known public car park within 1.5 km.")}</p>`)+
  `<h3>🚲 ${LL("À vélo","By bike")}</h3>`+(B.length?`<p>${B.length} ${LL(B.length>1?"emplacements vélo":"emplacement vélo",B.length>1?"bike parking spots":"bike parking spot")} ${LL("à moins de 400 m","within 400 m")}${bp?" ("+bp+" "+LL("places connues","known spaces")+")":""}. ${LL("Le plus proche","Nearest")} : ${kmTxt(B[0][1])}${B[0][0][3]?", "+LL("couvert","covered"):""}.</p>`:`<p class="note">${LL("Aucun parking vélo connu à moins de 400 m.","No known bike parking within 400 m.")}</p>`)+
  `<p class="row"><button class="btn alt" data-pkmap="${esc(e.id)}">🗺️ ${LL("Voir sur la carte","Show on the map")}</button></p><p class="note">${OSMATT}${D.releve?LL(", relevé le ",", as of ")+esc(D.releve):""}. ${LL("À vérifier sur place.","Check on site.")}</p>`})}
// ---------- Itinéraires vélo ----------
let VL={on:0,mode:"route",from:null,to:null,toN:"",pick:"",cur:null,trace:[],rec:null,show:[],msg:""};
let VSAV=[];try{VSAV=JSON.parse(localStorage.getItem("aev-velo")||"[]")||[]}catch(e){VSAV=[]}
const vlSave=()=>{try{localStorage.setItem("aev-velo",JSON.stringify(VSAV.slice(0,60)))}catch(e){toast(LL("Mémoire pleine : supprimez un itinéraire.","Storage full: delete a route."))}};
const vlKm=P=>{let k=0;for(let i=1;i<P.length;i++)k+=dist(P[i-1][0],P[i-1][1],P[i][0],P[i][1]);return k};
const vlMin=km=>Math.max(1,Math.round(km/15*60)); // 15 km/h : allure de ville
const vlDur=m=>m<60?m+" min":Math.floor(m/60)+" h "+String(m%60).padStart(2,"0");
// Ouvre la carte en mode vélo, avec une arrivée éventuelle.
function vlOpen(to,toN){VL.on=1;VL.mode="route";if(to){VL.to=to;VL.toN=toN||"";VL.cur=null}if(!VL.from&&pos)VL.from="me";
 const sh=document.getElementById("sheet");if(sh)sh.classList.remove("on");
 if(st.v==="carte"&&MP.map){vlPanelRefresh();vlDraw();if(to)MP.map.setView(to,Math.max(MP.map.getZoom(),15))}else{st.v="carte";render();window.scrollTo(0,0)}
 if(VL.from&&VL.to)vlRoute()}
function veloPanel(){const n=VSAV.length;
 if(!VL.on)return `<div class="vl-bar"><button class="btn alt" data-vlon="1">🚲 ${LL("Itinéraire vélo","Bike route")}</button>${n?`<button class="btn alt" data-vlon="1" data-vlsaved="1">📒 ${LL("Mes itinéraires","My routes")} (${n})</button>`:""}</div>`;
 return `<section class="vl" id="vl-panel" aria-label="${LL("Itinéraire vélo","Bike route")}">${vlInner()}</section>`}
function vlInner(){const M=[["route","🧭",LL("Calculer","Plan")],["trace","✏️",LL("Tracer","Draw")],["gps","📡",LL("En roulant","Record")]];
 const fromTxt=VL.from==="me"?"📍 "+LL("Ma position","My location"):VL.from?LL("Point choisi sur la carte","Point picked on the map"):"—";
 const toTxt=VL.to?(VL.toN||LL("Point choisi sur la carte","Point picked on the map")):"—";
 let h=`<div class="vl-h"><b>🚲 ${LL("Itinéraire vélo","Bike route")}</b><button class="lk" data-vloff="1" aria-label="${LL("Fermer","Close")}">✕</button></div>`+
 `<div class="chips" role="group">${M.map(m=>`<button class="chip" data-vlm="${m[0]}" aria-pressed="${VL.mode===m[0]}">${m[1]} ${esc(m[2])}</button>`).join("")}</div>`;
 if(VL.mode==="route")h+=`<dl class="vl-ft"><dt>${LL("Départ","From")}</dt><dd>${esc(fromTxt)} ${VL.from==="me"?"":`<button class="lk" data-vlme="1">📍 ${LL("Utiliser ma position","Use my location")}</button>`} <button class="lk" data-vlpick="from" aria-pressed="${VL.pick==="from"}">👆 ${LL("Choisir sur la carte","Pick on the map")}</button></dd>`+
  `<dt>${LL("Arrivée","To")}</dt><dd>${esc(toTxt)} <button class="lk" data-vlpick="to" aria-pressed="${VL.pick==="to"}">👆 ${LL("Choisir sur la carte","Pick on the map")}</button></dd></dl>`+
  `<p class="note">${VL.pick?LL("Touchez la carte pour placer le point.","Tap the map to place the point."):LL("Astuce : dans la bulle d'un lieu, « 🚲 Itinéraire vélo » le choisit comme arrivée.","Tip: “🚲 Bike route” in a place's bubble sets it as destination.")}</p>`+
  `<p class="row"><button class="btn" data-vlgo="1" ${VL.from&&VL.to?"":"disabled"}>${LL("Calculer l'itinéraire","Get the route")}</button>${VL.from&&VL.to?`<button class="btn alt" data-vlswap="1">⇅ ${LL("Inverser","Swap")}</button>`:""}</p>`;
 if(VL.mode==="trace")h+=`<p class="note">${LL("Touchez la carte pour poser les points de votre trajet, dans l'ordre.","Tap the map to add the points of your route, in order.")}</p><p class="row"><button class="btn alt" data-vlundo="1" ${VL.trace.length?"":"disabled"}>↶ ${LL("Annuler le dernier point","Undo last point")}</button><button class="btn alt" data-vlclear="1" ${VL.trace.length?"":"disabled"}>${LL("Tout effacer","Clear")}</button></p>`;
 if(VL.mode==="gps")h+=VL.rec?`<p><b>● ${LL("Enregistrement en cours","Recording")}</b> · ${kmTxt(vlKm(VL.rec.pts))} · ${vlDur(Math.round((Date.now()-VL.rec.t0)/60000))}</p><p class="row"><button class="btn" data-vlstop="1">■ ${LL("Arrêter","Stop")}</button></p><p class="note">${LL("Gardez l'application ouverte et l'écran allumé pendant le trajet.","Keep the app open and the screen on while riding.")}</p>`:
  `<p class="note">${LL("Enregistre votre trajet réel grâce au GPS du téléphone. La position reste sur votre appareil.","Records your actual ride with the phone's GPS. Your position stays on your device.")}</p><p class="row"><button class="btn" data-vlrec="1">● ${LL("Démarrer","Start")}</button></p>`;
 const cur=vlCur();
 if(cur&&cur.pts.length>1)h+=`<div class="vl-res"><p><b>${kmTxt(cur.km)}</b> · ~${vlDur(cur.min)} ${LL("à vélo","by bike")}${cur.src==="osrm"?"":" "+LL("(estimation à 15 km/h)","(estimate at 15 km/h)")}</p>`+
  `<p class="row vl-name"><input id="vl-name" maxlength="60" value="${esc(cur.nom||"")}" aria-label="${LL("Nom de l'itinéraire","Route name")}" placeholder="${LL("Nom de l'itinéraire","Route name")}"><button class="btn" data-vlsave="1">💾 ${LL("Enregistrer","Save")}</button></p></div>`;
 if(VL.msg)h+=`<p class="note vl-msg">${esc(VL.msg)}</p>`;
 if(VSAV.length)h+=`<h3>📒 ${LL("Mes itinéraires vélo","My bike routes")}</h3><ul class="vl-list">${VSAV.map(r=>`<li><div><b>${esc(r.nom)}</b><small>${esc(r.ville||"")} · ${kmTxt(r.km)} · ~${vlDur(r.min)} · ${esc(new Date(r.t).toLocaleDateString(lang==="en"?"en-GB":"fr-FR"))}</small></div><div class="row"><button class="lk" data-vlshow="${r.id}" aria-pressed="${VL.show.includes(r.id)}">${VL.show.includes(r.id)?LL("Masquer","Hide"):LL("Afficher","Show")}</button>${window.self===window.top?`<a class="lk" href="${vlGpx(r)}" download="${esc(r.nom.replace(/[^\wÀ-ÿ -]/g,"").slice(0,40)||"itineraire")}.gpx">GPX</a>`:""}<button class="lk" data-vldel="${r.id}">${LL("Supprimer","Delete")}</button></div></li>`).join("")}</ul><p class="note">${LL("Vos itinéraires restent sur cet appareil. Le fichier GPX s'ouvre dans la plupart des applis vélo et GPS.","Your routes stay on this device. The GPX file opens in most cycling and GPS apps.")}</p>`;
 h+=`<p class="note vl-src">${LL("Itinéraires calculés par le service OSRM vélo de FOSSGIS (routing.openstreetmap.de), données ","Routes computed by the FOSSGIS OSRM bike service (routing.openstreetmap.de), data ")}${OSMATT}. ${LL("Suivez toujours la signalisation et le code de la route.","Always follow road signs and traffic rules.")}</p>`;
 return h}
// Itinéraire en cours selon le mode : {pts,km,min,src,nom}
function vlCur(){if(VL.mode==="route")return VL.cur;if(VL.mode==="trace"){const km=vlKm(VL.trace);return VL.trace.length?{pts:VL.trace,km,min:vlMin(km),src:"trace",nom:VL.traceN||""}:null}
 if(VL.mode==="gps"&&VL.done){return VL.done}return null}
const vlFromPt=()=>VL.from==="me"?pos:VL.from;
function vlRoute(){const a=vlFromPt(),b=VL.to;if(!a||!b)return;VL.msg=LL("Calcul en cours…","Computing…");vlPanelRefresh();
 const ctl=typeof AbortController!=="undefined"?new AbortController():null;const tm=setTimeout(()=>ctl&&ctl.abort(),12000);
 fetch(VROUTE+a[1]+","+a[0]+";"+b[1]+","+b[0]+"?overview=full&geometries=geojson&alternatives=false&steps=false",ctl?{signal:ctl.signal}:{})
 .then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{clearTimeout(tm);const R=j.routes&&j.routes[0];if(!R)throw 0;
  const pts=R.geometry.coordinates.map(c=>[+c[1].toFixed(5),+c[0].toFixed(5)]),km=R.distance/1000;
  VL.cur={pts,km,min:Math.max(1,Math.round(R.duration/60)),src:"osrm",nom:(VL.toN?LL("Vers ","To ")+VL.toN:"")};VL.msg="";vlPanelRefresh();vlDraw(true)})
 .catch(()=>{clearTimeout(tm);const km=dist(a[0],a[1],b[0],b[1]);VL.cur=null;
  VL.msg=LL("Le calcul n'est pas disponible pour le moment (hors ligne ou service occupé). À vol d'oiseau : ","Routing is unavailable right now (offline or busy service). As the crow flies: ")+kmTxt(km)+LL(". Vous pouvez tracer le trajet vous-même (✏️ Tracer).",". You can draw the route yourself (✏️ Draw).");vlPanelRefresh();vlDraw()})}
function vlGpx(r){const x=s=>String(s).replace(/[<&>"]/g,c=>({"<":"&lt;","&":"&amp;",">":"&gt;",'"':"&quot;"})[c]);
 const g=`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Affiches en ville" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>${x(r.nom)}</name><copyright author="OpenStreetMap contributors"><license>https://opendatacommons.org/licenses/odbl/</license></copyright></metadata><trk><name>${x(r.nom)}</name><trkseg>${r.pts.map(p=>`<trkpt lat="${p[0]}" lon="${p[1]}"/>`).join("")}</trkseg></trk></gpx>`;
 return "data:application/gpx+xml;charset=utf-8,"+encodeURIComponent(g)}
function vlPanelRefresh(){const p=document.getElementById("vl-panel");if(p)p.innerHTML=vlInner();else if(st.v==="carte"&&typeof mpRefresh==="function")mpRefresh()}
// Dessin sur la carte : itinéraire en cours (vert), itinéraires enregistrés affichés (violet, pointillés), départ et arrivée.
function vlDraw(fit){if(!MP.map||!window.L)return;if(!VL.layer||!MP.map.hasLayer(VL.layer))VL.layer=L.layerGroup().addTo(MP.map);VL.layer.clearLayers();
 const pin=(p,t,c)=>L.circleMarker(p,{radius:9,color:"#fff",weight:3,fillColor:c,fillOpacity:1}).bindTooltip(t).addTo(VL.layer);
 VSAV.filter(r=>VL.show.includes(r.id)).forEach(r=>L.polyline(r.pts,{color:"#7a3cc7",weight:5,opacity:.8,dashArray:"8 6"}).bindTooltip(esc(r.nom)).addTo(VL.layer));
 if(VL.on){const cur=vlCur();if(cur&&cur.pts.length>1)L.polyline(cur.pts,{color:"#0f8a8a",weight:6,opacity:.9}).addTo(VL.layer);
  if(VL.mode==="trace")VL.trace.forEach((p,i)=>L.circleMarker(p,{radius:i?5:7,color:"#fff",weight:2,fillColor:"#0f8a8a",fillOpacity:1}).addTo(VL.layer));
  if(VL.mode==="gps"&&VL.rec&&VL.rec.pts.length>1)L.polyline(VL.rec.pts,{color:"#e8402a",weight:6}).addTo(VL.layer);
  if(VL.mode==="route"){const a=vlFromPt();if(a)pin(a,LL("Départ","Start"),"#12392e");if(VL.to)pin(VL.to,VL.toN||LL("Arrivée","Destination"),"#e8402a")}
  if(fit&&cur&&cur.pts.length>1)MP.map.fitBounds(L.latLngBounds(cur.pts),{padding:[30,30]})}
 const sh=VSAV.filter(r=>VL.show.includes(r.id));if(fit&&!VL.on&&sh.length)MP.map.fitBounds(L.latLngBounds(sh.flatMap(r=>r.pts)),{padding:[30,30]})}
// Appelé par carteInit une fois la carte créée.
function veloInit(m){m.on("click",ev=>{if(!VL.on||VL.mode==="gps")return;if(VL.pick||VL.mode==="trace")setTimeout(()=>m.closePopup(),0);const p=[+ev.latlng.lat.toFixed(5),+ev.latlng.lng.toFixed(5)];
 if(VL.mode==="trace"){VL.trace.push(p);vlPanelRefresh();vlDraw();return}
 if(VL.mode==="route"){const w=VL.pick||(!VL.from?"from":"to");if(w==="from")VL.from=p;else{VL.to=p;VL.toN=""}VL.pick="";VL.cur=null;vlPanelRefresh();vlDraw();if(VL.from&&VL.to)vlRoute()}});
 vlDraw(VL.on&&!!vlCur());if(MP.focus){m.setView(MP.focus,16);MP.focus=null}else if(VL.on&&VL.to&&!vlCur())m.setView(VL.to,15)}
function vlStartRec(){if(!navigator.geolocation){toast(LL("La localisation n'est pas disponible sur cet appareil.","Location is not available on this device."));return}
 VL.done=null;VL.rec={pts:[],t0:Date.now(),id:navigator.geolocation.watchPosition(p=>{const c=p.coords;if(c.accuracy>50)return;const q=[+c.latitude.toFixed(5),+c.longitude.toFixed(5)],R=VL.rec;if(!R)return;
  const l=R.pts[R.pts.length-1];if(!l||dist(l[0],l[1],q[0],q[1])>.008){R.pts.push(q);pos=[c.latitude,c.longitude]}vlPanelRefresh();vlDraw()},
  ()=>{toast(LL("Position refusée ou introuvable.","Location denied or unavailable."));vlStopRec()},{enableHighAccuracy:true,maximumAge:5000,timeout:20000})};
 try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(w=>VL.rec&&(VL.rec.wl=w)).catch(()=>{})}catch(e){}vlPanelRefresh()}
function vlStopRec(){const R=VL.rec;if(!R)return;try{navigator.geolocation.clearWatch(R.id)}catch(e){}try{R.wl&&R.wl.release()}catch(e){}VL.rec=null;
 const km=vlKm(R.pts);VL.done=R.pts.length>1?{pts:R.pts,km,min:Math.max(1,Math.round((Date.now()-R.t0)/60000)),src:"gps",nom:LL("Trajet du ","Ride on ")+new Date(R.t0).toLocaleDateString(lang==="en"?"en-GB":"fr-FR")}:null;
 if(!VL.done)VL.msg=LL("Trajet trop court pour être enregistré.","Ride too short to save.");vlPanelRefresh();vlDraw()}
function vlClick(d,t){
 if(d.pkfor){const e=EV.find(x=>x.id===d.pkfor),b=document.getElementById("pkb-"+d.pkfor);if(!e||!b)return true;const op=b.hidden;t.setAttribute("aria-expanded",op);if(op)pkFicheFill(e,b);else b.hidden=true;return true}
 if(d.pkmap||d.vfor){const e=EV.find(x=>x.id===(d.pkmap||d.vfor));let v=null;try{v=e&&venueOf(e)}catch(err){}if(!v)return true;
  if(d.vfor){vlOpen([+v.lat,+v.lon],v.name);return true}
  ["pk","pkv"].forEach(k=>{if(!MP.L.includes(k))MP.L.push(k)});mpSave();MP.focus=MP.pkRef=[+v.lat,+v.lon];const sh=document.getElementById("sheet");if(sh)sh.classList.remove("on");st.v="carte";render();window.scrollTo(0,0);return true}
 if(st.v!=="carte")return false;
 if(d.vto){const p=d.vto.split(",").map(Number);if(MP.map)MP.map.closePopup();vlOpen(p,d.vtn);return true}
 if(d.vlon){VL.on=1;if(!VL.from&&pos)VL.from="me";vlPanelRefresh();vlDraw();if(d.vlsaved){const l=document.querySelector(".vl-list");if(l)l.scrollIntoView({behavior:"smooth",block:"center"})}return true}
 if(d.vloff){if(VL.rec)vlStopRec();VL.on=0;VL.pick="";VL.msg="";mpRefresh();vlDraw();return true}
 if(d.vlm){VL.mode=d.vlm;VL.pick="";VL.msg="";vlPanelRefresh();vlDraw();return true}
 if(d.vlpick){VL.pick=VL.pick===d.vlpick?"":d.vlpick;vlPanelRefresh();return true}
 if(d.vlme){if(!navigator.geolocation){toast(LL("La localisation n'est pas disponible sur cet appareil.","Location is not available on this device."));return true}
  navigator.geolocation.getCurrentPosition(p=>{pos=[p.coords.latitude,p.coords.longitude];VL.from="me";VL.cur=null;if(typeof mpMe==="function")mpMe(false);vlPanelRefresh();vlDraw();if(VL.to)vlRoute()},()=>toast(LL("Position refusée ou introuvable.","Location denied or unavailable.")),{timeout:10000,maximumAge:300000});return true}
 if(d.vlgo){vlRoute();return true}
 if(d.vlswap){const a=vlFromPt();VL.from=VL.to;VL.to=a;VL.toN="";VL.cur=null;vlPanelRefresh();vlDraw();vlRoute();return true}
 if(d.vlundo){VL.trace.pop();vlPanelRefresh();vlDraw();return true}
 if(d.vlclear){VL.trace=[];vlPanelRefresh();vlDraw();return true}
 if(d.vlrec){vlStartRec();return true}
 if(d.vlstop){vlStopRec();return true}
 if(d.vlsave){const cur=vlCur();if(!cur||cur.pts.length<2)return true;const i=document.getElementById("vl-name");
  const nom=(i&&i.value.trim())||cur.nom||LL("Itinéraire du ","Route on ")+new Date().toLocaleDateString(lang==="en"?"en-GB":"fr-FR");
  const r={id:"v"+Date.now().toString(36),nom:nom.slice(0,60),ville:st.city,km:Math.round(cur.km*100)/100,min:cur.min,src:cur.src,t:Date.now(),pts:cur.pts.length>2000?cur.pts.filter((p,k)=>k%Math.ceil(cur.pts.length/2000)===0||k===cur.pts.length-1):cur.pts};
  VSAV.unshift(r);vlSave();VL.show=[r.id];if(VL.mode==="trace")VL.trace=[];if(VL.mode==="gps")VL.done=null;if(VL.mode==="route")VL.cur=null;VL.msg="";toast(LL("Itinéraire enregistré","Route saved"));vlPanelRefresh();vlDraw();return true}
 if(d.vlshow){const k=VL.show.indexOf(d.vlshow);if(k>=0)VL.show.splice(k,1);else VL.show.push(d.vlshow);vlPanelRefresh();vlDraw(k<0);return true}
 if(d.vldel){const r=VSAV.find(x=>x.id===d.vldel);if(!r)return true;if(t.dataset.sure!=="1"){t.dataset.sure="1";t.textContent=LL("Confirmer ?","Confirm?");return true}
  VSAV=VSAV.filter(x=>x.id!==d.vldel);VL.show=VL.show.filter(x=>x!==d.vldel);vlSave();vlPanelRefresh();vlDraw();return true}
 return false}
// Écouteur en capture : traite les boutons de ce module avant le gestionnaire général de js/app.js.
window.addEventListener("click",ev=>{const t=ev.target.closest("button");if(!t)return;const d=t.dataset;
 if(!(d.pkfor||d.pkmap||d.vfor||d.vto||Object.keys(d).some(k=>/^vl/.test(k))))return;
 let ok=false;try{ok=vlClick(d,t)}catch(err){console.error(err)}if(ok){ev.stopPropagation();ev.preventDefault()}},true);
