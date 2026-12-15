// Recommander à d'autres : un lien qui ouvre la même chose dans l'app de la personne qui le reçoit.
// #ev=<id>        un événement (sa fiche s'ouvre)
// #sel=<id>,<id>  une sélection d'affiches (page « Sélection recommandée », avec « Tout ajouter à mes favoris »)
// #voy=<code>     un planning Mon voyage (type, départ, villes et nombre de jours)
// Rien n'est envoyé à un serveur : tout tient dans le lien.
const APP_URL="https://affichesenville.fr/"; // adresse du site une fois en ligne (ex. https://affichesenville.fr/) ; vide = adresse de la page si elle est publique
const RL=(f,e)=>lang==="en"?e:f;
function appBase(){if(APP_URL)return APP_URL.replace(/#.*$/,"");const l=location;if(!/^https?:$/.test(l.protocol))return "";if(/claude|anthropic/.test(l.hostname))return "";return l.origin+l.pathname}
function appLink(h){const b=appBase();return b?b+"#"+h:""}
function b64u(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function unb64u(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return decodeURIComponent(escape(atob(s)))}
function shareText(txt,title){if(navigator.share){navigator.share(title?{title,text:txt}:{text:txt}).catch(()=>{});return}
 try{navigator.clipboard.writeText(txt).then(()=>toast(RL("Copié : collez-le dans un message.","Copied: paste it in a message.")),()=>toast(txt))}catch(e){toast(txt)}}
// Texte d'une sélection d'événements : titre, date, lieu, lien de réservation, puis le lien vers l'app.
function selText(L){const lines=L.map(e=>`• ${e.title} – ${when(e,1)}${e.place?", "+e.place:""}, ${e.city}${e.url?"\n  "+e.url:""}`);
 const k=appLink("sel="+L.map(e=>e.id).join(","));
 return RL("Mes sorties recommandées :","My recommended outings:")+"\n"+lines.join("\n")+(k?"\n\n"+RL("Tout voir et l'ajouter à vos favoris : ","See them all and save them: ")+k:"")}
function recoBar(){const L=list(true);if(!L.length)return "";
 return `<div class="reco-bar"><p>${RL("Recommandez vos coups de cœur à un ami : il reçoit la liste avec les dates et les liens pour réserver.","Recommend your favourites to a friend: they get the list with dates and booking links.")}</p><button class="btn" data-recosel="1">📤 ${RL("Recommander ma sélection","Recommend my selection")} (${L.length})</button></div>`}
// Page ouverte par un lien #sel=…
function recoPage(){const ids=st.reco||[],L=ids.map(id=>EV.find(e=>e.id===id)).filter(Boolean),gone=ids.length-L.length;
 const all=L.length&&L.every(e=>favs.includes(e.id));
 return `<div class="meta"><h1>${RL("Sélection recommandée","Recommended selection")}</h1><span class="note">${RL("Quelqu'un vous recommande ces sorties.","Someone recommends these outings to you.")}${gone?" "+RL(gone+" sortie(s) ne sont plus à l'affiche.",gone+" outing(s) are no longer listed."):""}</span></div>`+
  (L.length?`<div class="row"><button class="btn${all?" alt":""}" data-recoadd="1">${all?"✓ "+RL("Dans vos favoris","In your favourites"):"♥ "+RL("Tout ajouter à mes favoris","Save them all")}</button></div><div class="wall">${L.map(card).join("")}</div>`:`<div class="empty">${RL("Ces sorties sont passées ou ne sont plus relevées.","These outings are over or no longer listed.")}</div>`)}
// Lecture du lien à l'ouverture de l'app.
function readHash(){const h=(location.hash||"").slice(1);if(!h)return;const m=h.match(/^(ev|sel|voy)=(.+)$/);if(!m)return;
 try{if(m[1]==="ev"){const e=EV.find(x=>x.id===decodeURIComponent(m[2]));if(e){st.city=e.city;st.v="agenda";setTimeout(()=>openSheet(e.id),300)}}
  else if(m[1]==="sel"){st.reco=decodeURIComponent(m[2]).split(",").slice(0,40);st.v="reco"}
  else if(m[1]==="voy"){const o=JSON.parse(unb64u(m[2]));if(o&&Array.isArray(o.l)){VY={kind:o.k==="v"?"voyage":"vacances",d:o.d,legs:o.l.map(x=>({c:x[0],n:x[1]}))};vySave();st.v="voyage";setTimeout(()=>toast(RL("Planning reçu : il remplace votre brouillon de voyage.","Plan received: it replaces your trip draft.")),400)}}}
 catch(e){console.error(e)}
 try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}}
function voyLink(v){return appLink("voy="+b64u(JSON.stringify({k:v.kind==="voyage"?"v":"c",d:v.d,l:v.legs.map(x=>[x.c,x.n])})))}
document.addEventListener("click",ev=>{const t=ev.target.closest("button");if(!t)return;const d=t.dataset;
 if(d.recosel){shareText(selText(list(true)),RL("Mes sorties recommandées","My recommended outings"))}
 else if(d.recoadd){(st.reco||[]).forEach(id=>{if(EV.some(e=>e.id===id)&&!favs.includes(id))favs.push(id)});save();toast(RL("Ajouté à vos favoris.","Saved to your favourites."));render()}});
readHash();
