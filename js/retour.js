// Retour : chaque changement d'écran (onglet, rubrique, fiche, menu ☰, stories, recherche) devient une étape de l'historique.
// Le geste ou bouton retour d'Android (et Précédent dans un navigateur) ramène à l'écran d'avant,
// avec la sélection telle qu'elle était : rubrique, filtres (quand, type, gratuit…), recherche, position dans la page.
// Au premier écran : retour ramène à « À la une » ; de là, l'APK demande un second retour pour quitter (MainActivity).
// Chargé après app.js : enveloppe render().
(function(){
const NAV=["v","ap","cp","fp","dp","pg","lp"];                         // ce qui fait un nouvel écran
const KEEP=NAV.concat(["cat","when","free","fam","near","q","back","reco"]); // ce qu'on remet en place au retour
let restoring=false,skip=0,lastY=0,toHome=false;
const key=s=>NAV.map(k=>s[k]==null?"":s[k]).join("|");
function snap(){const o={};KEEP.forEach(k=>{if(st[k]!==undefined)o[k]=st[k]});try{o.rk=rk}catch(e){}o.y=lastY;return o}
function isOn(id){const el=document.getElementById(id);return !!(el&&el.classList.contains("on"))}
// Fenêtres ouvertes par-dessus l'écran, de la plus basse à la plus haute.
function overlays(){const L=[];if(isOn("story"))L.push("story");if(isOn("sheet"))L.push(document.querySelector("#sheet .menu")?"menu":"fiche");return L.join(",")}
function closeOverlays(keep){const k=(keep||"").split(",");
 if(isOn("sheet")&&!k.includes("menu")&&!k.includes("fiche"))document.getElementById("sheet").classList.remove("on");
 if(isOn("story")&&!k.includes("story")){try{storyClose()}catch(e){document.getElementById("story").classList.remove("on")}}}
const cur=()=>history.state&&history.state.aev?history.state:null;
const put=(e,push)=>{try{history[push?"pushState":"replaceState"](e,"")}catch(x){}};

function note(){if(restoring||skip)return;const c=cur(),s=snap(),o=overlays();
 if(!c){put({aev:1,d:0,s,o},false);return}
 const same=key(s)===key(c.s);
 if(same&&o===c.o){put(Object.assign({},c,{s}),false);return}               // même écran : on garde la sélection à jour
 if(same&&c.o.startsWith(o)&&o!==c.o){skip++;history.back();return}           // fenêtre fermée par ✕ : on retire son étape
 if(toHome||(!same&&c.o&&!o)){toHome=false;put({aev:1,d:c.d,s,o},false);return} // choix dans le menu : remplace l'étape du menu
 put(Object.assign({},c,{s:Object.assign({},c.s,{y:lastY})}),false);          // l'écran quitté garde sa position
 put({aev:1,d:c.d+1,s:Object.assign({},s,{y:0}),o},true)}

function apply(e){restoring=true;
 try{closeOverlays(e.o);const s=e.s||{},was=key(snap());
  KEEP.forEach(k=>{st[k]=s[k]});if(s.rk!==undefined)try{rk=s.rk}catch(x){}
  const q=document.getElementById("q");if(q&&q.value!==(st.q||""))q.value=st.q||"";
  if(!st.q)document.querySelector(".top").classList.remove("s-on");
  r0();lastY=s.y||0;window.scrollTo(0,lastY);requestAnimationFrame(()=>window.scrollTo(0,lastY))}
 catch(err){console.error(err)}
 setTimeout(()=>{restoring=false},0)}

window.addEventListener("popstate",ev=>{if(skip){skip--;return}const e=ev.state;if(e&&e.aev)apply(e)});
let sc=0;window.addEventListener("scroll",()=>{if(restoring)return;lastY=window.scrollY;clearTimeout(sc);sc=setTimeout(()=>{if(!restoring&&cur()&&!overlays())put(Object.assign({},cur(),{s:Object.assign({},cur().s,{y:lastY})}),false)},250)},{passive:true});
// Fiche, menu, stories : une étape à l'ouverture.
new MutationObserver(()=>{if(!restoring)note()}).observe(document.body,{attributes:true,attributeFilter:["class"],subtree:true});

const r0=render;
render=function(){const r=r0.apply(this,arguments);if(!restoring)note();return r};

// Appelé par l'APK au geste retour. "ok" : l'app a reculé d'un écran ; "non" : rien à faire (l'APK propose de quitter).
window.aevRetour=function(){
 const c=cur();if(c&&c.d>0){history.back();return "ok"}
 if(overlays()){closeOverlays("");return "ok"}
 if(st.v!=="agenda"||st.ap!=="une"||st.q){toHome=true;st.q="";const q=document.getElementById("q");if(q)q.value="";document.querySelector(".top").classList.remove("s-on");
  st.v="agenda";st.ap="une";render();window.scrollTo(0,0);lastY=0;return "ok"}
 return "non"};

// Écran rouvert par Android après une mise en veille longue : on remet la sélection enregistrée.
const c0=cur();if(c0)apply(c0);else put({aev:1,d:0,s:snap(),o:overlays()},false);
})();
