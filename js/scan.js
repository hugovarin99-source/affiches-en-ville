// Signaler une affiche vue en ville (15/12/2026, demande de Hugo) :
// photo de l'affiche → Claude lit l'affiche → Claude cherche une source en ligne → ajout dans l'app seulement si une source confirme.
// Sans source : le signalement reste dans la file « à vérifier » (jamais affiché dans l'agenda).
// Capacités de l'artifact : sample (images + webSearch), db (collection « signalements »), assets (photo de l'affiche).
// Si une capacité manque (site hors Claude, visiteur sans droits), la page le dit et rien n'est ajouté.
const SC={step:"photo",img:null,blob:null,f:null,res:null,msg:"",busy:false,queue:[],dup:null};
const CAP={};
const capGet=n=>CAP[n]!==undefined?Promise.resolve(CAP[n]):(window.claude&&claude.use?claude.use(n).catch(()=>null):Promise.resolve(null)).then(x=>CAP[n]=x||null);
const scTxt=s=>String(s==null?"":s).trim();
const scIso=s=>/^\d{4}-\d\d-\d\d$/.test(scTxt(s))?scTxt(s):"";
const scHttps=u=>/^https:\/\/[^\s"'<>]+$/.test(scTxt(u))?scTxt(u):"";
const scHost=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return ""}};
const scNorm=s=>scTxt(s).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const SOC=/(^|\.)(facebook\.com|fb\.me|instagram\.com|tiktok\.com|x\.com|twitter\.com)$/;
// Événements validés par la communauté : ajoutés à EV au chargement (même forme que les données de l'app).
function scToEv(id,d){const a=pd(d.debut),b=pd(d.fin||d.debut);if(!a)return null;const c=CC[d.categorie]?d.categorie:"fete";
 const fl=(/gratuit|entr[ée]e libre/i.test(d.prix||"")?"g":"");
 return{hrs:d.heure?[d.heure]:[],img:d.imgKey||"",desc:d.description||"",fl,lat:null,lon:null,id:"c"+id,city:d.ville,title:d.titre,start:a,end:d.fin?b:null,date:a<today?today:a,ongoing:a<today,place:d.lieu||"",cat:c,price:d.prix||"",url:d.url,src:scHost(d.url),comm:1,org:d.organisateur||""}}
function scMerge(docs){const keep=EV.filter(e=>!e.comm);const add=[];SC.queue=[];
 docs.forEach(x=>{const d=x.d;if(!d||!d.titre)return;
  if(d.statut==="verifie"&&scHttps(d.url)&&CITIES.some(c=>c[0]===d.ville)){/* 15/12/2026 : la photo prise dans la rue n'est pas publiée (passants, visuel de l'affiche) ; elle reste dans le signalement pour l'éditeur. */
   const e=scToEv(x.id,d);if(e&&(e.end||e.start)>=today&&!keep.some(k=>k.city===e.city&&+k.start===+e.start&&scNorm(k.title)===scNorm(e.title)))add.push(e)}
  else if(d.statut==="a_verifier")SC.queue.push(x)});
 EV=keep.concat(add);render()}
let scDbOn=0;
function scInit(){if(scDbOn)return;scDbOn=1;capGet("db").then(db=>{if(!db)return;
 try{db.collection("signalements").onSnapshot(s=>{scMerge(s.docs.map(x=>({id:x.id,d:x.data()})))},err=>console.error(err))}catch(err){console.error(err)}})}
