// Avis des utilisateurs (idée n° 23), préparé le 17/12/2026. DÉSACTIVÉ (AVIS_ON=false) jusqu'à la mise en ligne
// du site et l'exécution de outils/serveur/supabase/avis.sql. Règles validées par Hugo le 16/12 : tout compte peut donner un avis,
// positifs et négatifs tous publiés sauf contenu illicite, mention « non vérifiés » sauf badge « Vérifié », un avis par compte et par lieu.
// Légal : Code de la consommation L111-7-2 / D111-17 (date, vérification, classement, motifs de refus) ; LCEN/DSA (bouton Signaler).
const AVIS_ON=false;
const AV={item:null,list:[],mine:null,msg:"",open:false};
const avStars=n=>"★★★★★".slice(0,n)+"☆☆☆☆☆".slice(0,5-n);
const AV_MOTIFS=[["diffamation","Diffamation","Defamation"],["injure","Injure ou haine","Insult or hate"],["donnees_personnelles","Données personnelles","Personal data"],["hors_sujet","Hors sujet","Off topic"],["faux_avis","Faux avis","Fake review"],["autre","Autre","Other"]];
function avRegles(){return `<details class="av-regles"><summary>${LL("Comment sont publiés les avis","How reviews are published")}</summary><ul>
<li>${LL("Tout compte avec une adresse e-mail confirmée peut publier un avis : une note de 1 à 5 et un texte. Un seul avis par compte et par lieu ou événement ; il peut être modifié ou effacé à tout moment.","Any account with a confirmed e-mail can post one review per place or event, editable or deletable at any time.")}</li>
<li>${LL("Les avis ne sont pas vérifiés, sauf ceux qui portent le badge ✔ Vérifié : l'auteur a envoyé une photo de son billet ou de son addition, contrôlée par l'équipe puis effacée.","Reviews are not verified, except those with the ✔ Verified badge (ticket or bill photo checked, then deleted).")}</li>
<li>${LL("Tous les avis sont publiés, positifs comme négatifs. Un avis n'est retiré que s'il est illicite (diffamation, injure, haine, données personnelles), hors sujet ou faux ; son auteur reçoit le motif.","All reviews are published, positive or negative. A review is removed only if unlawful, off topic or fake; its author is told why.")}</li>
<li>${LL("Classement : du plus récent au plus ancien, avec la date de publication. Aucun avis n'est payé ni mis en avant contre paiement.","Order: newest first, with the date. No review is paid for or promoted for money.")}</li>
<li>${LL("Le bouton « Signaler » sous chaque avis permet à tous, avec ou sans compte, de demander son retrait.","Anyone can ask for removal with the “Report” button.")}</li></ul></details>`}
function avHtml(){if(AV.list===null)return `<p class="note">${LL("Avis indisponibles pour le moment.","Reviews unavailable for now.")}</p>`;
 const L=AV.list,n=L.length,moy=n?(L.reduce((s,a)=>s+a.note,0)/n):0;
 let h=`<h3>${LL("Avis","Reviews")}${n?` · ${moy.toFixed(1).replace(".",LL(",","."))}/5 (${n})`:""}</h3><p class="note">${LL("Avis non vérifiés, sauf badge ✔ Vérifié.","Unverified reviews, except ✔ Verified.")}</p>`;
 h+=n?`<ul class="av-l">${L.map(a=>`<li><b aria-label="${a.note}/5">${avStars(a.note)}</b> ${a.verifie?`<span class="bdg inl">✔ ${LL("Vérifié","Verified")}</span> `:""}<small>${esc(a.pseudo)} · ${esc(fmt(new Date(a.cree_le),{day:"numeric",month:"long",year:"numeric"}))}${a.modifie_le?" · "+LL("modifié","edited"):""}</small><p>${esc(a.texte)}</p>${AV.mine&&AV.mine.id===a.id?"":`<button class="chip" data-avsig="${a.id}">⚑ ${LL("Signaler","Report")}</button>`}</li>`).join("")}</ul>`:`<p class="note">${LL("Pas encore d'avis.","No reviews yet.")}</p>`;
 if(typeof SB!=="undefined"&&SB.s){const m=AV.mine||{};
  h+=`<form id="av-f" class="av-f"><label>${LL("Votre note","Your rating")} <select class="f" id="av-n">${[5,4,3,2,1].map(k=>`<option value="${k}"${m.note===k?" selected":""}>${avStars(k)}</option>`).join("")}</select></label>
<label>${LL("Pseudo affiché","Display name")} <input class="f" id="av-p" maxlength="30" value="${esc(m.pseudo||"Membre")}"></label>
<textarea class="f" id="av-t" minlength="10" maxlength="1000" rows="3" required placeholder="${LL("Votre avis (10 à 1 000 caractères). Pas de nom de personne ni de donnée personnelle.","Your review (10–1000 characters). No names or personal data.")}">${esc(m.texte||"")}</textarea>
<div class="row"><button class="btn">${m.id?LL("Modifier mon avis","Edit my review"):LL("Publier mon avis","Post my review")}</button>${m.id?`<button type="button" class="btn alt" data-avdel="1">${LL("Effacer mon avis","Delete my review")}</button>`:""}</div></form>`}
 else h+=`<p><a href="#connexion">${LL("Connectez-vous pour donner votre avis.","Sign in to post a review.")}</a></p>`;
 return h+(AV.msg?`<p class="note" role="status">${esc(AV.msg)}</p>`:"")+avRegles()}
