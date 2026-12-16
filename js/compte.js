// Compte, favoris liés au compte, classement « Les plus aimés » et nouvelles des favoris (15/12/2026, demande de Hugo :
// « classement des favoris pour orienter la personne », « tenir au courant les utilisateurs si événement mis en favori »).
// Dans Claude : le compte est le compte Claude du visiteur (capacité user). Favoris privés dans data/users/<id>/aev/favoris ;
// pour le classement, chaque personne a une ligne anonyme « aimes/<id> » (liste d'identifiants d'événements, sans nom).
// Hors Claude (site, APK, .exe) : favoris sur l'appareil. Le vrai compte par e-mail viendra avec le serveur (outils/serveur/).
const AC={uid:null,db:null,on:false,aimes:{},t:null,last:""};
// Site en ligne (hors Claude) : compte par lien e-mail (Supabase). À remplir à la mise en ligne : URL du projet et clé « anon » PUBLIQUE
// (jamais la clé « service_role »). VAPID_PUB : clé publique des notifications (la clé privée reste dans les secrets Supabase).
const SUPA={url:"https://nrjiyhddjoorcleudjif.supabase.co",key:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5yaml5aGRkam9vcmNsZXVkamlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNjU0MzIsImV4cCI6MjExMjk0MTQzMn0.JaXrDYo6JAWQdWJfniXArkfZ8I9jmhovR3H2eTPfaEY"},VAPID_PUB="";
const SB={s:null,counts:{},synced:null,prefs:null,msg:"",busy:false};
let favSnap={};try{favSnap=JSON.parse(localStorage.getItem("aev-favsnap")||"{}")}catch(e){}
const snapOf=e=>({t:e.title,d:iso(e.start),f:e.end?iso(e.end):"",p:e.place||"",x:e.price||"",c:e.city,fl:e.fl||""});
function snapSave(){try{localStorage.setItem("aev-favsnap",JSON.stringify(favSnap))}catch(e){}}
// Une photo de chaque favori au moment où on l'ajoute : sert à repérer un changement (date, lieu, annulation, complet).
function snapSync(){let ch=false;favs.forEach(id=>{if(!favSnap[id]){const e=EV.find(x=>x.id===id);if(e){favSnap[id]=snapOf(e);ch=true}}});
 Object.keys(favSnap).forEach(id=>{if(!favs.includes(id)){delete favSnap[id];ch=true}});if(ch)snapSave()}
// Nouvelles des favoris : changements et dates proches (3 jours), triées par importance.
function favNews(){const out=[],now=new Date(today);now.setHours(0,0,0,0);
 favs.forEach(id=>{const e=EV.find(x=>x.id===id),s=favSnap[id];
  if(!e){if(s&&s.d&&(s.f||s.d)>=iso(now))out.push({k:0,id,txt:LL("« "+s.t+" » n'est plus annoncé. Vérifiez sur la page de l'événement.","“"+s.t+"” is no longer listed. Check the event page."),gone:1});return}
  if(e.fl.includes("a")&&!(s&&s.fl.includes("a"))){out.push({k:0,id,txt:LL("Annulé : ","Cancelled: ")+e.title});return}
  if(s&&!e.ongoing&&s.d!==iso(e.start)){out.push({k:1,id,txt:LL("Nouvelle date pour « "+e.title+" » : ","New date for “"+e.title+"”: ")+when(e)});return}
  if(s&&s.p&&e.place&&s.p!==e.place){out.push({k:1,id,txt:LL("Nouveau lieu pour « "+e.title+" » : ","New venue for “"+e.title+"”: ")+e.place});return}
  if(e.fl.includes("c")&&!(s&&s.fl.includes("c"))){out.push({k:2,id,txt:LL("Complet : ","Sold out: ")+e.title});return}
  if(!e.ongoing){const n=Math.round((e.start-now)/864e5);if(n>=0&&n<=3)out.push({k:3,id,txt:(n===0?LL("Aujourd'hui : ","Today: "):n===1?LL("Demain : ","Tomorrow: "):LL("Dans "+n+" jours : ","In "+n+" days: "))+e.title+(e.place?" · "+shortPlace(e):"")})}});
 return out.sort((a,b)=>a.k-b.k)}
function favNewsBox(max){const N=favNews();if(!N.length)return "";const L=max?N.slice(0,max):N;
 return `<div class="fnews" role="status"><b>🔔 ${LL("Vos favoris","Your favourites")}</b><ul>${L.map(n=>`<li>${n.gone?esc(n.txt):`<button class="lk" data-open="${esc(n.id)}">${esc(n.txt)}</button>`}</li>`).join("")}</ul>${max&&N.length>max?`<button class="lk" data-fp="affiches">${LL("Tout voir","See all")} (${N.length}) →</button>`:""}</div>`}
// Classement : nombre de personnes qui ont mis chaque événement en favori (événements à venir de la ville).
function likeCounts(){if(!AC.on&&SUPA.url){const C=Object.assign({},SB.counts);if(!SB.s)favs.forEach(id=>{C[id]=Math.max(C[id]||0,1)});return C}const C={};Object.values(AC.aimes).forEach(L=>(L||[]).forEach(id=>{C[id]=(C[id]||0)+1}));
 if(!AC.on)favs.forEach(id=>{C[id]=Math.max(C[id]||0,1)});return C}
function topLiked(c,n){const C=likeCounts();return EV.filter(e=>e.city===c&&C[e.id]&&!e.fl.includes("a")).sort((a,b)=>C[b.id]-C[a.id]||a.start-b.start).slice(0,n||50).map(e=>({e,n:C[e.id]}))}
function peopleCount(){if(!AC.on&&SUPA.url)return null;return AC.on?Object.values(AC.aimes).filter(L=>L&&L.length).length:(favs.length?1:0)}
function topBox(c){const T5=topLiked(c,6);if(!T5.length)return "";
 return `<h2 class="sec">🏆 ${LL("Les plus aimés à ","Most liked in ")+esc(c)}</h2><div class="wall">${T5.map(x=>card(x.e)).join("")}</div><p class="note">${LL("Classement établi à partir des favoris des utilisateurs","Ranking based on users' favourites")} · <button class="lk" data-fp="classement">${LL("Voir le classement","See the ranking")} →</button></p>`}
function classementPage(){const c=st.city,L=topLiked(c,50),P=peopleCount();
 let h=`<div class="meta"><h1>🏆 ${LL("Les plus aimés à ","Most liked in ")+esc(c)}</h1><span class="note">${LL("Les événements à venir les plus mis en favori","Upcoming events most often saved")} · ${P==null?"":P+" "+LL(P>1?"personnes":"personne",P>1?"people":"person")}</span></div>`;
 if(!L.length)return h+`<div class="empty">${LL("Pas encore de favoris à "+esc(c)+". Touchez le cœur d'une affiche : elle comptera dans le classement.","No favourites in "+esc(c)+" yet. Tap the heart on a poster to count it.")}</div>`;
 h+=`<ol class="rank">${L.map((x,i)=>`<li><span class="rk">${i+1}</span><button class="lk" data-open="${esc(x.e.id)}"><b>${esc(x.e.title)}</b><span>${esc(when(x.e))}${x.e.place?" · "+esc(shortPlace(x.e)):""}</span></button><span class="hn">♥ ${x.n}</span></li>`).join("")}</ol>`;
 return h+`<p class="note">${AC.on||SUPA.url?LL("Chaque cœur compte une personne. Le classement est anonyme : aucun nom n'est enregistré.","Each heart counts one person. The ranking is anonymous: no name is stored."):LL("Sur cet appareil, le classement ne montre que vos favoris. Il réunira tous les utilisateurs une fois l'app en ligne.","On this device the ranking shows only your favourites. It will include every user once the app is online.")}</p>`}
function compteBox(){if(!AC.on&&SUPA.url)return sbBox();return AC.on?`<p class="note acct">👤 ${LL("Connecté avec votre compte Claude : vos favoris vous suivent sur tous vos appareils.","Signed in with your Claude account: your favourites follow you on every device.")}</p>`:
 `<p class="note acct">📱 ${LL("Favoris enregistrés sur cet appareil. Les comptes par e-mail, les notifications et les mails arrivent avec la mise en ligne du site.","Favourites saved on this device. E-mail accounts, notifications and mails come with the website launch.")}</p>`}
// Synchronisation (appelée par save()) : regroupe les écritures, une seule à la fois.
function acSync(){snapSync();if(!AC.on){if(SB.s){clearTimeout(AC.t);AC.t=setTimeout(sbPush,800)}return}clearTimeout(AC.t);AC.t=setTimeout(acWrite,800)}
async function acWrite(){const key=JSON.stringify(favs);if(key===AC.last)return;AC.last=key;
 try{await AC.db.doc("data/users/"+AC.uid+"/aev/favoris").set({favs:favs.slice(0,500),snaps:favSnap,alerts:alerts.slice(0,50),maj:new Date().toISOString()})}catch(err){console.error(err)}
 const fut=favs.filter(id=>EV.some(e=>e.id===id)).slice(0,300);
 try{await AC.db.doc("aimes/"+AC.uid).set({ids:fut,maj:new Date().toISOString()})}catch(err){console.error(err)}}
// Au démarrage : on récupère le compte, on fusionne les favoris du compte avec ceux de l'appareil, on écoute le classement.
(async function acInit(){try{snapSync();
 const [u,db]=await Promise.all([capGet("user"),capGet("db")]);if(!u||!db||!u.id)return;const uid=await u.id();if(!uid)return;
 AC.uid=uid;AC.db=db;
 try{const s=await db.doc("data/users/"+uid+"/aev/favoris").get();
  if(s.exists){const d=s.data()||{};let ch=false;(d.favs||[]).forEach(id=>{if(!favs.includes(id)){favs.push(id);ch=true}});
   Object.entries(d.snaps||{}).forEach(([k,v])=>{if(!favSnap[k])favSnap[k]=v});
   (d.alerts||[]).forEach(a=>{if(a&&a.city&&!alerts.some(b=>JSON.stringify(b)===JSON.stringify(a))){alerts.push(a);ch=true}});
   if(ch){try{localStorage.setItem("aev-favs",JSON.stringify(favs));localStorage.setItem("aev-alerts",JSON.stringify(alerts))}catch(e){}}snapSave()}}catch(err){console.error(err)}
 AC.on=true;AC.last="";acWrite();
 try{db.collection("aimes").onSnapshot(s=>{const m={};s.docs.forEach(x=>{const d=x.data();if(d&&Array.isArray(d.ids))m[x.id]=d.ids.filter(i=>typeof i==="string").slice(0,300)});AC.aimes=m;if(["agenda","favoris"].includes(st.v))render()},err=>console.error(err))}catch(err){console.error(err)}
 render()}catch(err){console.error(err)}})();

// ---- Site en ligne : Supabase (API REST, sans bibliothèque) ----
const sbH=(tok)=>({apikey:SUPA.key,Authorization:"Bearer "+(tok||SUPA.key),"Content-Type":"application/json"});
// « Rester connecté » coché : session gardée dans l'appareil (localStorage). Décoché : effacée à la fermeture du navigateur ou de l'app (sessionStorage).
SB.keep=(()=>{try{return localStorage.getItem("aev-keep")!=="0"}catch(e){return true}})();SB.mode="login";
function sbSave(){try{localStorage.removeItem("aev-sb");sessionStorage.removeItem("aev-sb");if(SB.s)(SB.keep?localStorage:sessionStorage).setItem("aev-sb",JSON.stringify(SB.s))}catch(e){}}
function sbSet(j){const u=j.user||{};SB.s={at:j.access_token,rt:j.refresh_token,exp:Math.floor(Date.now()/1000)+(+j.expires_in||3600),email:u.email||"",uid:u.id||""};sbSave();sbLoad()}
const SB_ERR={invalid_credentials:["E-mail ou mot de passe incorrect.","Wrong e-mail or password."],user_already_exists:["Un compte existe déjà avec cet e-mail. Connectez-vous ou utilisez « Mot de passe oublié ».","An account already exists for this e-mail. Sign in or use “Forgot password”."],email_exists:["Un compte existe déjà avec cet e-mail.","An account already exists for this e-mail."],weak_password:["Mot de passe trop faible : au moins 8 caractères, avec lettres et chiffres.","Password too weak: at least 8 characters, letters and digits."],email_not_confirmed:["Adresse pas encore confirmée : ouvrez le lien reçu par e-mail.","E-mail not confirmed yet: open the link we sent you."],over_email_send_rate_limit:["Trop de demandes. Réessayez dans quelques minutes.","Too many requests. Try again in a few minutes."],over_request_rate_limit:["Trop de tentatives. Réessayez dans quelques minutes.","Too many attempts. Try again in a few minutes."],same_password:["Le nouveau mot de passe doit être différent de l'ancien.","The new password must differ from the old one."]};
async function sbErr(r){let j={};try{j=await r.json()}catch(e){}const k=SB_ERR[j.error_code||j.code];return k?LL(k[0],k[1]):LL("Opération impossible pour le moment ("+r.status+"). Réessayez plus tard.","Couldn't do this right now ("+r.status+"). Try again later.")}
const pwOk=p=>p.length>=8&&/[A-Za-zÀ-ÿ]/.test(p)&&/\d/.test(p);
async function sbTok(){if(!SB.s)return null;if(Date.now()/1000<SB.s.exp-60)return SB.s.at;
 try{const r=await fetch(SUPA.url+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:sbH(),body:JSON.stringify({refresh_token:SB.s.rt})});if(!r.ok)throw new Error(r.status);const j=await r.json();
  SB.s={at:j.access_token,rt:j.refresh_token,exp:Math.floor(Date.now()/1000)+(+j.expires_in||3600),email:(j.user&&j.user.email)||SB.s.email,uid:(j.user&&j.user.id)||SB.s.uid};sbSave();return SB.s.at}
 catch(err){console.error(err);SB.s=null;sbSave();render();return null}}
