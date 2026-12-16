// Séances de cinéma en direct (15/12/2026, demande de Hugo « ajouter les horaires de ciné »).
// Source : « Programmation des cinémas indépendants », Syndicat des Cinémas d'Art, de Répertoire et d'Essai (SCARE),
// Licence Ouverte 2.0, mise à jour chaque jour : https://www.data.gouv.fr/datasets/programmation-des-cinemas-independants
// L'app lit l'API ouverte directement (CORS autorisé). Environ 50 cinémas indépendants dans 25 de nos villes.
// Si la lecture échoue (pas de réseau, page qui bloque les accès externes), l'onglet renvoie vers la page de chaque cinéma.
const SE={c:{},day:0,busy:{}};
const SE_API="https://datacinesindes.fr/data-fair/api/v1/datasets/programmation-cinemas/lines";
const SE_SRC="https://www.data.gouv.fr/datasets/programmation-des-cinemas-independants";
const seVille=c=>c==="Saint-Étienne"?"Saint-Etienne":c;
const seTxt=s=>String(s==null||s==="null"||s==="undefined"?"":s).replace(/&rsquo;|&#8217;/g,"’").replace(/&#8211;|&ndash;/g,"–").replace(/&amp;/g,"&").replace(/&#039;|&#39;/g,"'").replace(/&quot;/g,'"').replace(/<[^>]*>/g,"").trim();
const seHttps=u=>/^https:\/\/[^\s"'<>]+$/.test(u||"")?u:"";
const seKey=t=>seTxt(t).normalize("NFKD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"");
// 1) séances pré-chargées chaque matin dans l'app (seances/<ville>.json, écrit par outils/seances_scare.py) : marchent aussi dans l'artifact ;
// 2) puis lecture en direct de l'API (APK, .exe, site) qui remplace la copie si elle répond.
function seStatic(c){return fetch("seances/index.json").then(r=>{if(!r.ok)throw 0;return r.json()}).then(ix=>{const f=ix.villes&&ix.villes[c];if(!f)return {t:Date.now(),ok:1,static:1,rows:[]};return fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()})})}
function seLoad(c){if(SE.c[c]||SE.busy[c])return;SE.busy[c]=1;
 try{const k="aev-se-"+c,x=JSON.parse(localStorage.getItem(k)||"null");if(x&&!x.static&&Date.now()-x.t<6*3600e3){SE.c[c]=x;SE.busy[c]=0;return}}catch(e){}
 seStatic(c).then(x=>{if(!SE.c[c]||!SE.c[c].ok){SE.c[c]=x;if(st.v==="cinema")render()}}).catch(()=>{});
 seLive(c)}
function seLive(c){
 const d0=new Date();d0.setHours(0,0,0,0);const d1=new Date(d0);d1.setDate(d1.getDate()+7);
 const sel="filmtitle,filmposter,filmgenre,filmduration,filmdirector,showstart,filmversion,showurl,cinenom,cineadresse,cinecp,cineville";
 const url=SE_API+"?size=3000&sort=showstart&select="+sel+"&cineville_starts="+encodeURIComponent(seVille(c))+"&showstart_gte="+encodeURIComponent(d0.toISOString())+"&showstart_lte="+encodeURIComponent(d1.toISOString());
 const ctl=window.AbortController?new AbortController():null,tm=setTimeout(()=>ctl&&ctl.abort(),12000);
 fetch(url,ctl?{signal:ctl.signal}:{}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>{clearTimeout(tm);
  const rows=(j.results||[]).filter(r=>r.showstart&&r.filmtitle&&r.cinenom&&seVille(c)===String(r.cineville||"").replace(/ \d+(er|e) arrondissement$/,""));
  SE.c[c]={t:Date.now(),ok:1,rows:rows.map(r=>({f:seTxt(r.filmtitle),g:seTxt(r.filmgenre),m:seMin(r.filmduration),r:seTxt(r.filmdirector),p:seHttps(r.filmposter),s:r.showstart,vo:/ORIGINAL/.test(r.filmversion||"")&&!/LOCAL/.test(r.filmversion||""),u:seHttps(r.showurl),n:seTxt(r.cinenom),a:seTxt(r.cineadresse)+(r.cinecp?", "+r.cinecp:"")+" "+c}))};
  try{localStorage.setItem("aev-se-"+c,JSON.stringify(SE.c[c]))}catch(e){}SE.busy[c]=0;if(st.v==="cinema")render()})
 .catch(err=>{clearTimeout(tm);SE.busy[c]=0;if(SE.c[c]&&SE.c[c].ok)return;setTimeout(()=>{if(!SE.c[c]){SE.c[c]={t:Date.now(),ok:0,rows:[]};if(st.v==="cinema")render()}},1500)})}
const seMin=d=>{d=+d||0;const m=Math.round(d>=400?d/60:d);return m>=20&&m<=400?m:0};
const seD=s=>new Date(String(s).replace(/([+-]\d\d)(\d\d)$/,"$1:$2"));
const seHM=s=>{const m=/T(\d\d):(\d\d)/.exec(s);return m?m[1]+"h"+m[2]:""};
const seDay=s=>String(s).slice(0,10);
// Page unique « Films à l'affiche » (16/12/2026, demande de Hugo : un seul menu au lieu de Séances / Films / Cinémas).
// Chaque film : affiche, puis chaque cinéma qui le passe avec son adresse et, quand la source ouverte les donne, les horaires du jour choisi ;
// sinon un lien vers la page des séances du cinéma. Films = liste relevée (donnees/cinemas.tsv) + films des séances ouvertes.
const seCk=n=>seKey(n).replace(/^(cinemas?|cine)/,"");
function filmsAffichePage(){const c=st.city;seLoad(c);const S=SE.c[c],C=(typeof CINES==="undefined"?[]:CINES).filter(x=>x[0]===c);
 const R=S&&S.ok?S.rows:[],now=new Date(),q=(st.q||"").toLowerCase();
 const days=[...new Set(R.filter(r=>seD(r.s)>=new Date(now.getTime()-15*60e3)).map(r=>seDay(r.s)))].sort().slice(0,7);if(SE.day>=days.length)SE.day=0;const D=days[SE.day];
 const F={},film=(t,o)=>{const k=filmKey(t);return F[k]||(F[k]={f:t.replace(/\s*\((VO|VF|VOST|VOSTFR|VF et VO)\)\s*$/i,"").trim(),g:"",m:0,r:"",p:"",cin:{},n:0})};
 const cin=(f,n,a,u)=>{const k=seCk(n);return f.cin[k]||(f.cin[k]={n,a,u,s:[]})};
 C.forEach(x=>(x[3]||[]).forEach(t=>{const f=film(t);const z=cin(f,x[1],x[2]?x[2]+", "+c:"",seHttps(x[5]));z.t=1;if(/\bVO\b/.test(t))z.vo=1}));
 R.forEach(r=>{const f=film(r.f);if(/[a-z]/.test(r.f)&&!/[a-z]/.test(f.f))f.f=r.f;if(!f.g)f.g=r.g;if(!f.m)f.m=r.m;if(!f.r)f.r=r.r;if(!f.p)f.p=r.p;const z=cin(f,r.n,r.a,"");if(!z.a)z.a=r.a;
  if(seDay(r.s)===D&&seD(r.s)>=new Date(now.getTime()-15*60e3)){z.s.push(r);f.n++}});
 const K=Object.values(F).filter(f=>!q||f.f.toLowerCase().includes(q)).filter(f=>Object.values(f.cin).some(z=>z.s.length||z.t)).sort((a,b)=>b.n-a.n||Object.keys(b.cin).length-Object.keys(a.cin).length||a.f.localeCompare(b.f,"fr"));
 const dl=d=>{const x=pd(d);const t=iso(new Date());return d===t?LL("Aujourd'hui","Today"):fmt(x,{weekday:"short",day:"numeric",month:"short"})};
 let h=`<div class="meta"><h1>${LL("Films à l'affiche à ","Now showing in ")+esc(c)}</h1></div>`;
 if(!S&&!C.length)return h+`<div class="empty">${LL("Chargement…","Loading…")}</div>`;
 if(days.length)h+=`<div class="chips" role="tablist">${days.map((d,i)=>`<button class="chip" data-seday="${i}" aria-pressed="${i===SE.day}">${esc(dl(d))}</button>`).join("")}</div>`;
 if(!K.length)return h+`<div class="empty">${S?LL("Aucun film relevé pour les cinémas de "+esc(c)+" pour le moment.","No films listed for cinemas in "+esc(c)+" yet."):LL("Chargement…","Loading…")}</div>`;
 const vm=s=>seHM(s.s)+(s.vo?" <i>VO</i>":"");
 h+=`<ul class="films2 seances">${K.map(f=>{const fk="film:"+filmKey(f.f);const img=AFF[fk]?`<img class="fth" data-aff="${esc(fk)}" alt="" decoding="async">`:f.p?`<img class="fth" src="${esc(f.p)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">`:`<span class="fth" aria-hidden="true"></span>`;
  const zs=Object.values(f.cin).filter(z=>z.s.length||z.t).sort((a,b)=>b.s.length-a.s.length||a.n.localeCompare(b.n,"fr"));
  return `<li class="fp">${img}<div><b>${esc(f.f)}</b>${[f.g,f.m?f.m+" min":"",f.r].filter(Boolean).length?`<small>${[f.g,f.m?f.m+" min":"",f.r].filter(Boolean).map(esc).join(" · ")}</small>`:""}${zs.map(z=>`<div class="secin"><span class="sen">${esc(z.n)}</span>${z.a?` <span class="adr">📍 ${esc(z.a)}</span>`:""}<div class="setimes">${z.s.length?z.s.sort((a,b)=>a.s<b.s?-1:1).map(r=>r.u?`<a class="sem" href="${esc(r.u)}" target="_blank" rel="noopener">${vm(r)}</a>`:`<span class="sem">${vm(r)}</span>`).join(""):z.u?`<a class="sem" href="${esc(z.u)}" target="_blank" rel="noopener">${LL("Horaires sur le site du cinéma","Times on the cinema's site")}</a>`:`<span class="note">${LL("Pas de séance ce jour-là","No showing that day")}</span>`}</div></div>`).join("")}</div></li>`}).join("")}</ul>`;
 const rel=C.length&&C[0][4]?(p=>p.length===3?p[2]+"/"+p[1]+"/"+p[0]:"")(C[0][4].split("-")):"";
 return h+`<p class="note">${R.length?LL("Touchez une heure pour réserver sur le site du cinéma. Horaires des cinémas indépendants : ","Tap a time to book on the cinema's site. Independent cinemas' showtimes: ")+`<a href="${SE_SRC}" target="_blank" rel="noopener">SCARE · Licence Ouverte</a>.`:""}${rel?" "+LL("Films des autres cinémas relevés le ","Other cinemas' films listed on ")+esc(rel)+".":""}</p>`}
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-seday]");if(!b)return;SE.day=+b.dataset.seday||0;render()});
