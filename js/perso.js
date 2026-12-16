// Personnalisation et centres d'intérêt (page « Mon compte » et questionnaire après la création du compte).
// Sans compte : tout reste dans l'appareil (aev-perso). Avec compte : copie dans la table prefs (colonnes interets, interets_ok, perso).
// Les centres d'intérêt servent seulement à afficher « Pour vous » dans À la une ; ils ne changent pas l'ordre des autres listes.
let PERSO={interets:[],ok:false,asked:false,theme:"auto",taille:"n",ville:""};
try{Object.assign(PERSO,JSON.parse(localStorage.getItem("aev-perso")||"{}"))}catch(e){}
const INTERETS=()=>CATS.map(c=>[c[0],T(c[1]),ICO[c[0]]||"🎟️"]).concat([["famille",LL("En famille, avec les enfants","With kids"),"👨‍👩‍👧"],["gratuit",LL("Sorties gratuites","Free outings"),"🆓"]]);
const aimeEv=e=>{const I=PERSO.interets;return I.includes(e.cat)||(I.includes("famille")&&e.fl.includes("f"))||(I.includes("gratuit")&&e.fl.includes("g"))};
function persoApply(){const r=document.documentElement;if(PERSO.theme==="auto")delete r.dataset.theme;else r.dataset.theme=PERSO.theme;if(PERSO.taille==="g")r.dataset.taille="g";else delete r.dataset.taille}
function persoSave(sync){try{localStorage.setItem("aev-perso",JSON.stringify(PERSO))}catch(e){}persoApply();
 if(sync!==false&&typeof SB!=="undefined"&&SB.s)sbApi("prefs?user_id=eq."+SB.s.uid,{method:"PATCH",body:JSON.stringify({interets:PERSO.ok?PERSO.interets:[],interets_ok:PERSO.ok,perso:{theme:PERSO.theme,taille:PERSO.taille,ville:PERSO.ville},maj:new Date().toISOString()})}).catch(err=>console.error(err))}
// Au chargement des préférences du compte : le serveur l'emporte s'il a des choix enregistrés.
function persoFromServer(p){if(!p)return;let ch=false;
 if(Array.isArray(p.interets)&&(p.interets.length||p.interets_ok===false)){PERSO.interets=p.interets.filter(x=>typeof x==="string");PERSO.ok=!!p.interets_ok;PERSO.asked=true;ch=true}
 if(p.perso&&typeof p.perso==="object"){["theme","taille","ville"].forEach(k=>{if(typeof p.perso[k]==="string"){PERSO[k]=p.perso[k];ch=true}})}
 if(ch){persoSave(false);render()}}
if(PERSO.ville&&CITIES.some(c=>c[0]===PERSO.ville))st.city=PERSO.ville;
persoApply();
function intChoix(){return `<div class="ints">${INTERETS().map(i=>`<button type="button" class="chip" data-int="${i[0]}" aria-pressed="${PERSO.interets.includes(i[0])}">${i[2]} ${esc(i[1])}</button>`).join("")}</div>`}
const intConsent=()=>`<label class="chk"><input type="checkbox" id="int-ok"${PERSO.ok?" checked":""}> ${LL("J'accepte que ces choix servent à mettre en avant des événements pour moi (rubrique « Pour vous »). Modifiable ou effaçable à tout moment dans Mon compte.","I agree that these choices are used to highlight events for me (“For you”). Can be changed or deleted at any time in My account.")}</label>`;
// Questionnaire après la création du compte (st.v="interets").
function interetsPage(){return `<div class="meta"><h1>${LL("Qu'est-ce qui vous intéresse ?","What are you into?")}</h1></div><div class="compte"><div class="acctbox">
 <p>${LL("Choisissez autant de sujets que vous voulez. Les événements correspondants apparaîtront en premier dans « Pour vous », sur la page d'accueil.","Pick as many as you like. Matching events will show first in “For you” on the home page.")}</p>
 ${intChoix()}${intConsent()}<div class="row"><button class="btn" data-intsave="1">${LL("Valider","Save")}</button><button class="btn alt" data-intskip="1">${LL("Passer","Skip")}</button></div>${PERSO.msg?`<p class="note" role="status">${esc(PERSO.msg)}</p>`:""}
 <p class="note">${LL("Facultatif. Sans réponse, l'app fonctionne de la même façon, sans rubrique « Pour vous ».","Optional. Without answers the app works the same, without “For you”.")}</p></div></div>`}