async function sbApi(path,opt){const t=await sbTok();const r=await fetch(SUPA.url+"/rest/v1/"+path,Object.assign({},opt,{headers:Object.assign(sbH(t),(opt&&opt.headers)||{})}));if(!r.ok)throw new Error(r.status+" "+(await r.text()).slice(0,200));return r.status===204?null:r.json().catch(()=>null)}
async function sbCounts(){try{const r=await fetch(SUPA.url+"/rest/v1/classement?select=event_id,n&order=n.desc&limit=2000",{headers:sbH()});if(!r.ok)return;const L=await r.json();SB.counts={};L.forEach(x=>{if(typeof x.event_id==="string")SB.counts[x.event_id]=+x.n||0});if(["agenda","favoris"].includes(st.v))render()}catch(err){console.error(err)}}
async function sbPush(){if(!SB.s||SB.busy)return;SB.busy=true;try{const cur=new Set(favs),old=SB.synced||new Set();
 const add=[...cur].filter(id=>!old.has(id)&&/^[a-z][\w-]{1,39}$/.test(id)).map(id=>({user_id:SB.s.uid,event_id:id,snap:favSnap[id]||{}}));
 const del=[...old].filter(id=>!cur.has(id)&&/^[a-z][\w-]{1,39}$/.test(id));
 if(add.length)await sbApi("favoris",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(add)});
 if(del.length)await sbApi("favoris?event_id=in.("+del.join(",")+")",{method:"DELETE"});
 SB.synced=cur}catch(err){console.error(err)}SB.busy=false;sbCounts()}