function avPaint(){const b=document.getElementById("av-box");if(b)b.innerHTML=avHtml()}
async function avLoad(item){AV.item=item;AV.mine=null;try{
  const r=await fetch(SUPA.url+"/rest/v1/avis?select=id,item,note,texte,pseudo,verifie,cree_le,modifie_le&order=cree_le.desc&limit=200&item=eq."+encodeURIComponent(item),{headers:sbH()});
  if(!r.ok)throw 0;const L=await r.json();if(AV.item!==item)return;AV.list=L;
  if(SB.s){const mi=await sbApi("rpc/mes_avis",{method:"POST",body:"{}"});const id=(mi||[]).find(x=>x.item===item);AV.mine=id?L.find(a=>a.id===id.id)||null:null}
 }catch(e){AV.list=null}avPaint()}
function avMount(id){if(!AVIS_ON)return;const c=document.querySelector("#sheet .card");if(!c||document.getElementById("av-box"))return;
 const d=document.createElement("section");d.id="av-box";d.className="av";c.appendChild(d);AV.msg="";AV.list=[];avPaint();avLoad("ev:"+id)}
if(AVIS_ON&&typeof openSheet==="function"){const _os=openSheet;openSheet=function(id){_os(id);avMount(id)}}
document.addEventListener("submit",async ev=>{if(ev.target.id!=="av-f")return;ev.preventDefault();
 const t=document.getElementById("av-t").value.trim(),n=+document.getElementById("av-n").value,p=document.getElementById("av-p").value.trim()||"Membre";
 if(t.length<10){AV.msg=LL("Au moins 10 caractères.","At least 10 characters.");avPaint();return}
 try{if(AV.mine)await sbApi("avis?id=eq."+AV.mine.id,{method:"PATCH",body:JSON.stringify({note:n,texte:t,pseudo:p,modifie_le:new Date().toISOString()})});
  else await sbApi("avis",{method:"POST",body:JSON.stringify({item:AV.item,note:n,texte:t,pseudo:p})});
  AV.msg=LL("Avis enregistré.","Review saved.")}catch(e){AV.msg=LL("Avis non enregistré. Réessayez plus tard.","Review not saved. Try again later.")}
 avLoad(AV.item)});
document.addEventListener("click",async ev=>{const del=ev.target.closest("[data-avdel]"),sig=ev.target.closest("[data-avsig]");if(!del&&!sig)return;
 if(del&&AV.mine){try{await sbApi("avis?id=eq."+AV.mine.id,{method:"DELETE"});AV.msg=LL("Avis effacé.","Review deleted.")}catch(e){AV.msg=LL("Effacement impossible pour le moment.","Could not delete.")}avLoad(AV.item);return}
 if(sig){const li=sig.closest("li");if(li.querySelector(".av-sig"))return;const f=document.createElement("div");f.className="av-sig";
  f.innerHTML=`<select class="f">${AV_MOTIFS.map(m=>`<option value="${m[0]}">${LL(m[1],m[2])}</option>`).join("")}</select> <button class="chip" data-avsend="${sig.dataset.avsig}">${LL("Envoyer le signalement","Send report")}</button>`;li.appendChild(f)}});
document.addEventListener("click",async ev=>{const b=ev.target.closest("[data-avsend]");if(!b)return;const motif=b.previousElementSibling.value;
 try{const r=await fetch(SUPA.url+"/rest/v1/avis_signalements",{method:"POST",headers:Object.assign(sbH(typeof sbTok==="function"?await sbTok():null),{Prefer:"return=minimal"}),body:JSON.stringify({avis_id:+b.dataset.avsend,motif})});
  b.parentNode.textContent=r.ok?LL("Merci, le signalement a été transmis.","Thanks, report sent."):LL("Signalement impossible pour le moment.","Could not send report.")}catch(e){b.parentNode.textContent=LL("Pas de connexion internet.","No internet connection.")}});