setTimeout(scInit,0);
// Photo : réduite en JPEG (1280 px pour la lecture, 720 px pour l'affiche gardée).
function scResize(file,max,q){return new Promise((ok,ko)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const r=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):ko(new Error("image")),"image/jpeg",q)};im.onerror=()=>ko(new Error("image"));im.src=u})}
const blobUrl=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b)});
function scJson(t){const m=String(t||"").match(/\{[\s\S]*\}/);if(!m)return null;try{return JSON.parse(m[0])}catch(e){return null}}
const scToday=()=>iso(today);
const scBlank=()=>({titre:"",debut:"",fin:"",annee:true,heure:"",lieu:"",adresse:"",commune:"",organisateur:"",prix:"",categorie:"fete",lien:"",texte:"",ville:st.city});
// 16/12/2026 (bug signalé par Hugo dans l'APK) : hors de Claude, pas de lecture ni de vérification automatiques.
// La fiche se remplit à la main et part dans la file « à vérifier » (base Supabase, table signalements) ; la mise à jour du matin vérifie.
const scNoAi=()=>CAP.sample===null||!(window.claude&&claude.use);
async function scRead(){const sample=await capGet("sample");if(!sample){SC.f=SC.f||scBlank();SC.res=null;SC.step="fiche";SC.msg=LL("Remplissez la fiche à partir de l'affiche : elle sera vérifiée en ligne avant d'être ajoutée.","Fill in the form from the poster: it will be checked online before being added.");return}
 const lim=await sample.limits().catch(()=>({}));if(!lim.images){SC.msg=LL("La lecture d'image n'est pas disponible ici : remplissez la fiche à la main.","Image reading is not available here: fill in the form by hand.");SC.f=SC.f||{};SC.step="fiche";return}
 const p=`Tu lis la photo d'une affiche d'événement prise dans la rue en France. Aujourd'hui : ${scToday()}.
Règle absolue : recopie uniquement ce qui est écrit sur l'affiche. N'invente rien. Un champ absent de l'affiche reste "".
Réponds uniquement par un objet JSON :
{"est_affiche":true|false,"titre":"","date_debut":"AAAA-MM-JJ","date_fin":"AAAA-MM-JJ ou vide","annee_ecrite":true|false,"heure":"HH:MM ou vide","lieu":"","adresse":"","commune":"","organisateur":"","prix":"tel qu'écrit","categorie":"concert|spectacle|conference|caritatif|bourse|expo|fete|sport|athlete","lien":"adresse web écrite sur l'affiche ou vide","texte":"les principales lignes de l'affiche, 300 caractères au plus"}
Si l'année n'est pas écrite, mets la prochaine date à venir à partir d'aujourd'hui et annee_ecrite=false. Si ce n'est pas une affiche d'événement, est_affiche=false.`;
 const r=await sample.json(p,{images:[SC.blob],modelTier:"default"});
 if(!r||r.est_affiche===false){SC.msg=LL("Claude n'a pas reconnu d'affiche d'événement sur cette photo.","Claude did not recognise an event poster in this photo.");SC.step="photo";return}
 SC.f={titre:scTxt(r.titre),debut:scIso(r.date_debut),fin:scIso(r.date_fin),annee:r.annee_ecrite!==false,heure:/^\d\d:\d\d$/.test(scTxt(r.heure))?scTxt(r.heure):"",lieu:scTxt(r.lieu),adresse:scTxt(r.adresse),commune:scTxt(r.commune),organisateur:scTxt(r.organisateur),prix:scTxt(r.prix),categorie:CC[r.categorie]?r.categorie:"fete",lien:scHttps(r.lien)||(/^[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(scTxt(r.lien))?"https://"+scTxt(r.lien):""),texte:scTxt(r.texte).slice(0,400),ville:st.city};
 SC.step="fiche"}
// Vérification : Claude cherche sur le web une page qui annonce l'événement. On n'accepte que si
// (1) Claude dit « confirme », (2) la page citée fait partie des sources réellement consultées, (3) la date et la ville concordent.
async function scVerify(){const sample=await capGet("sample"),f=SC.f;SC.res=null;
 if(!sample){SC.res={ok:false,why:LL("La vérification en ligne se fera à la prochaine mise à jour de l'app.","The online check will be done at the next app update.")};return}
 const lim=await sample.limits().catch(()=>({}));if(!lim.webSearch){SC.res={ok:false,why:LL("La recherche web n'est pas disponible ici : le signalement ira dans la file à vérifier.","Web search is not available here: the report will go to the review queue.")};return}
 const p=`Vérifie qu'un événement existe vraiment, à partir d'une affiche photographiée dans la rue. Aujourd'hui : ${scToday()}.
Événement lu sur l'affiche :
- titre : ${f.titre}
- date : ${f.debut}${f.fin?" au "+f.fin:""}${f.annee?"":" (année non écrite sur l'affiche)"}
- heure : ${f.heure||"non écrite"}
- lieu : ${f.lieu} ${f.adresse}
- commune : ${f.commune||f.ville} (ville de rattachement : ${f.ville})
- organisateur : ${f.organisateur||"non écrit"}
- lien sur l'affiche : ${f.lien||"aucun"}
Cherche sur le web une page publique qui annonce CET événement (site de l'organisateur, de la salle, de la mairie, de l'office de tourisme, billetterie, agenda culturel, presse locale). Une page Facebook, Instagram, TikTok ou X ne compte pas comme preuve.
Règles : n'invente rien ; ne donne qu'une adresse de page que tu as réellement trouvée ; si la date ou le lieu diffèrent, dis-le.
Réponds uniquement par un objet JSON :
{"statut":"confirme"|"introuvable"|"different","url_source":"","nom_source":"","date_debut":"AAAA-MM-JJ","date_fin":"","heure":"","lieu":"","commune":"","organisateur":"","prix":"","description":"2 phrases au plus reprises de la source, ou vide","ecarts":"différences entre l'affiche et la source, ou vide"}`;
 const out=await sample(p,{webSearch:true,modelTier:"default"});const r=scJson(out&&out.text)||{};const srcs=(out&&out.sources||[]).map(s=>s.url).filter(Boolean);
 const u=scHttps(r.url_source),h=scHost(u),deb=scIso(r.date_debut)||f.debut,fin=scIso(r.date_fin);
 const inSrc=u&&srcs.some(s=>s===u||scHost(s)===h);
 const dateOk=deb===f.debut||(fin&&f.debut>=deb&&f.debut<=fin);
 let why="";
 if(r.statut!=="confirme")why=r.statut==="different"?LL("Une source existe mais ne concorde pas : ","A source exists but does not match: ")+scTxt(r.ecarts):LL("Aucune page en ligne ne confirme cet événement pour l'instant.","No online page confirms this event yet.");
 else if(!u)why=LL("Claude n'a pas donné de page source.","Claude gave no source page.");
 else if(SOC.test(h))why=LL("La seule source trouvée est un réseau social : non retenue.","The only source found is a social network: not accepted.");
 else if(!inSrc)why=LL("La page citée ne fait pas partie des pages consultées : non retenue.","The page cited was not among the pages consulted: not accepted.");
 else if(!dateOk)why=LL("La date de la source ne correspond pas à l'affiche.","The source date does not match the poster.");
 else if(deb<scToday()&&(!fin||fin<scToday()))why=LL("L'événement est déjà passé.","The event is already over.");
 SC.res={ok:!why,why,u,nom:scTxt(r.nom_source)||h,deb,fin:fin&&fin!==deb?fin:"",heure:/^\d\d:\d\d$/.test(scTxt(r.heure))?scTxt(r.heure):f.heure,lieu:scTxt(r.lieu)||f.lieu,org:scTxt(r.organisateur)||f.organisateur,prix:scTxt(r.prix)||f.prix,desc:scTxt(r.description).slice(0,400),ecarts:scTxt(r.ecarts),sources:srcs.slice(0,8)}}
// Doublon : même ville, même jour, titre proche.
function scDup(f){const t=scNorm(f.titre).split(" ").filter(w=>w.length>2);if(!t.length)return null;
 return EV.find(e=>e.city===f.ville&&iso(e.start)===f.debut&&(()=>{const o=scNorm(e.title);return t.filter(w=>o.includes(w)).length>=Math.ceil(t.length*.6)})())||null}
async function scSupa(d){if(typeof SUPA==="undefined"||!SUPA.url)return false;const v=x=>x==null?"":String(x).slice(0,500);
 const row={ville:v(d.ville),titre:v(d.titre),debut:d.debut||null,fin:d.fin||null,heure:d.heure||null,lieu:v(d.lieu),adresse:v(d.adresse),commune:v(d.commune),organisateur:v(d.organisateur),prix:v(d.prix),categorie:v(d.categorie),lien:v(d.affiche.lien),texte:v(d.affiche.texte),vignette:d.vignette&&d.vignette.length<300000?d.vignette:null,origine:window.AEVNatif?"apk":"web"};
 const r=await fetch(SUPA.url+"/rest/v1/signalements",{method:"POST",headers:{apikey:SUPA.key,Authorization:"Bearer "+SUPA.key,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(row)});
 if(!r.ok){const e=new Error("supabase "+r.status+" "+(await r.text().catch(()=>"")).slice(0,200));e.code="save_failed";throw e}return true}
async function scSave(){const db=await capGet("db");
 const f=SC.f,r=SC.res||{},ok=!!r.ok,old=SC.reId&&SC.queue.find(q=>q.id===SC.reId),id=old?old.id:Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 const d={v:1,cree:new Date().toISOString(),statut:ok?"verifie":"a_verifier",ville:f.ville,titre:f.titre,debut:ok?r.deb:f.debut,fin:ok?r.fin:f.fin,heure:ok?r.heure:f.heure,lieu:ok?r.lieu:f.lieu,adresse:f.adresse,commune:f.commune,organisateur:ok?r.org:f.organisateur,prix:ok?r.prix:f.prix,categorie:f.categorie,url:ok?r.u:"",source_nom:ok?r.nom:"",description:ok?r.desc:"",affiche:{texte:f.texte,lien:f.lien,annee_ecrite:f.annee},verif:{le:new Date().toISOString(),ok,motif:r.why||"",ecarts:r.ecarts||"",sources:r.sources||[]}};
 if(old){if(old.d.image)d.image=old.d.image;if(old.d.vignette)d.vignette=old.d.vignette;d.cree=old.d.cree||d.cree}
 if(SC.blob){const small=await scResize(SC.blob,720,.8).catch(()=>null);const as=await capGet("assets");
  if(small&&as&&db){try{const a=await as.upload(small);d.image={id:a.id,url:a.url}}catch(err){console.error(err)}}
  if(!d.image){const tiny=await scResize(SC.blob,360,.6).catch(()=>null);if(tiny)d.vignette=await blobUrl(tiny)}}
 if(db)await db.doc("signalements/"+id).set(d);
 else{if(!navigator.onLine){SC.msg=LL("Pas de connexion internet : réessayez une fois connecté.","No internet connection: try again once online.");return}
  d.statut="a_verifier";if(!await scSupa(d)){SC.msg=LL("L'envoi n'est pas disponible ici.","Sending is not available here.");return}SC.saved={id,ok:false,distant:1};SC.step="fini";return}
 SC.step="fini";SC.saved={id,ok}}
async function scRun(fn){if(SC.busy)return;SC.busy=true;SC.msg="";render();
 try{await fn()}catch(err){console.error(err);SC.msg=err&&err.code==="rate_limited"?LL("Trop de demandes pour le moment : réessayez dans quelques minutes.","Too many requests right now: try again in a few minutes."):err&&err.code==="save_failed"?LL("L'envoi a échoué : réessayez dans un moment.","Sending failed: try again in a moment."):err&&err.code==="not_granted"?LL("Claude n'a pas reçu l'autorisation : touchez à nouveau le bouton et acceptez.","Claude was not allowed: tap the button again and accept."):LL("Une erreur est survenue : réessayez.","Something went wrong: try again.")}
 SC.busy=false;render()}
// Page « Signaler une affiche ».
function scanPage(){const f=SC.f,r=SC.res,busy=SC.busy?`<p class="sc-busy" role="status">${SC.step==="photo"?LL("Claude lit l'affiche…","Claude is reading the poster…"):SC.step==="fiche"?LL("Claude cherche une source en ligne…","Claude is looking for an online source…"):LL("Enregistrement…","Saving…")}</p>`:"";
 let h=`<div class="meta"><h1>📷 ${LL("Signaler une affiche","Report a poster")}</h1><span class="note">${LL("Vous avez vu une affiche en ville ? Prenez-la en photo. Claude la lit, cherche une source en ligne (site de l'organisateur, de la salle, de la mairie, billetterie) et l'ajoute à l'app si l'événement est confirmé. Sinon, elle attend dans la file « à vérifier ».","Seen a poster in town? Take a photo. Claude reads it, looks for an online source and adds it to the app if the event is confirmed. Otherwise it waits in the review queue.")}</span></div>`;
 const steps=[["photo",LL("Photo","Photo")],["fiche",LL("Lecture et vérification","Reading & check")],["fini",LL("Ajout","Added")]];
 h+=`<ol class="sc-steps">${steps.map(s=>`<li${s[0]===SC.step?' aria-current="step"':""}>${esc(s[1])}</li>`).join("")}</ol>`;
 if(SC.msg)h+=`<p class="sc-msg" role="alert">${esc(SC.msg)}</p>`;
 if(SC.step==="photo"){h+=`<div class="sc-box"><label class="btn sc-pick">📷 ${LL("Prendre ou choisir une photo","Take or choose a photo")}<input id="sc-file" type="file" accept="image/*" capture="environment" hidden></label>${SC.img?`<img class="sc-img" src="${SC.img}" alt="">`:""}<button class="btn alt" type="button" data-scan="manuel">✍️ ${LL("Pas de photo : remplir à la main","No photo: fill in by hand")}</button></div>`+busy}
 else if(SC.step==="fiche"&&f){const dup=scDup(f);
  h+=`<div class="sc-grid">${SC.img?`<img class="sc-img" src="${SC.img}" alt="${esc(LL("Photo de l'affiche","Poster photo"))}">`:""}<form id="sc-form" class="sc-form">
  <p class="note">${scNoAi()?LL("Recopiez ce qui est écrit sur l'affiche. Titre, date et lieu sont nécessaires.","Copy what is written on the poster. Title, date and venue are required."):LL("Vérifiez ce que Claude a lu et corrigez si besoin.","Check what Claude read and correct it if needed.")}</p>
  <label>${LL("Titre","Title")}<input class="f" name="titre" required value="${esc(f.titre)}"></label>
  <div class="row"><label>${LL("Date","Date")}<input class="f" type="date" name="debut" required value="${esc(f.debut)}"></label><label>${LL("Fin (si plusieurs jours)","End (if several days)")}<input class="f" type="date" name="fin" value="${esc(f.fin)}"></label><label>${LL("Heure","Time")}<input class="f" type="time" name="heure" value="${esc(f.heure)}"></label></div>
  ${f.annee?"":`<p class="sc-warn">${LL("L'année n'est pas écrite sur l'affiche : vérifiez la date.","The year is not written on the poster: check the date.")}</p>`}
  <label>${LL("Lieu","Venue")}<input class="f" name="lieu" required value="${esc(f.lieu)}"></label>
  <div class="row"><label>${LL("Commune","Town")}<input class="f" name="commune" value="${esc(f.commune)}"></label><label>${LL("Ville de l'app","App city")}<select class="f" name="ville">${CITIES.map(c=>`<option${c[0]===f.ville?" selected":""}>${esc(c[0])}</option>`).join("")}</select></label></div>
  <div class="row"><label>${LL("Organisateur","Organiser")}<input class="f" name="organisateur" value="${esc(f.organisateur)}"></label><label>${LL("Prix","Price")}<input class="f" name="prix" value="${esc(f.prix)}"></label></div>
  <label>${LL("Type","Type")}<select class="f" name="categorie">${CATS.map(c=>`<option value="${c[0]}"${c[0]===f.categorie?" selected":""}>${esc(T(c[1]))}</option>`).join("")}</select></label>
  <label>${LL("Lien écrit sur l'affiche","Link on the poster")}<input class="f" name="lien" value="${esc(f.lien)}" placeholder="https://…"></label>
  ${dup?`<p class="sc-warn">${LL("Cet événement semble déjà dans l'app : ","This event seems to be in the app already: ")}<button type="button" class="lnk" data-open="${dup.id}">${esc(dup.title)}</button></p>`:""}
  ${r?(r.ok?`<div class="sc-ok"><b>✅ ${LL("Confirmé par une source en ligne","Confirmed by an online source")}</b><br><a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.nom)}</a> · ${esc(r.deb)}${r.fin?" → "+esc(r.fin):""}${r.ecarts?`<br><small>${LL("Écarts relevés : ","Differences: ")+esc(r.ecarts)}</small>`:""}</div>`:`<div class="sc-no"><b>⏳ ${LL("Pas confirmé","Not confirmed")}</b><br>${esc(r.why)}${r.sources&&r.sources.length?`<br><small>${LL("Pages consultées : ","Pages checked: ")}${r.sources.filter(scHttps).slice(0,4).map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(scHost(u))}</a>`).join(" · ")}</small>`:""}</div>`):""}
  <div class="row">${!r&&scNoAi()?`<button class="btn" type="submit" data-act="save"${SC.busy?" disabled":""}>📥 ${LL("Envoyer le signalement","Send the report")}</button>`:!r?`<button class="btn" type="submit" data-act="verif"${SC.busy?" disabled":""}>🔎 ${LL("Vérifier en ligne","Check online")}</button>`:r.ok?`<button class="btn" type="submit" data-act="save"${SC.busy?" disabled":""}>➕ ${LL("Ajouter à l'app","Add to the app")}</button>`:`<button class="btn" type="submit" data-act="save"${SC.busy?" disabled":""}>📥 ${LL("Envoyer dans la file à vérifier","Send to the review queue")}</button><button class="btn alt" type="submit" data-act="verif"${SC.busy?" disabled":""}>🔁 ${LL("Revérifier","Check again")}</button>`}<button class="btn alt" type="button" data-scan="reset">${LL("Annuler","Cancel")}</button></div>
  </form></div>`+busy}
 else if(SC.step==="fini"){const s=SC.saved||{};h+=`<div class="${s.ok?"sc-ok":"sc-no"}"><b>${s.ok?"✅ "+LL("Ajouté à l'app. Merci !","Added to the app. Thank you!"):"📥 "+LL("Envoyé dans la file à vérifier. Merci !","Sent to the review queue. Thank you!")}</b><br>${s.ok?LL("L'événement apparaît dans Événements avec la mention « Signalé · vérifié » et le lien vers sa source.","The event now shows in Events, marked “Reported · verified”, with a link to its source."):s.distant?LL("Il sera vérifié en ligne et ajouté à l'app s'il est confirmé, en général sous 24 h.","It will be checked online and added to the app if confirmed, usually within 24 hours."):LL("Il sera ajouté dès qu'une source en ligne le confirme (nouvelle vérification possible ci-dessous, et à chaque mise à jour du matin).","It will be added as soon as an online source confirms it (you can re-check below; it is also checked at each morning update).")}</div><div class="row"><button class="btn" type="button" data-scan="reset">📷 ${LL("Signaler une autre affiche","Report another poster")}</button>${s.ok?`<button class="btn alt" type="button" data-open="c${esc(s.id)}">${LL("Voir la fiche","See the event")}</button>`:""}</div>`}
 if(SC.queue.length){h+=`<h2 class="sec">⏳ ${LL("À vérifier","Awaiting check")} <small class="n">${SC.queue.length}</small></h2><ul class="hits sc-q">${SC.queue.map(x=>{const d=x.d;return `<li><div><b>${esc(d.titre)}</b><small>${esc(d.ville)} · ${esc(d.debut)}${d.lieu?" · "+esc(d.lieu):""}${d.verif&&d.verif.motif?" · "+esc(d.verif.motif):""}</small></div><span class="row"><button class="btn alt" type="button" data-scq="${esc(x.id)}">🔁 ${LL("Revérifier","Check again")}</button><button class="btn alt" type="button" data-scx="${esc(x.id)}">${LL("Retirer","Remove")}</button></span></li>`}).join("")}</ul>`}
 h+=`<p class="note">${LL("Les affiches confirmées portent la mention « Signalé · vérifié ». Les pages Facebook et Instagram ne servent pas de preuve. La photo sert seulement à la vérification : elle n'est pas publiée. En l'envoyant, vous confirmez l'avoir prise vous-même.","Confirmed posters are marked “Reported · verified”. Facebook and Instagram pages are not accepted as proof. The photo is only used for checking: it is not published. By sending it, you confirm you took it yourself.")}</p>`;
 return h}
// Branchements : choix de la photo, formulaire, boutons.
document.addEventListener("change",async ev=>{if(ev.target.id!=="sc-file")return;const file=ev.target.files&&ev.target.files[0];if(!file)return;
 try{SC.blob=await scResize(file,1280,.85);SC.img=await blobUrl(await scResize(file,480,.7))}catch(err){SC.msg=LL("Impossible de lire cette image.","Cannot read this image.");render();return}
 SC.f=null;SC.res=null;SC.reId=null;scRun(scRead)});
function scForm(){const fm=document.getElementById("sc-form");if(!fm)return;const g=n=>scTxt(fm.elements[n]&&fm.elements[n].value);
 const nf={...SC.f,titre:g("titre"),debut:g("debut"),fin:g("fin")>g("debut")?g("fin"):"",heure:g("heure"),lieu:g("lieu"),commune:g("commune"),ville:g("ville"),organisateur:g("organisateur"),prix:g("prix"),categorie:g("categorie"),lien:scHttps(g("lien"))};
 const changed=["titre","debut","fin","lieu","ville"].some(k=>nf[k]!==SC.f[k]);SC.f=nf;if(changed)SC.res=null}
document.addEventListener("submit",ev=>{if(ev.target.id!=="sc-form")return;ev.preventDefault();const act=ev.submitter&&ev.submitter.dataset.act||"verif";scForm();
 if(!SC.f.titre||!SC.f.debut||!SC.f.lieu){SC.msg=LL("Titre, date et lieu sont nécessaires.","Title, date and venue are required.");render();return}
 if(act==="save"&&!SC.res&&scNoAi())scRun(scSave);else if(act==="verif"||!SC.res)scRun(scVerify);else scRun(scSave)});
document.addEventListener("click",ev=>{const t=ev.target.closest("button");if(!t)return;const d=t.dataset;
 if(d.scan==="reset"){Object.assign(SC,{step:"photo",img:null,blob:null,f:null,res:null,msg:"",reId:null});render()}
 else if(d.scan==="manuel"){SC.f=scBlank();SC.res=null;SC.step="fiche";render()}
 else if(d.scq){const x=SC.queue.find(q=>q.id===d.scq);if(!x)return;const q=x.d;SC.f={titre:q.titre,debut:q.debut,fin:q.fin||"",annee:true,heure:q.heure||"",lieu:q.lieu||"",adresse:q.adresse||"",commune:q.commune||"",organisateur:q.organisateur||"",prix:q.prix||"",categorie:q.categorie||"fete",lien:q.affiche&&q.affiche.lien||"",texte:q.affiche&&q.affiche.texte||"",ville:q.ville};SC.img=q.image&&q.image.url||q.vignette||null;SC.blob=null;SC.res=null;SC.step="fiche";SC.reId=x.id;window.scrollTo(0,0);scRun(async()=>{await scVerify();if(SC.res&&SC.res.ok){const db=await capGet("db");const r=SC.res;await db.doc("signalements/"+x.id).update({statut:"verifie",debut:r.deb,fin:r.fin,heure:r.heure,lieu:r.lieu,organisateur:r.org,prix:r.prix,url:r.u,source_nom:r.nom,description:r.desc,verif:{le:new Date().toISOString(),ok:true,motif:"",ecarts:r.ecarts,sources:r.sources}});SC.step="fini";SC.saved={id:x.id,ok:true}}})}
 else if(d.scx){capGet("db").then(db=>db&&db.doc("signalements/"+d.scx).update({statut:"retire",retire_le:new Date().toISOString()})).catch(err=>console.error(err))}});