async function sbLoad(){try{const L=await sbApi("favoris?select=event_id,snap");let ch=false;(L||[]).forEach(x=>{if(!favs.includes(x.event_id)){favs.push(x.event_id);ch=true}if(!favSnap[x.event_id]&&x.snap&&x.snap.t)favSnap[x.event_id]=x.snap});
 SB.synced=new Set((L||[]).map(x=>x.event_id));snapSave();if(ch){try{localStorage.setItem("aev-favs",JSON.stringify(favs))}catch(e){}}
 const P=await sbApi("prefs?select=*");SB.prefs=(P&&P[0])||{mail_ok:true,push_ok:true};try{persoFromServer(SB.prefs)}catch(e){}
 if(!(P&&P[0]))await sbApi("prefs",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({user_id:SB.s.uid,ville:st.city})});
 await sbPush();render()}catch(err){console.error(err)}}
function sbBox(){if(!SB.s)return sbForm();
 if(SB.mode==="newpw")return `<div class="acctbox"><b>🔑 ${LL("Nouveau mot de passe","New password")}</b><form id="sb-np" class="authf"><label>${LL("Nouveau mot de passe","New password")}<span class="pw"><input class="f" id="sb-pw" type="password" autocomplete="new-password" minlength="8" required><button type="button" class="pwv" data-pwv="1" aria-label="${LL("Afficher le mot de passe","Show password")}">👁</button></span></label><small class="note">${LL("Au moins 8 caractères, avec des lettres et des chiffres.","At least 8 characters, letters and digits.")}</small><button class="btn" type="submit">${LL("Enregistrer","Save")}</button></form>${SB.msg?`<p class="note" role="status">${esc(SB.msg)}</p>`:""}</div>`;
 const pr=SB.prefs||{mail_ok:true,push_ok:true},pushDispo=!!(VAPID_PUB&&"serviceWorker" in navigator&&"PushManager" in window);
 return `<div class="acctbox"><b>👤 ${esc(SB.s.email||LL("Connecté","Signed in"))}</b><p class="note">${LL("Vos favoris sont enregistrés sur votre compte.","Your favourites are saved to your account.")}</p>
 <label class="chk"><input type="checkbox" id="sb-mailok"${pr.mail_ok?" checked":""}> ${LL("Alertes par e-mail (changement ou date proche d'un favori)","E-mail alerts (a favourite changes or is coming up)")}</label>
 ${pushDispo?`<label class="chk"><input type="checkbox" id="sb-pushok"${pr.push_ok&&localStorage.getItem("aev-push")==="1"?" checked":""}> ${LL("Notifications sur cet appareil","Notifications on this device")}</label>`:""}
 ${SB.msg?`<p class="note" role="status">${esc(SB.msg)}</p>`:""}<div class="row"><button class="btn alt" id="sb-out">${LL("Se déconnecter","Sign out")}</button><button class="btn alt" id="sb-del">${LL("Effacer mes données","Delete my data")}</button></div></div>`}
