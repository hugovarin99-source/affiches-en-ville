// Contenu sponsorisé (16/12/2026, demande de Hugo « préparer du contenu sponsorisé »). Rien ne s'affiche tant que
// donnees/sponsorises.tsv est vide : une ligne = un contrat réel signé (voir outils/SPONSORISE.md).
// SPONSO (build) : {ville, type, nom, debut, fin, annonceur, texte}. type : evenement | resto | bar | lieu | salle.
// Règles tenues ici :
// - chaque mise en avant porte « Sponsorisé » et le nom de l'annonceur (LCEN art. 20, Code de la consommation L111-7) ;
// - encart séparé : l'ordre des listes, « Les plus aimés », les favoris et les alertes e-mail ne changent pas ;
// - seulement un événement ou une adresse déjà présents dans l'app (vérifiés comme les autres) ; sinon rien ne s'affiche ;
// - aucun ciblage par profil ni par centres d'intérêt : seuls la ville et les dates comptent ;
// - SP_MAX mises en avant au plus par encart, tournantes d'un jour à l'autre s'il y en a plus.
const SP_MAX=2;
function spActifs(c,types){const S=typeof SPONSO==="undefined"?[]:SPONSO,t=iso(today);
 const A=S.filter(s=>s.ville===c&&types.includes(s.type)&&(!s.debut||s.debut<=t)&&(!s.fin||s.fin>=t));
 if(A.length<2)return A;const r=Math.floor(today/864e5)%A.length;return A.slice(r).concat(A.slice(0,r))}
const spEq=(a,b)=>String(a).trim().toLowerCase()===String(b).trim().toLowerCase();
function spLab(s){return `<p class="sp-lab"><span class="mp-sp">${LL("Sponsorisé","Sponsored")}</span>${s.annonceur?` ${LL("par","by")} <b>${esc(s.annonceur)}</b>`:""}</p>${s.texte?`<p class="sp-txt">${esc(s.texte.slice(0,140))}</p>`:""}`}
const spWhy=()=>`<p class="note sp-why">${LL("Mise en avant payée par l'annonceur. Elle ne change ni l'ordre de l'agenda ni le classement des favoris.","Paid placement. It does not change the agenda order or the favourites ranking.")} <button type="button" class="lk" data-legal="classement">${LL("En savoir plus","Learn more")}</button></p>`;
// Événements sponsorisés (À la une) : l'événement doit être dans l'agenda, à venir et non annulé.
function sponsoEvBox(c){const out=[];
 spActifs(c,["evenement"]).forEach(s=>{if(out.length>=SP_MAX)return;const e=EV.find(e=>e.city===c&&spEq(e.title,s.nom)&&!e.fl.includes("a")&&overlap(e,today,day(3650)));if(e&&!out.some(x=>x[1]===e))out.push([s,e])});
 if(!out.length)return "";
 return `<section class="sp-box" aria-label="${LL("Mis en avant (sponsorisé)","Featured (sponsored)")}"><h2 class="sec">⭐ ${LL("Mis en avant","Featured")}</h2><div class="wall">${out.map(([s,e])=>`<div class="sp-it">${spLab(s)}${card(e)}</div>`).join("")}</div>${spWhy()}</section>`}
// Restos et bars sponsorisés (page Restos) : l'adresse doit déjà être dans la liste des guides.
function sponsoRestoBox(c,rk){const out=[];
 spActifs(c,rk?[rk==="bar"?"bar":"resto"]:["resto","bar"]).forEach(s=>{if(out.length>=SP_MAX)return;const l=RS.find(l=>l.city===c&&spEq(l.name,s.nom));if(l&&!out.some(x=>x[1]===l))out.push([s,l])});
 if(!out.length)return "";
 return `<section class="sp-box" aria-label="${LL("Mis en avant (sponsorisé)","Featured (sponsored)")}"><h2 class="sec">⭐ ${LL("Mis en avant","Featured")}</h2><div class="lx">${out.map(([s,l])=>`<article class="l sp-l" style="--c:#d4a000">${spLab(s)}<h3>${esc(l.name)} <small>· ${esc(l.cuisine||"")}</small></h3>${l.dist?`<span class="dist">${esc(l.dist)}</span>`:""}<dl><dt>${T("Adresse")}</dt><dd>${esc(l.addr)}</dd>${l.tel?`<dt>${T("Téléphone")}</dt><dd><a href="tel:${esc(l.tel.replace(/\s/g,""))}">${esc(l.tel)}</a></dd>`:""}</dl>${l.site?`<div class="row"><a class="btn alt" href="${esc(l.site)}" target="_blank" rel="noopener sponsored">${T("Site")}</a></div>`:""}</article>`).join("")}</div>${spWhy()}</section>`}
// Y a-t-il au moins une mise en avant payante en cours (toutes villes) ? Sert aux pages légales.
const spEnCours=()=>{const S=typeof SPONSO==="undefined"?[]:SPONSO,t=iso(today);return S.some(s=>(!s.debut||s.debut<=t)&&(!s.fin||s.fin>=t))};