// Bloc « Personnaliser » de la page Mon compte (avec ou sans compte).
function persoBox(){const sel=(id,v,opts)=>`<select class="f" id="${id}">${opts.map(o=>`<option value="${o[0]}"${o[0]===v?" selected":""}>${esc(o[1])}</option>`).join("")}</select>`;
 return `<div class="acctbox"><b>🎨 ${LL("Personnaliser","Personalise")}</b>
 <label>${LL("Thème","Theme")} ${sel("ps-theme",PERSO.theme,[["auto",LL("Comme l'appareil","Same as device")],["light",LL("Clair","Light")],["dark",LL("Sombre","Dark")]])}</label>
 <label>${LL("Taille du texte","Text size")} ${sel("ps-taille",PERSO.taille,[["n",LL("Normale","Normal")],["g",LL("Grande","Large")]])}</label>
 <label>${LL("Ville à l'ouverture","City on start")} ${sel("ps-ville",PERSO.ville,[["",LL("La dernière consultée","The last one viewed")]].concat(CITIES.map(c=>[c[0],c[0]])))}</label>
 <b>⭐ ${LL("Mes centres d'intérêt","My interests")}</b>${intChoix()}${intConsent()}
 <div class="row"><button class="btn" data-intsave="2">${LL("Enregistrer","Save")}</button>${PERSO.interets.length?`<button class="btn alt" data-intclear="1">${LL("Effacer mes centres d'intérêt","Clear my interests")}</button>`:""}</div>${PERSO.msg?`<p class="note" role="status">${esc(PERSO.msg)}</p>`:""}</div>`}
// « Pour vous » en haut d'À la une : seulement avec des centres d'intérêt et l'accord coché.
function pourVous(c){if(!PERSO.ok||!PERSO.interets.length)return "";const L=upcomingAll().filter(e=>e.city===c&&!e.fl.includes("a")&&aimeEv(e)).slice(0,8);
 const head=`<h2 class="sec">⭐ ${LL("Pour vous","For you")} <button type="button" class="lk small" data-v="compte">${LL("Modifier","Edit")}</button></h2>`;
 return head+(L.length?`<div class="wall">${L.map(card).join("")}</div>`:`<p class="note">${LL("Rien de prévu pour vos centres d'intérêt à ","Nothing coming up for your interests in ")+esc(c)}.</p>`)}
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-int],[data-intsave],[data-intskip],[data-intclear]");if(!b)return;
 if(b.dataset.int){const k=b.dataset.int,i=PERSO.interets.indexOf(k);if(i>=0)PERSO.interets.splice(i,1);else PERSO.interets.push(k);b.setAttribute("aria-pressed",i<0);return}
 const ok=document.getElementById("int-ok");
 if(b.dataset.intskip){PERSO.asked=true;PERSO.interets=[];PERSO.ok=false;persoSave();st.v="agenda";st.ap="une";render();window.scrollTo(0,0);return}
 if(b.dataset.intclear){PERSO.interets=[];PERSO.ok=false;PERSO.asked=true;PERSO.msg=LL("Centres d'intérêt effacés.","Interests cleared.");persoSave();render();return}
 const th=document.getElementById("ps-theme");if(th){PERSO.theme=th.value;PERSO.taille=document.getElementById("ps-taille").value;PERSO.ville=document.getElementById("ps-ville").value}
 PERSO.ok=!!(ok&&ok.checked);if(!PERSO.ok&&PERSO.interets.length){PERSO.msg=LL("Cochez la case d'accord pour activer « Pour vous », ou touchez « Passer ».","Tick the consent box to turn on “For you”, or tap “Skip”.");render();return}
 PERSO.asked=true;PERSO.msg=LL("Enregistré.","Saved.");
 persoSave();if(b.dataset.intsave==="1"){PERSO.msg="";st.v="agenda";st.ap="une";window.scrollTo(0,0)}render()});
document.addEventListener("change",ev=>{const id=ev.target.id;if(id==="ps-theme"){PERSO.theme=ev.target.value;persoApply()}else if(id==="ps-taille"){PERSO.taille=ev.target.value;persoApply()}});