const sbB64=s=>{const p="=".repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(b,c=>c.charCodeAt(0))};
async function sbPushOn(on){try{const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
 if(!on){if(sub){await sbApi("push_abos?endpoint=eq."+encodeURIComponent(sub.endpoint),{method:"DELETE"});await sub.unsubscribe()}localStorage.removeItem("aev-push");return}
 if(await Notification.requestPermission()!=="granted"){SB.msg=LL("Notifications refusées par le navigateur.","Notifications blocked by the browser.");render();return}
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:sbB64(VAPID_PUB)});const j=sub.toJSON();
 await sbApi("push_abos",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({user_id:SB.s.uid,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth})});localStorage.setItem("aev-push","1")}
 catch(err){console.error(err);SB.msg=LL("Impossible d'activer les notifications ici.","Couldn't turn on notifications here.");render()}}
function sbForm(){const M=SB.mode,tab=(k,l)=>`<button type="button" class="chip" data-sbm="${k}" aria-pressed="${M===k}">${l}</button>`;
 const mail=`<label>${LL("E-mail","E-mail")}<input class="f" id="sb-mail" type="email" autocomplete="${M==="signup"?"email":"username"}" required value="${esc(SB.mail||"")}"></label>`;
 const pw=(ac)=>`<label>${LL("Mot de passe","Password")}<span class="pw"><input class="f" id="sb-pw" type="password" autocomplete="${ac}" ${ac==="new-password"?'minlength="8"':""} required><button type="button" class="pwv" data-pwv="1" aria-label="${LL("Afficher le mot de passe","Show password")}">👁</button></span></label>`;
 const keep=`<label class="chk"><input type="checkbox" id="sb-keep"${SB.keep?" checked":""}> ${LL("Rester connecté sur cet appareil","Keep me signed in on this device")}</label>`;
 let f;
 if(M==="signup")f=`<form id="sb-f" class="authf" data-m="signup">${mail}${pw("new-password")}<small class="note">${LL("Au moins 8 caractères, avec des lettres et des chiffres.","At least 8 characters, letters and digits.")}</small>${keep}<button class="btn" type="submit">${LL("Créer mon compte","Create my account")}</button></form>`;
 else if(M==="reset")f=`<form id="sb-f" class="authf" data-m="reset">${mail}<button class="btn" type="submit">${LL("Recevoir un lien pour changer de mot de passe","Send me a reset link")}</button></form>`;
 else if(M==="lien")f=`<form id="sb-f" class="authf" data-m="lien">${mail}<button class="btn" type="submit">${LL("Recevoir un lien de connexion","Send me a sign-in link")}</button></form>`;
 else f=`<form id="sb-f" class="authf" data-m="login">${mail}${pw("current-password")}${keep}<button class="btn" type="submit">${LL("Se connecter","Sign in")}</button></form>`;
 return `<div class="acctbox"><b>👤 ${LL("Mon compte","My account")}</b><div class="chips">${tab("login",LL("Se connecter","Sign in"))}${tab("signup",LL("Créer un compte","Create an account"))}</div>
 <p class="note">${M==="signup"?LL("Vos favoris vous suivent sur tous vos appareils, et vous êtes prévenu par mail ou notification si un favori change ou approche.","Favourites follow you on every device, and you get a mail or notification when one changes or is coming up."):M==="reset"?LL("Saisissez l'e-mail du compte : vous recevez un lien pour choisir un nouveau mot de passe.","Enter your account e-mail: you'll get a link to choose a new password."):M==="lien"?LL("Connexion sans mot de passe : un lien valable une fois vous est envoyé.","Password-free sign-in: a one-time link is sent to you."):""}</p>
 ${f}${SB.msg?`<p class="note" role="status">${esc(SB.msg)}</p>`:""}
 ${M==="login"?`<p class="note"><button type="button" class="lk" data-sbm="reset">${LL("Mot de passe oublié ?","Forgot password?")}</button> · <button type="button" class="lk" data-sbm="lien">${LL("Recevoir un lien sans mot de passe","Get a password-free link")}</button></p>`:M!=="signup"?`<p class="note"><button type="button" class="lk" data-sbm="login">← ${LL("Retour à la connexion","Back to sign in")}</button></p>`:""}
 <p class="note">${LL("Le mot de passe est chiffré (bcrypt) par notre prestataire Supabase : personne, pas même l'éditeur, ne peut le lire. Vos données servent seulement à vos favoris, vos alertes et vos centres d'intérêt. Aucune publicité ciblée, aucune revente. En créant un compte, vous acceptez les ","Your password is hashed (bcrypt) by our provider Supabase: nobody, not even the publisher, can read it. Your data is used only for favourites, alerts and interests. No targeted ads, never sold. By creating an account you accept the ")}<button type="button" class="lk" data-legal="cgu">${LL("conditions d'utilisation","terms of use")}</button> ${LL("et la","and the")} <button type="button" class="lk" data-legal="vie">${LL("politique de confidentialité","privacy policy")}</button>.</p></div>`}
