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
function sbSave(){try{SB.s?localStorage.setItem("aev-sb",JSON.stringify(SB.s)):localStorage.removeItem("aev-sb")}catch(e){}}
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
 const P=await sbApi("prefs?select=mail_ok,push_ok");SB.prefs=(P&&P[0])||{mail_ok:true,push_ok:true};
 if(!(P&&P[0]))await sbApi("prefs",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({user_id:SB.s.uid,ville:st.city})});
 await sbPush();render()}catch(err){console.error(err)}}
function sbBox(){if(!SB.s)return `<div class="acctbox"><b>👤 ${LL("Mon compte","My account")}</b><p class="note">${LL("Créez un compte avec votre e-mail : vos favoris vous suivent sur tous vos appareils, et vous êtes prévenu par mail ou notification si un favori change ou approche. Pas de mot de passe : vous recevez un lien.","Sign in with your e-mail: favourites follow you on every device, and you get a mail or notification when one changes or is coming up. No password: you get a link.")}</p>
 <form id="sb-f" class="alf"><label>${LL("Votre e-mail","Your e-mail")}<input class="f" id="sb-mail" type="email" autocomplete="email" required></label><button class="btn" type="submit">${LL("Recevoir le lien de connexion","Send me the sign-in link")}</button></form>${SB.msg?`<p class="note" role="status">${esc(SB.msg)}</p>`:""}
 <p class="note">${LL("Vos données servent seulement à vos favoris et à vos alertes. Aucune publicité ciblée, aucune revente. En créant un compte, vous acceptez les ","Your data is used only for your favourites and alerts. No targeted ads, never sold. By creating an account you accept the ")}<button type="button" class="lk" data-legal="cgu">${LL("conditions d'utilisation","terms of use")}</button> ${LL("et la","and the")} <button type="button" class="lk" data-legal="vie">${LL("politique de confidentialité","privacy policy")}</button>.</p></div>`;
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
document.addEventListener("submit",async ev=>{if(ev.target.id!=="sb-f")return;ev.preventDefault();const m=document.getElementById("sb-mail").value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m))return;
 try{const back=location.href.split("#")[0];const r=await fetch(SUPA.url+"/auth/v1/otp?redirect_to="+encodeURIComponent(back),{method:"POST",headers:sbH(),body:JSON.stringify({email:m,create_user:true})});
  SB.msg=r.ok?LL("Lien envoyé à "+m+". Ouvrez-le sur cet appareil pour vous connecter.","Link sent to "+m+". Open it on this device to sign in."):LL("Envoi impossible pour le moment. Réessayez dans quelques minutes.","Couldn't send right now. Try again in a few minutes.")}catch(err){SB.msg=LL("Pas de connexion internet.","No internet connection.")}render()});
document.addEventListener("change",async ev=>{const id=ev.target.id;if(id!=="sb-mailok"&&id!=="sb-pushok")return;
 if(id==="sb-mailok"){SB.prefs=Object.assign({},SB.prefs,{mail_ok:ev.target.checked});try{await sbApi("prefs?user_id=eq."+SB.s.uid,{method:"PATCH",body:JSON.stringify({mail_ok:ev.target.checked,maj:new Date().toISOString()})})}catch(err){console.error(err)}}
 else{SB.prefs=Object.assign({},SB.prefs,{push_ok:ev.target.checked});await sbPushOn(ev.target.checked);try{await sbApi("prefs?user_id=eq."+SB.s.uid,{method:"PATCH",body:JSON.stringify({push_ok:ev.target.checked})})}catch(err){}}});
document.addEventListener("click",async ev=>{const b=ev.target.closest("#sb-out,#sb-del");if(!b)return;
 if(b.id==="sb-del"){if(!confirmDel())return;try{await sbPushOn(false);await sbApi("favoris?user_id=eq."+SB.s.uid,{method:"DELETE"});await sbApi("prefs?user_id=eq."+SB.s.uid,{method:"DELETE"});await sbApi("rpc/supprimer_mon_compte",{method:"POST",body:"{}"});SB.msg=LL("Votre compte et vos données ont été supprimés du serveur.","Your account and data were deleted from the server.")}catch(err){console.error(err)}}
 try{await fetch(SUPA.url+"/auth/v1/logout",{method:"POST",headers:sbH(SB.s&&SB.s.at)})}catch(e){}SB.s=null;SB.synced=null;sbSave();render()});
// Page de connexion / Mon compte (bouton 👤, menu ☰, adresse #connexion).
function comptePage(){const on=!!(SB.s||AC.on);
 return `<div class="meta"><h1>${on?LL("Mon compte","My account"):LL("Connexion","Sign in")}</h1></div><div class="compte">`+compteBox()+
 (on?"":`<p class="note">${LL("Déjà inscrit ? Même chose : saisissez votre e-mail, un nouveau lien vous est envoyé. Le compte est facultatif : sans compte, vos favoris restent sur cet appareil.","Already registered? Same thing: enter your e-mail and a new link is sent. An account is optional: without one, favourites stay on this device.")}</p>`)+
 `<p class="note"><button type="button" class="lk" data-v="favoris">♥ ${LL("Voir mes favoris","See my favourites")}</button></p></div>`}
// Pas de boîte de dialogue du navigateur : un 2e appui confirme l'effacement.
function confirmDel(){if(SB.armed&&Date.now()-SB.armed<6000){SB.armed=0;return true}SB.armed=Date.now();SB.msg=LL("Touchez encore « Effacer mes données » pour confirmer : compte, adresse e-mail, favoris, préférences et notifications seront supprimés du serveur.","Tap “Delete my data” again to confirm: account, e-mail address, favourites, preferences and notifications will be removed from the server.");render();return false}
(function sbInit(){if(!SUPA.url)return;try{const h=new URLSearchParams(location.hash.replace(/^#/,""));
 if(h.get("access_token")&&h.get("refresh_token")){let uid="",em="";try{const pl=JSON.parse(atob(h.get("access_token").split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));uid=pl.sub;em=pl.email}catch(e){}
  SB.s={at:h.get("access_token"),rt:h.get("refresh_token"),exp:Math.floor(Date.now()/1000)+(+h.get("expires_in")||3600),uid,email:em};sbSave();history.replaceState(null,"",location.pathname+location.search);st.v="compte";SB.msg=LL("Vous êtes connecté.","You are signed in.")}
 else{SB.s=JSON.parse(localStorage.getItem("aev-sb")||"null");if(/^#(connexion|compte|login)$/.test(location.hash)){st.v="compte";history.replaceState(null,"",location.pathname+location.search)}}}catch(e){SB.s=null}
 sbCounts();if(SB.s)sbLoad()})();