document.addEventListener("click",ev=>{const m=ev.target.closest("[data-sbm]");if(m){const i=document.getElementById("sb-mail");if(i)SB.mail=i.value.trim();SB.mode=m.dataset.sbm;SB.msg="";render();return}
 const v=ev.target.closest("[data-pwv]");if(v){const i=v.parentElement.querySelector("input");i.type=i.type==="password"?"text":"password";v.setAttribute("aria-pressed",i.type==="text")}});
document.addEventListener("change",ev=>{if(ev.target.id!=="sb-keep")return;SB.keep=ev.target.checked;try{localStorage.setItem("aev-keep",SB.keep?"1":"0")}catch(e){}if(SB.s)sbSave()});
document.addEventListener("submit",async ev=>{const f=ev.target;if(f.id!=="sb-f"&&f.id!=="sb-np")return;ev.preventDefault();const back=location.href.split("#")[0];
 if(f.id==="sb-np"){const p=document.getElementById("sb-pw").value;if(!pwOk(p)){SB.msg=LL("Au moins 8 caractères, avec des lettres et des chiffres.","At least 8 characters, letters and digits.");render();return}
  try{const r=await fetch(SUPA.url+"/auth/v1/user",{method:"PUT",headers:sbH(await sbTok()),body:JSON.stringify({password:p})});SB.msg=r.ok?LL("Mot de passe enregistré.","Password saved."):await sbErr(r);if(r.ok)SB.mode="login"}catch(err){SB.msg=LL("Pas de connexion internet.","No internet connection.")}render();return}
 const M=f.dataset.m,m=document.getElementById("sb-mail").value.trim(),pe=document.getElementById("sb-pw"),p=pe?pe.value:"";SB.mail=m;if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m))return;
 try{let r;
  if(M==="login"){r=await fetch(SUPA.url+"/auth/v1/token?grant_type=password",{method:"POST",headers:sbH(),body:JSON.stringify({email:m,password:p})});
   if(r.ok){sbSet(await r.json());SB.msg="";if(!PERSO.asked){st.v="interets"}render();return}SB.msg=await sbErr(r)}
  else if(M==="signup"){if(!pwOk(p)){SB.msg=LL("Mot de passe trop faible : au moins 8 caractères, avec lettres et chiffres.","Password too weak: at least 8 characters, letters and digits.");render();return}
   r=await fetch(SUPA.url+"/auth/v1/signup?redirect_to="+encodeURIComponent(back),{method:"POST",headers:sbH(),body:JSON.stringify({email:m,password:p})});
   if(r.ok){const j=await r.json();if(j.access_token){sbSet(j);SB.msg="";st.v="interets";render();return}SB.mode="login";SB.msg=LL("Compte créé. Ouvrez le lien de confirmation envoyé à "+m+", puis connectez-vous.","Account created. Open the confirmation link sent to "+m+", then sign in.")}else SB.msg=await sbErr(r)}
  else if(M==="reset"){r=await fetch(SUPA.url+"/auth/v1/recover?redirect_to="+encodeURIComponent(back),{method:"POST",headers:sbH(),body:JSON.stringify({email:m})});
   SB.msg=r.ok?LL("Si un compte existe pour "+m+", un lien vient de lui être envoyé.","If an account exists for "+m+", a link has been sent."):await sbErr(r)}
  else{r=await fetch(SUPA.url+"/auth/v1/otp?redirect_to="+encodeURIComponent(back),{method:"POST",headers:sbH(),body:JSON.stringify({email:m,create_user:false})});
   SB.msg=r.ok?LL("Lien envoyé à "+m+". Ouvrez-le sur cet appareil.","Link sent to "+m+". Open it on this device."):await sbErr(r)}
 }catch(err){SB.msg=LL("Pas de connexion internet.","No internet connection.")}render()});
document.addEventListener("change",async ev=>{const id=ev.target.id;if(id!=="sb-mailok"&&id!=="sb-pushok")return;
 if(id==="sb-mailok"){SB.prefs=Object.assign({},SB.prefs,{mail_ok:ev.target.checked});try{await sbApi("prefs?user_id=eq."+SB.s.uid,{method:"PATCH",body:JSON.stringify({mail_ok:ev.target.checked,maj:new Date().toISOString()})})}catch(err){console.error(err)}}
 else{SB.prefs=Object.assign({},SB.prefs,{push_ok:ev.target.checked});await sbPushOn(ev.target.checked);try{await sbApi("prefs?user_id=eq."+SB.s.uid,{method:"PATCH",body:JSON.stringify({push_ok:ev.target.checked})})}catch(err){}}});
document.addEventListener("click",async ev=>{const b=ev.target.closest("#sb-out,#sb-del");if(!b)return;
 if(b.id==="sb-del"){if(!confirmDel())return;try{await sbPushOn(false);await sbApi("favoris?user_id=eq."+SB.s.uid,{method:"DELETE"});await sbApi("prefs?user_id=eq."+SB.s.uid,{method:"DELETE"});await sbApi("rpc/supprimer_mon_compte",{method:"POST",body:"{}"});SB.msg=LL("Votre compte et vos données ont été supprimés du serveur.","Your account and data were deleted from the server.")}catch(err){console.error(err)}}
 try{await fetch(SUPA.url+"/auth/v1/logout",{method:"POST",headers:sbH(SB.s&&SB.s.at)})}catch(e){}SB.s=null;SB.synced=null;sbSave();render()});
// Page de connexion / Mon compte (bouton 👤, menu ☰, adresse #connexion).
function comptePage(){const on=!!(SB.s||AC.on);
 return `<div class="meta"><h1>${on?LL("Mon compte","My account"):LL("Connexion","Sign in")}</h1></div><div class="compte">`+compteBox()+
 (on?"":`<p class="note">${LL("Le compte est facultatif : sans compte, vos favoris et vos réglages restent sur cet appareil.","An account is optional: without one, favourites and settings stay on this device.")}</p>`)+
 safe(persoBox)+`<p class="note"><button type="button" class="lk" data-v="favoris">♥ ${LL("Voir mes favoris","See my favourites")}</button></p></div>`}
// Pas de boîte de dialogue du navigateur : un 2e appui confirme l'effacement.
function confirmDel(){if(SB.armed&&Date.now()-SB.armed<6000){SB.armed=0;return true}SB.armed=Date.now();SB.msg=LL("Touchez encore « Effacer mes données » pour confirmer : compte, adresse e-mail, favoris, préférences et notifications seront supprimés du serveur.","Tap “Delete my data” again to confirm: account, e-mail address, favourites, preferences and notifications will be removed from the server.");render();return false}
(function sbInit(){if(!SUPA.url)return;try{const h=new URLSearchParams(location.hash.replace(/^#/,""));
 if(h.get("access_token")&&h.get("refresh_token")){let uid="",em="";try{const pl=JSON.parse(atob(h.get("access_token").split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));uid=pl.sub;em=pl.email}catch(e){}
  SB.s={at:h.get("access_token"),rt:h.get("refresh_token"),exp:Math.floor(Date.now()/1000)+(+h.get("expires_in")||3600),uid,email:em};sbSave();const ty=h.get("type");history.replaceState(null,"",location.pathname+location.search);st.v="compte";
  if(ty==="recovery"){SB.mode="newpw";SB.msg=LL("Choisissez votre nouveau mot de passe.","Choose your new password.")}else{SB.msg=LL("Vous êtes connecté.","You are signed in.");if(!PERSO.asked)st.v="interets"}}
 else{SB.s=JSON.parse(localStorage.getItem("aev-sb")||sessionStorage.getItem("aev-sb")||"null");if(/^#(connexion|compte|login)$/.test(location.hash)){st.v="compte";history.replaceState(null,"",location.pathname+location.search)}}}catch(e){SB.s=null}
 sbCounts();if(SB.s)sbLoad()})();
